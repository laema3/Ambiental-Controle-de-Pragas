import React from 'react';
import { MessageCircle } from 'lucide-react';

interface WhatsAppFloatProps {
  whatsapp: string;
}

export const WhatsAppFloat: React.FC<WhatsAppFloatProps> = ({ whatsapp }) => {
  // Extract only numbers for the API link
  const numericWhatsapp = whatsapp.replace(/\D/g, '');
  
  return (
    <a
      href={`https://wa.me/55${numericWhatsapp}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 left-6 z-[100] bg-green-500 hover:bg-green-600 text-white p-4 rounded-full shadow-lg transition-all duration-300 hover:-translate-y-1 group flex items-center gap-2 overflow-hidden max-w-[60px] hover:max-w-[200px]"
    >
      <MessageCircle size={28} fill="white" className="flex-shrink-0" />
      <span className="whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300 font-bold pr-2">
        Fale no WhatsApp
      </span>
    </a>
  );
};