import React, { useState, useEffect } from 'react';
import { ShieldCheck, Clock, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface HeroProps {
  backgroundImage: string | string[];
  title?: string;
}

export const Hero: React.FC<HeroProps> = ({ backgroundImage, title }) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Normaliza para array, mesmo que venha string única
  const images = Array.isArray(backgroundImage) 
    ? backgroundImage 
    : [backgroundImage];

  // Função para processar o título e aplicar a cor verde onde tiver asteriscos
  const renderTitle = (text: string) => {
    if (!text) return (
      <>
        Proteção invisível,<br />
        <span className="text-brand-green">segurança total</span> para seu ambiente.
      </>
    );

    const parts = text.split('*');
    return parts.map((part, index) => {
      // Partes ímpares (1, 3, 5...) estavam entre asteriscos
      if (index % 2 === 1) {
        return <span key={index} className="text-brand-green">{part}</span>;
      }
      return part;
    });
  };

  useEffect(() => {
    if (images.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [images]);

  return (
    <div className="relative bg-brand-blue overflow-hidden transition-all duration-500">
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <AnimatePresence mode="popLayout">
          <motion.img 
            key={currentImageIndex}
            src={images[currentImageIndex]}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 0.6, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5 }}
            alt="Banner Principal" 
            className="absolute inset-0 w-full h-full object-cover"
          />
        </AnimatePresence>
        {/* Degradê ajustado: Mais transparente à direita para clarear a imagem, mas escuro à esquerda para leitura do texto */}
        <div className="absolute inset-0 bg-gradient-to-r from-brand-blue/95 via-brand-blue/70 to-transparent z-10"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
        <div className="lg:w-2/3">
          <div className="inline-flex items-center px-3 py-1 rounded-full bg-brand-green/10 border border-brand-green/20 text-brand-green text-sm font-semibold mb-6 backdrop-blur-sm bg-brand-blue/30">
            <span className="flex h-2 w-2 rounded-full bg-brand-green mr-2"></span>
            Líder em Dedetização Sustentável
          </div>
          
          <h1 className="text-5xl md:text-7xl font-black text-white leading-[0.9] mb-8 drop-shadow-lg tracking-tighter">
            {renderTitle(title || "")}
          </h1>
          
          <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-2xl leading-relaxed drop-shadow-md font-medium">
            Controle de pragas com tecnologia avançada e respeito ao meio ambiente. 
            Soluções definitivas para residências, comércios e indústrias com atendimento 24 horas.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <button 
              onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-5 bg-brand-green hover:bg-brand-dark text-white font-black rounded-2xl shadow-xl hover:shadow-brand-green/20 transition-all transform hover:-translate-y-1 uppercase tracking-widest text-xs"
            >
              Solicitar Orçamento Grátis
            </button>
            <button 
              onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-10 py-5 bg-white/10 hover:bg-white/20 text-white font-black rounded-2xl backdrop-blur-sm transition-all border border-white/20 shadow-sm uppercase tracking-widest text-xs"
            >
              Conhecer Serviços
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-white border-t border-white/20 pt-8">
            <div className="flex items-center gap-3">
              <ShieldCheck className="text-brand-green drop-shadow-md" size={24} />
              <span className="font-semibold drop-shadow-md">Garantia Estendida</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="text-brand-green drop-shadow-md" size={24} />
              <span className="font-semibold drop-shadow-md">Atendimento 24h</span>
            </div>
            <div className="flex items-center gap-3">
              <Award className="text-brand-green drop-shadow-md" size={24} />
              <span className="font-semibold drop-shadow-md">Certificado ANVISA</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};