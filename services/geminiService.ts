import { GoogleGenAI } from "@google/genai";

let aiInstance: GoogleGenAI | null = null;

// @ts-ignore
const getAI = () => {
  if (aiInstance) return aiInstance;
  
  // 1. Tenta do LocalStorage (definido pelo usuário)
  const localKey = typeof window !== 'undefined' ? localStorage.getItem('gemini_api_key') : null;

  // 2. Tenta das variáveis de ambiente
  // @ts-ignore
  const envKey = (typeof __API_KEY__ !== 'undefined' ? __API_KEY__ : '') || process.env.API_KEY || process.env.GEMINI_API_KEY;
  
  const apiKey = localKey || envKey;
  
  if (!apiKey) {
    console.warn("Gemini API Key not found. Chatbot will not work.");
    return null;
  }
  
  aiInstance = new GoogleGenAI({ apiKey });
  return aiInstance;
};

export const setManualApiKey = (key: string) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('gemini_api_key', key);
    aiInstance = null; // Força recriação da instância
  }
};

export const sendMessageToGemini = async (
  message: string, 
  history: { role: 'user' | 'model'; parts: { text: string }[] }[]
): Promise<string> => {
  try {
    const ai = getAI();
    if (!ai) {
        return "Desculpe, o chat está temporariamente indisponível (Chave de API não configurada).";
    }

    const model = 'gemini-3-flash-preview';
    
    // Convert simplified history to Gemini format if needed, 
    // but here we will just use a fresh chat session for simplicity or maintain context if we pass it properly.
    // For a simple widget, we often just send the history as context or use the chat API.
    
    const chat = ai.chats.create({
      model: model,
      config: {
        systemInstruction: `Você é o "Ambiental Bot", um assistente virtual especialista da empresa Ambiental Controle de Pragas.
        
        Seu tom deve ser: Profissional, empático, seguro e educativo.
        
        Suas funções:
        1. Explicar riscos de pragas (cupins, baratas, ratos, escorpiões, pombos, formigas).
        2. Explicar métodos de dedetização (gel, pulverização, iscas) de forma simples.
        3. Enfatizar a segurança dos produtos (biodegradáveis, seguros para pets e crianças após período de reentrada).
        4. Incentivar o agendamento de uma visita técnica ou orçamento.
        5. Se perguntarem preço, diga que depende da infestação e da área, mas que você pode ajudar a entender os sinais do problema.
        
        Nunca invente preços. Sempre direcione para o botão de "Solicitar Orçamento" para valores exatos.
        Responda de forma concisa e use formatação markdown leve (negrito) para destacar pontos importantes.`,
      },
      history: history 
    });

    const result = await chat.sendMessage({ message });
    return result.text || "Desculpe, não consegui processar sua resposta no momento.";
  } catch (error) {
    console.error("Erro ao comunicar com Gemini:", error);
    return "Desculpe, ocorreu um erro na comunicação. Tente novamente mais tarde.";
  }
};