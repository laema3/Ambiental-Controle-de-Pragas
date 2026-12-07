import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Loader2, User, Headphones, Phone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ServiceItem } from '../types';
import { sendMessageToAssistant, AssistantHistoryItem } from '../services/geminiService';
import { renderFormattedText } from '../utils/serviceCatalog';

interface ChatBotProps {
  businessInfo?: {
    whatsapp?: string;
    address?: string;
  };
  services?: ServiceItem[];
}

const QUICK_QUESTIONS = [
  'Como funciona a dedetização?',
  'Os produtos são seguros para pets e crianças?',
  'Vocês atendem aos sábados?',
];

export const ChatBot: React.FC<ChatBotProps> = ({ businessInfo, services = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<AssistantHistoryItem[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const whatsappDisplay = businessInfo?.whatsapp || '(34) 98855-1726';
  const whatsappNumeric = whatsappDisplay.replace(/\D/g, '') || '34988551726';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const sendText = async (rawText: string) => {
    const userMessage = rawText.trim();
    if (!userMessage || isLoading) return;

    const previousHistory = [...messages];
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const result = await sendMessageToAssistant(userMessage, previousHistory, {
        whatsapp: whatsappDisplay,
        address: businessInfo?.address,
        services: services.map((s) => s.title).filter(Boolean),
      });

      const botContent =
        result.reply ||
        result.error ||
        `Não conseguimos responder agora. Você pode falar diretamente pelo WhatsApp ${whatsappDisplay}.`;

      setMessages((prev) => [...prev, { role: 'model', content: botContent }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content: `Houve uma instabilidade no atendimento online. Fale direto com nossa equipe pelo WhatsApp ${whatsappDisplay}.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = () => {
    sendText(input);
  };

  return (
    <>
      {/* Botão Flutuante de Atendimento */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 z-50 bg-brand-blue text-white p-4 rounded-full shadow-2xl hover:bg-red-600 transition-all transform hover:scale-105 active:scale-95 group border-2 border-white/20"
        title="Atendimento Online Ambiental"
        aria-label="Abrir atendimento online"
      >
        <MessageSquare size={24} className="group-hover:scale-105 transition-transform" />
      </button>

      {/* Janela do Chat */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            className="fixed bottom-6 right-6 z-[60] w-[92%] sm:w-[400px] h-[580px] max-h-[82vh] bg-white rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.28)] border border-slate-200 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-brand-blue px-6 py-5 flex items-center justify-between text-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-green/20 border border-brand-green/40 rounded-xl flex items-center justify-center text-brand-green">
                  <Headphones size={20} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-yellow-400 text-base leading-tight tracking-tight">
                    Atendimento Ambiental
                  </h3>
                  <p className="text-xs text-slate-300 font-medium">
                    Tira-dúvidas e pré-orçamento
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="text-slate-300 hover:text-white hover:bg-red-600 p-2 rounded-xl transition-colors"
                aria-label="Fechar atendimento"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages Area */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50 hide-scrollbar"
            >
              {messages.length === 0 && (
                <div className="py-6 space-y-5">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
                    <h4 className="font-display font-bold text-yellow-500 text-base mb-1.5">
                      Olá! Como podemos ajudar hoje?
                    </h4>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      Tire dúvidas sobre dedetização, descupinização, limpeza de caixa d&apos;água, segurança para pets ou solicite uma avaliação em Uberaba e região.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500 px-1">
                      Perguntas frequentes:
                    </p>
                    {QUICK_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => sendText(question)}
                        className="w-full text-left px-4 py-3 bg-white border border-slate-200 rounded-xl text-sm font-medium text-slate-700 hover:bg-red-600 hover:text-white hover:border-red-600 transition-colors"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-2.5 max-w-[88%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        msg.role === 'user'
                          ? 'bg-brand-blue text-white'
                          : 'bg-brand-green/15 text-brand-green'
                      }`}
                    >
                      {msg.role === 'user' ? <User size={15} /> : <Headphones size={15} />}
                    </div>
                    <div
                      className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-brand-blue text-white rounded-tr-none font-medium'
                          : 'bg-white text-slate-700 rounded-tl-none border border-slate-200/80 shadow-sm'
                      }`}
                    >
                      {renderFormattedText(msg.content)}
                    </div>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white px-4 py-3 rounded-2xl border border-slate-200/80 flex items-center gap-2.5 shadow-sm">
                    <Loader2 size={16} className="animate-spin text-brand-green" />
                    <span className="text-xs font-semibold text-slate-500">Digitando resposta...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 bg-white border-t border-slate-200/80">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Escreva sua dúvida aqui..."
                  className="flex-1 px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-brand-green/30 focus:border-brand-green transition-all text-sm text-slate-800"
                />
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="w-11 h-11 bg-brand-green text-white rounded-xl flex items-center justify-center hover:bg-red-600 transition-colors disabled:opacity-40 shrink-0"
                  aria-label="Enviar mensagem"
                >
                  <Send size={17} />
                </button>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500 px-1">
                <span>Atendimento Ambiental</span>
                <a
                  href={`https://wa.me/55${whatsappNumeric}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-brand-blue hover:text-red-600 transition-colors"
                >
                  <Phone size={12} /> Falar no WhatsApp
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
