
import React, { useState, useEffect } from 'react';
import { Menu, X, Phone, Home, Shield, Info, MessageSquare, Briefcase } from 'lucide-react';

interface NavbarProps {
  businessInfo: {
    whatsapp: string;
    email: string;
    address: string;
    instagram: string;
    status?: string;
  };
}

export const Navbar: React.FC<NavbarProps> = ({ businessInfo }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Início', href: '#', icon: <Home size={16} /> },
    { name: 'Serviços', href: '#services', icon: <Shield size={16} /> },
    { name: 'Sobre', href: '#about', icon: <Info size={16} /> },
    { name: 'Contato', href: '#contact', icon: <MessageSquare size={16} /> },
  ];

  const isOnline = businessInfo.status === 'online';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'bg-brand-blue/95 backdrop-blur-sm shadow-lg py-3' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          {/* Logo & Status */}
          <div className="flex-shrink-0 flex items-center gap-4">
            <div className="flex flex-col">
              <span className="text-2xl font-extrabold tracking-tighter text-white leading-none">
                AMBIENTAL
              </span>
              <span className="text-[0.65rem] font-bold text-brand-green tracking-[0.2em] uppercase mt-0.5">
                Controle de Pragas
              </span>
            </div>

            {/* Status Badge */}
            <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-all duration-500 ${isOnline ? 'bg-brand-green/10 border-brand-green/30 text-brand-green' : 'bg-white/5 border-white/10 text-gray-400'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-brand-green animate-pulse' : 'bg-gray-500'}`}></div>
              <span className="text-[9px] font-black uppercase tracking-widest">{isOnline ? 'Atendimento Online' : 'Offline'}</span>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest"
              >
                <span className="text-brand-green">{link.icon}</span>
                {link.name}
              </a>
            ))}
            <a 
              href="#contact"
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-bold transition-all transform hover:scale-105 shadow-lg ${isOnline ? 'bg-brand-green hover:bg-brand-dark text-white' : 'bg-gray-700 text-gray-300 pointer-events-none grayscale'}`}
            >
              <Phone size={18} />
              <span>{businessInfo.whatsapp}</span>
            </a>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
             <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-300 hover:text-white p-2"
            >
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-brand-blue absolute w-full border-t border-gray-800 animate-fade-in shadow-2xl">
          <div className="px-4 pt-4 pb-8 space-y-2">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-4 px-4 py-4 rounded-2xl text-base font-bold text-gray-300 hover:text-white hover:bg-white/5 transition-all"
              >
                <div className="bg-brand-green/10 p-2 rounded-xl text-brand-green">
                  {link.icon}
                </div>
                <span className="uppercase tracking-widest text-sm">{link.name}</span>
              </a>
            ))}
            <div className="pt-4 px-2">
              <a 
                href="#contact"
                onClick={() => setIsMenuOpen(false)}
                className={`flex items-center justify-center gap-3 w-full py-4 rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl transition-all ${isOnline ? 'bg-brand-green text-white' : 'bg-gray-700 text-gray-400'}`}
              >
                <Phone size={18} />
                {isOnline ? `Ligar: ${businessInfo.whatsapp}` : 'Atendimento Fechado'}
              </a>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};
