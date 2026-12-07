export interface AssistantHistoryItem {
  role: 'user' | 'model';
  content: string;
}

export interface AssistantContext {
  whatsapp?: string;
  address?: string;
  services?: string[];
}

export interface AssistantResponse {
  reply?: string;
  error?: string;
  code?: string;
}

export const sendMessageToAssistant = async (
  message: string,
  history: AssistantHistoryItem[],
  context?: AssistantContext
): Promise<AssistantResponse> => {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        history,
        context,
      }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      return {
        error:
          data.error ||
          'Não foi possível conectar ao assistente no momento. Tente novamente ou fale pelo WhatsApp.',
        code: data.code,
      };
    }

    return {
      reply: data.reply,
    };
  } catch (error) {
    console.error('Erro ao comunicar com /api/chat:', error);
    return {
      error:
        'Não foi possível conectar ao servidor do assistente. Verifique sua conexão ou fale direto pelo WhatsApp.',
    };
  }
};

export const sendMessageToGemini = async (
  message: string,
  history: { role: 'user' | 'model'; parts: { text: string }[] }[]
): Promise<string> => {
  const normalizedHistory: AssistantHistoryItem[] = history.map((item) => ({
    role: item.role,
    content: item.parts.map((p) => p.text).join(' '),
  }));

  const result = await sendMessageToAssistant(message, normalizedHistory);
  return result.reply || result.error || 'Não foi possível processar sua mensagem.';
};