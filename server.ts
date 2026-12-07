import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;

  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ChatHistoryEntry {
  role: 'user' | 'model';
  content: string;
}

interface ChatContext {
  whatsapp?: string;
  address?: string;
  services?: string[];
}

function buildSystemInstruction(context?: ChatContext): string {
  const whatsapp = context?.whatsapp?.trim() || '(34) 98855-1726';
  const address = context?.address?.trim() || 'Rua Ibiá, 159 - Fabrício, Uberaba (MG)';
  const servicesList =
    Array.isArray(context?.services) && context.services.length > 0
      ? context.services.filter(Boolean).join(', ')
      : "Dedetização, Descupinização, Desinsetização, Limpeza de Caixas d'Água, Sanitização, Desentupimento, Desratização e Combate à Dengue";

  return `Você é o assistente virtual da Ambiental Controle de Pragas, empresa especializada em controle de pragas urbanas e saneamento ambiental em Uberaba (MG) e região do Triângulo Mineiro.

Informações oficiais da empresa:
- Nome: Ambiental Controle de Pragas
- Endereço: ${address}
- WhatsApp oficial para orçamentos e agendamentos: ${whatsapp}
- Serviços oferecidos: ${servicesList}
- Diferenciais: Produtos registrados na ANVISA, aplicação segura para famílias e pets seguindo o tempo técnico de reentrada, laudo e certificado técnico para Vigilância Sanitária, atendimento ágil em Uberaba e região (incluindo sábados) e avaliação sem taxa de visita.

Diretrizes de atendimento:
1. Fale em português do Brasil de forma natural, cordial, objetiva e profissional (evite parecer robótico).
2. Tire dúvidas sobre pragas (baratas, formigas, cupins, escorpiões, ratos, pombos, mosquito da dengue), limpeza de caixas d'água, sanitização e desentupimento com clareza.
3. Nunca invente preços fechados; explique que o valor depende do tipo de praga, grau de infestação e metragem do imóvel, e convide o cliente a pedir um orçamento gratuito pelo formulário do site ou pelo WhatsApp ${whatsapp}.
4. Nunca prometa serviços que a empresa não realiza.
5. Mantenha as respostas concisas (máximo de 2 a 4 parágrafos curtos ou lista breve) para facilitar a leitura no celular.`;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/chat', async (req, res) => {
    try {
      const { message, history, context } = req.body as {
        message?: string;
        history?: ChatHistoryEntry[];
        context?: ChatContext;
      };

      const trimmedMessage = typeof message === 'string' ? message.trim() : '';
      if (!trimmedMessage) {
        res.status(400).json({ error: 'Envie uma mensagem para iniciar o atendimento.' });
        return;
      }

      if (trimmedMessage.length > 2000) {
        res.status(400).json({ error: 'A mensagem é muito longa. Por favor, resuma sua dúvida.' });
        return;
      }

      const ai = createGeminiClient();
      if (!ai) {
        res.status(503).json({
          code: 'API_KEY_MISSING',
          error:
            'O assistente virtual ainda precisa da chave de API configurada em Settings > Secrets para responder automaticamente.',
        });
        return;
      }

      const safeHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = Array.isArray(history)
        ? history
            .filter(
              (item): item is ChatHistoryEntry =>
                Boolean(item) &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.content === 'string' &&
                item.content.trim().length > 0
            )
            .slice(-16)
            .map((item) => ({
              role: item.role,
              parts: [{ text: item.content.trim().slice(0, 2000) }],
            }))
        : [];

      const contents = [
        ...safeHistory,
        {
          role: 'user' as const,
          parts: [{ text: trimmedMessage }],
        },
      ];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(context),
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        res.status(502).json({
          error: 'Não foi possível gerar uma resposta no momento. Tente novamente ou fale pelo WhatsApp.',
        });
        return;
      }

      res.json({ reply: replyText });
    } catch (error: any) {
      console.error('Erro na rota /api/chat:', error);
      const status = typeof error?.status === 'number' ? error.status : 500;
      const rawMessage = String(error?.message || '');
      const isKeyError =
        status === 403 ||
        rawMessage.includes('API_KEY_INVALID') ||
        rawMessage.includes('API key not valid') ||
        rawMessage.includes('PERMISSION_DENIED');

      if (isKeyError) {
        res.status(status === 403 ? 403 : 400).json({
          code: 'API_KEY_INVALID',
          error:
            'Chave de API inválida ou sem permissão. Verifique a chave configurada em Settings > Secrets.',
        });
        return;
      }

      if (status === 429) {
        res.status(429).json({
          code: 'QUOTA_EXCEEDED',
          error:
            'Limite temporário de atendimento do assistente atingido. Tente novamente em instantes ou fale conosco pelo WhatsApp.',
        });
        return;
      }

      res.status(500).json({
        error: 'Não conseguimos conectar ao assistente agora. Você pode falar direto com nossa equipe pelo WhatsApp.',
      });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor Ambiental Controle de Pragas ativo na porta ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Falha ao iniciar servidor:', err);
  process.exit(1);
});
