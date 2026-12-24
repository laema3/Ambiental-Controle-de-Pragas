import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface ServiceSeoEntry {
  slug: string;
  name: string;
  title: string;
  description: string;
  faqs?: Array<{ question: string; answer: string }>;
}

const SERVICE_SEO_CATALOG: ServiceSeoEntry[] = [
  {
    slug: 'dedetizacao',
    name: 'Dedetização',
    title: 'Dedetização em Uberaba e Região | Ambiental Controle de Pragas',
    description:
      'Dedetização profissional em Uberaba com produtos registrados na ANVISA, aplicação segura para famílias e pets e laudo técnico. Peça seu orçamento.',
  },
  {
    slug: 'escorpioes',
    name: 'Controle de Escorpiões',
    title: 'Controle de Escorpiões em Uberaba | Ambiental Controle de Pragas',
    description:
      'Encontrou um escorpião em casa ou na empresa? Inspeção técnica, controle de baratas, vedação preventiva e atendimento em Uberaba e região.',
    faqs: [
      {
        question: 'Dedetização mata escorpião?',
        answer: 'Sozinha, não é a solução. O principal é eliminar abrigo, acesso e alimento.',
      },
      {
        question: 'Apareceu só um. Devo me preocupar?',
        answer: 'Sim, vale inspecionar. Pode haver outros escondidos.',
      },
      {
        question: 'Vocês atendem fora de Uberaba?',
        answer: 'Sim: Uberlândia, Araxá, Sacramento, Delta, Conquista e Igarapava.',
      },
    ],
  },
  {
    slug: 'descupinizacao',
    name: 'Descupinização',
    title: 'Descupinização em Uberaba e Região | Ambiental Controle de Pragas',
    description:
      'Eliminação de cupins de madeira seca e subterrâneos em Uberaba com barreira química de precisão e garantia documentada. Solicite avaliação.',
  },
  {
    slug: 'desinsetizacao-geral',
    name: 'Desinsetização Geral',
    title: 'Desinsetização em Uberaba e Região | Ambiental Controle de Pragas',
    description:
      'Desinsetização técnica contra baratas, formigas, aranhas, traças e insetos urbanos em Uberaba. Gel inodoro, baixo impacto e laudo ANVISA.',
  },
  {
    slug: 'limpeza-de-caixas-dagua',
    name: "Limpeza de Caixas d'Água",
    title: "Limpeza de Caixas d'Água em Uberaba | Ambiental Controle de Pragas",
    description:
      "Higienização e desinfecção bacteriológica de caixas d'água e cisternas em Uberaba com certificado sanitário. Agende com a Ambiental.",
  },
  {
    slug: 'sanitizacao',
    name: 'Sanitização',
    title: 'Sanitização de Ambientes em Uberaba | Ambiental Controle de Pragas',
    description:
      'Sanitização profissional com nebulização UBV contra vírus, bactérias, fungos e ácaros em Uberaba e região. Seguro e sem manchar superfícies.',
  },
  {
    slug: 'desentupimento',
    name: 'Desentupimento',
    title: 'Desentupimento em Uberaba sem Quebra-Quebra | Ambiental',
    description:
      'Desentupimento rápido e limpo de pias, ralos, vasos sanitários, caixas de gordura e esgoto em Uberaba sem quebrar pisos ou paredes.',
  },
  {
    slug: 'desratizacao',
    name: 'Desratização',
    title: 'Desratização em Uberaba e Região | Ambiental Controle de Pragas',
    description:
      'Controle seguro de ratos, ratazanas e camundongos em Uberaba com porta-iscas lacrados para proteção de crianças e pets e laudo ANVISA.',
  },
  {
    slug: 'dengue',
    name: 'Combate à Dengue',
    title: 'Combate à Dengue e Mosquitos em Uberaba | Ambiental',
    description:
      'Nebulização espacial, tratamento residual e larvicidas seguros contra o mosquito Aedes aegypti em residências, condomínios e empresas de Uberaba.',
  },
];

const SERVICE_SEO_BY_SLUG = new Map<string, ServiceSeoEntry>(
  SERVICE_SEO_CATALOG.map((entry) => [entry.slug, entry])
);

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function humanizeSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getBaseOrigin(req: express.Request): string {
  const configuredUrl = process.env.APP_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, '');
  }
  const forwardedProto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim();
  const proto = forwardedProto || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function resolveSeoForPath(pathname: string, origin: string) {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/';
  const serviceMatch = normalizedPath.match(/^\/servico\/([^/]+)$/);

  const baseBusiness = {
    '@type': 'PestControlService',
    name: 'Ambiental Controle de Pragas',
    url: origin,
    telephone: '+55-34-98855-1726',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Rua Ibiá, 159 - Fabrício',
      addressLocality: 'Uberaba',
      addressRegion: 'MG',
      addressCountry: 'BR',
    },
    areaServed: ['Uberaba', 'Uberlândia', 'Araxá', 'Sacramento', 'Delta', 'Conquista', 'Igarapava'],
  };

  if (serviceMatch) {
    const rawSlug = decodeURIComponent(serviceMatch[1]).toLowerCase();
    const matched =
      SERVICE_SEO_BY_SLUG.get(rawSlug) ||
      (rawSlug === 'desinsetizacao' ? SERVICE_SEO_BY_SLUG.get('desinsetizacao-geral') : undefined);

    const displayName = matched?.name || humanizeSlug(rawSlug);
    const title = matched?.title || `${displayName} em Uberaba e Região | Ambiental Controle de Pragas`;
    const description =
      matched?.description ||
      `Atendimento especializado em ${displayName} em Uberaba e Triângulo Mineiro pela Ambiental Controle de Pragas. Mais de 15 anos de experiência e laudo ANVISA.`;
    const canonicalUrl = `${origin}/servico/${encodeURIComponent(rawSlug)}`;

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Service',
        name: displayName,
        description,
        url: canonicalUrl,
        provider: baseBusiness,
        areaServed: baseBusiness.areaServed,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Início', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: 'Serviços', item: `${origin}/#services` },
          { '@type': 'ListItem', position: 3, name: displayName, item: canonicalUrl },
        ],
      },
    ];

    if (matched?.faqs && matched.faqs.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        mainEntity: matched.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      });
    }

    return {
      title,
      description,
      canonicalUrl,
      jsonLd: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
    };
  }

  const homeTitle = 'Ambiental Controle de Pragas | Dedetização em Uberaba e Região';
  const homeDescription =
    "Especialistas em dedetização, controle de escorpiões, descupinização, desratização, desinsetização, limpeza de caixas d'água, sanitização, desentupimento e combate à dengue em Uberaba e região.";
  const canonicalUrl = `${origin}/`;

  return {
    title: homeTitle,
    description: homeDescription,
    canonicalUrl,
    jsonLd: JSON.stringify({
      '@context': 'https://schema.org',
      ...baseBusiness,
      description: homeDescription,
    }),
  };
}

function injectSeoIntoHtml(html: string, req: express.Request): string {
  const origin = getBaseOrigin(req);
  const seo = resolveSeoForPath(req.path, origin);
  const safeTitle = escapeHtmlAttr(seo.title);
  const safeDesc = escapeHtmlAttr(seo.description);
  const safeUrl = escapeHtmlAttr(seo.canonicalUrl);
  const safeJsonLd = seo.jsonLd.replace(/<\/script/gi, '<\\/script');

  let out = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
    .replace(
      /<meta\s+name=["']description["'][^>]*>/i,
      `<meta name="description" content="${safeDesc}">`
    )
    .replace(
      /<link\s+rel=["']canonical["'][^>]*>/i,
      `<link rel="canonical" href="${safeUrl}" />`
    )
    .replace(
      /<meta\s+property=["']og:title["'][^>]*>/i,
      `<meta property="og:title" content="${safeTitle}">`
    )
    .replace(
      /<meta\s+property=["']og:description["'][^>]*>/i,
      `<meta property="og:description" content="${safeDesc}">`
    )
    .replace(
      /<meta\s+property=["']og:url["'][^>]*>/i,
      `<meta property="og:url" content="${safeUrl}">`
    )
    .replace(
      /<meta\s+name=["']twitter:title["'][^>]*>/i,
      `<meta name="twitter:title" content="${safeTitle}">`
    )
    .replace(
      /<meta\s+name=["']twitter:description["'][^>]*>/i,
      `<meta name="twitter:description" content="${safeDesc}">`
    );

  const ldTag = `<script type="application/ld+json" id="server-seo-jsonld">${safeJsonLd}</script>`;
  if (out.includes('</head>')) {
    out = out.replace('</head>', `  ${ldTag}\n  </head>`);
  }

  return out;
}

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
      : "Dedetização, Controle de Escorpiões, Descupinização, Desinsetização, Limpeza de Caixas d'Água, Sanitização, Desentupimento, Desratização e Combate à Dengue";

  return `Você é o assistente virtual da Ambiental Controle de Pragas, empresa especializada em controle de pragas urbanas e saneamento ambiental em Uberaba (MG) e região do Triângulo Mineiro.

Informações oficiais da empresa:
- Nome: Ambiental Controle de Pragas
- Endereço: ${address}
- WhatsApp oficial para orçamentos e agendamentos: ${whatsapp}
- Serviços oferecidos: ${servicesList}
- Cidades atendidas na região: Uberaba, Uberlândia, Araxá, Sacramento, Delta, Conquista e Igarapava
- Diferenciais: Mais de 15 anos de experiência, licenciada pela Vigilância Sanitária, produtos registrados na ANVISA, aplicação segura para famílias e pets seguindo o tempo técnico de reentrada, laudo e certificado técnico, e avaliação sem taxa de visita.

Diretrizes de atendimento:
1. Fale em português do Brasil de forma natural, cordial, objetiva e profissional (evite parecer robótico).
2. Tire dúvidas sobre pragas (baratas, formigas, cupins, escorpiões, ratos, pombos, mosquito da dengue), limpeza de caixas d'água, sanitização e desentupimento com clareza.
3. Em caso de picada de escorpião, oriente sempre a procurar atendimento médico imediatamente ou ligar para o SAMU (192), lembrando que gelo, torniquete, cortes e sucção são proibidos.
4. Nunca invente preços fechados; explique que o valor depende do tipo de praga, grau de infestação e metragem do imóvel, e convide o cliente a pedir um orçamento gratuito pelo formulário do site ou pelo WhatsApp ${whatsapp}.
5. Nunca prometa serviços que a empresa não realiza.
6. Mantenha as respostas concisas (máximo de 2 a 4 parágrafos curtos ou lista breve) para facilitar a leitura no celular.`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.get('/robots.txt', (req, res) => {
    const origin = getBaseOrigin(req);
    res.type('text/plain; charset=utf-8').send(
      `User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`
    );
  });

  app.get('/sitemap.xml', (req, res) => {
    const origin = getBaseOrigin(req);
    const today = new Date().toISOString().split('T')[0];
    const urls = [
      { loc: `${origin}/`, priority: '1.0' },
      ...SERVICE_SEO_CATALOG.map((item) => ({
        loc: `${origin}/servico/${item.slug}`,
        priority: '0.9',
      })),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (entry) => `  <url>
    <loc>${entry.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;

    res.type('application/xml; charset=utf-8').send(xml);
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
      appType: 'custom',
    });
    app.use(vite.middlewares);

    // Express 5 safe catch-all middleware for SPA routes (e.g. /, /servico/:slug)
    app.use(async (req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
        const withSeo = injectSeoIntoHtml(transformed, req);
        res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(withSeo);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndexPath = path.join(distDir, 'index.html');
    const cachedProdHtml = fs.existsSync(distIndexPath)
      ? fs.readFileSync(distIndexPath, 'utf-8')
      : '';

    app.use(express.static(distDir, { index: false }));

    // Express 5 safe catch-all middleware (replaces broken app.get('*') in Express 5)
    app.use((req, res, next) => {
      if (req.method !== 'GET' || req.path.startsWith('/api/')) {
        next();
        return;
      }
      const html = cachedProdHtml || (fs.existsSync(distIndexPath) ? fs.readFileSync(distIndexPath, 'utf-8') : '');
      if (!html) {
        res.status(503).send('Aplicação em preparação. Execute o build primeiro.');
        return;
      }
      res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).send(injectSeoIntoHtml(html, req));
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
