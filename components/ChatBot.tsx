import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, Loader2 } from 'lucide-react';
import { sendMessageToGemini, setManualApiKey } from '../services/geminiService';
import { ChatMessage } from '../types';

export const ChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Olá! Sou o assistente virtual da Ambiental. Posso ajudar você a identificar uma praga ou tirar dúvidas sobre nossos serviços? 🛡️'
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showApiKeyInput, setShowApiKeyInput] = useState(false);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const toggleChat = () => setIsOpen(!isOpen);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSaveApiKey = () => {
    if (apiKeyInput.trim()) {
      setManualApiKey(apiKeyInput.trim());
      setShowApiKeyInput(false);
      // Remove a mensagem de erro anterior se houver
      setMessages(prev => prev.filter(m => !m.text.includes("Chave de API não configurada")));
      // Adiciona mensagem de sucesso
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: 'Chave de API salva! Tente enviar sua mensagem novamente.'
      }]);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Prepare history for API
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const responseText = await sendMessageToGemini(userMsg.text, history);

      if (responseText.includes("Chave de API não configurada")) {
        setShowApiKeyInput(true);
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: 'model',
        text: 'Desculpe, tive um problema técnico. Por favor, tente novamente ou entre em contato pelo WhatsApp.',
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={toggleChat}
        className={`fixed bottom-6 right-6 z-[100] p-4 rounded-full shadow-lg transition-all duration-300 ${
          isOpen ? 'bg-red-500 rotate-90' : 'bg-brand-green hover:bg-brand-dark'
        } text-white`}
        aria-label="Chat de suporte"
      >
        {isOpen ? <X size={28} /> : <MessageCircle size={28} />}
      </button>

      {/* Chat Window */}
      <div
        className={`fixed bottom-24 right-6 z-[99] w-full max-w-sm bg-white rounded-2xl shadow-2xl transition-all duration-300 transform origin-bottom-right overflow-hidden border border-gray-100 ${
          isOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'
        }`}
        style={{ maxHeight: '600px', height: '80vh' }}
      >
        {/* Header */}
        <div className="bg-brand-blue p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-white">
            <div className="bg-white/10 p-2 rounded-full">
              <Bot size={20} className="text-brand-green" />
            </div>
            <div>
              <h3 className="font-bold text-sm">Ambiental IA</h3>
              <p className="text-xs text-gray-300 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></span>
                Online agora
              </p>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 p-4 overflow-y-auto bg-gray-50 h-[calc(100%-130px)] space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] p-3 rounded-2xl text-sm leading-relaxed shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-brand-green text-white rounded-br-none'
                    : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                } ${msg.isError ? 'bg-red-50 border-red-200 text-red-600' : ''}`}
              >
                 {/* Simple markdown parser replacer for bold text */}
                <span dangerouslySetInnerHTML={{ 
                  __html: msg.text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') 
                }} />
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white p-3 rounded-2xl rounded-bl-none border border-gray-200 shadow-sm flex items-center space-x-2">
                <Loader2 size={16} className="animate-spin text-brand-green" />
                <span className="text-xs text-gray-500">Digitando...</span>
              </div>
            </div>
          )}
          
          {showApiKeyInput && (
            <div className="flex justify-center p-2 animate-fade-in">
               <div className="bg-red-50 border border-red-200 p-3 rounded-lg w-full max-w-[90%]">
                 <p className="text-xs text-red-700 mb-2 font-semibold">Configuração Necessária</p>
                 <p className="text-[10px] text-red-600 mb-2">A chave de API do sistema não foi detectada. Insira sua chave Gemini API abaixo:</p>
                 <div className="flex gap-2">
                   <input 
                     type="password" 
                     value={apiKeyInput}
                     onChange={(e) => setApiKeyInput(e.target.value)}
                     placeholder="Cole sua API Key aqui..."
                     className="flex-1 text-xs p-1.5 border border-red-200 rounded focus:outline-none focus:border-red-400"
                   />
                   <button 
                     onClick={handleSaveApiKey}
                     className="bg-red-600 text-white text-xs px-3 py-1.5 rounded hover:bg-red-700 transition-colors"
                   >
                     Salvar
                   </button>
                 </div>
                 <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-[10px] text-red-500 underline mt-2 block text-center">
                   Obter chave gratuita no Google AI Studio
                 </a>
               </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 w-full p-4 bg-white border-t border-gray-100">
          <div className="flex items-center bg-gray-100 rounded-full px-4 py-2 focus-within:ring-2 focus-within:ring-brand-green/20 transition-all">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Digite sua dúvida..."
              className="flex-1 bg-transparent border-none focus:outline-none text-sm text-gray-700 placeholder-gray-400"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !inputText.trim()}
              className="ml-2 text-brand-green hover:text-brand-dark disabled:opacity-50 transition-colors"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};