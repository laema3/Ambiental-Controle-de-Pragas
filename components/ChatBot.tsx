
import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Bot, Loader2, Sparkles, User } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from '@google/genai';

interface Message {
  role: 'user' | 'model';
  content: string;
}

export const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const aiRef = useRef<any>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const getAI = () => {
    if (aiRef.current) return aiRef.current;
    const apiKey = process.env.GEMINI_API_KEY || '';
    if (!apiKey) return null;
    aiRef.current = new GoogleGenAI(apiKey);
    return aiRef.current;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const genAI = getAI();
      if (!genAI) {
        throw new Error("Gemini API key not configured");
      }

      const model = genAI.getGenerativeModel({ 
        model: 'gemini-2.0-flash',
        systemInstruction: `Você é o assistente virtual da Ambiental Controle de Pragas, uma empresa especializada em dedetização e controle de pragas em Uberaba (MG).
          Seu objetivo é tirar dúvidas dos clientes de forma profissional, atenciosa e direta.
          
          Informações da Empresa:
          - Nome: Ambiental Controle de Pragas
          - Localização: Rua Ibiá, 159 - Fabrício, Uberaba (MG)
          - Serviços: Dedetização de baratas, formigas, cupins, escorpiões, ratos, pombos, limpeza de caixa d'água.
          - Atendimento: Uberaba e região. Atendemos de segunda a sexta e também aos SÁBADOS.
          - Diferenciais: Atendimento sempre no MESMO DIA, NÃO COBRAMOS TAXA DE VISITA para avaliação técnica.
          - Orçamento: Oferecemos orçamento gratuito e retorno em menos de 1 hora.
          - WhatsApp de Contato: (34) 98855-1726
          
          Diretrizes:
          1. Sempre seja cordial.
          2. Se o cliente pedir um orçamento, forneça o link/número do WhatsApp (34) 98855-1726.
          3. Não invente serviços que a empresa não presta.
          4. Se não souber a resposta, peça para o cliente falar com um técnico no WhatsApp.
          5. Mantenha as respostas curtas e objetivas.`,
      });

      const chat = model.startChat({
        history: messages.map(m => ({
          role: m.role,
          parts: [{ text: m.content }]
        })),
      });

      const result = await chat.sendMessage(userMessage);
      const botContent = result.response.text() || 'Desculpe, tive um problema ao processar sua resposta. Por favor, tente falar conosco pelo WhatsApp (34) 98855-1726.';
      setMessages(prev => [...prev, { role: 'model', content: botContent }]);
    } catch (error) {
      console.error('ChatBot Error:', error);
      setMessages(prev => [...prev, { role: 'model', content: 'Ops! Ocorreu um erro técnico. Por favor, entre em contato via WhatsApp para melhor atendimento.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Botão Flutuante */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 z-50 bg-yellow-400 text-slate-900 p-4 rounded-full shadow-2xl hover:bg-yellow-500 transition-all transform hover:scale-110 active:scale-95 group border-2 border-yellow-200"
        title="Falar com Assistente IA"
      >
        <div className="relative">
          <Bot size={28} className="group-hover:rotate-12 transition-transform" />
          <span className="absolute -top-1 -right-1 flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-green opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-brand-green"></span>
          </span>
        </div>
      </button>

      {/* Janela do Chat */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="fixed bottom-6 right-6 z-[60] w-[90%] sm:w-[400px] h-[600px] bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(15,23,42,0.3)] border border-slate-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-yellow-400 p-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-slate-900 rounded-2xl flex items-center justify-center">
                  <Bot className="text-white" size={24} />
                </div>
                <div>
                  <h3 className="text-slate-900 font-black text-sm uppercase tracking-widest leading-tight">Ambiental IA</h3>
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-green-600 rounded-full animate-pulse"></span>
                    <span className="text-[10px] text-green-700 font-bold uppercase tracking-widest">Online Agora</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-slate-700 hover:text-slate-900 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50 hide-scrollbar"
            >
              {messages.length === 0 && (
                <div className="text-center py-10 space-y-4">
                  <div className="w-16 h-16 bg-yellow-400/20 rounded-full flex items-center justify-center mx-auto">
                    <Sparkles className="text-yellow-600" size={32} />
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest">Olá! Eu sou a Ambiental IA</h4>
                    <p className="text-slate-500 text-[11px] leading-relaxed max-w-[200px] mx-auto font-bold uppercase tracking-wider">
                      Como posso ajudar no controle de pragas do seu ambiente hoje?
                    </p>
                  </div>
                </div>
              )}

              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: msg.role === 'user' ? 10 : -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-brand-blue text-white' : 'bg-yellow-400 text-slate-900'}`}>
                      {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                    </div>
                    <div className={`p-4 rounded-2xl text-xs font-bold leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-brand-blue text-white rounded-tr-none' 
                        : 'bg-white text-slate-700 rounded-tl-none border border-slate-100'
                    }`}>
                      {msg.content}
                    </div>
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin text-yellow-500" />
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Pensando...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-6 bg-white border-t border-slate-50">
              <div className="relative">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Escreva sua dúvida aqui..."
                  className="w-full pl-6 pr-14 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-yellow-400 transition-all font-bold text-xs"
                />
                <button
                  onClick={handleSend}
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2 top-2 w-10 h-10 bg-yellow-400 text-slate-900 rounded-xl flex items-center justify-center hover:bg-yellow-500 transition-all disabled:opacity-50"
                >
                  <Send size={18} />
                </button>
              </div>
              <p className="mt-4 text-center text-[8px] text-slate-400 font-black uppercase tracking-[0.2em]">
                Assistente de I.A Treinado para Ambiental
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
