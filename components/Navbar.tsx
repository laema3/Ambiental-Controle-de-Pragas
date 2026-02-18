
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
    { name: 'Início', href: '#', icon: <Home size={18} /> },
    { name: 'Serviços', href: '#services', icon: <Shield size={18} /> },
    { name: 'Sobre Nós', href: '#about', icon: <Info size={18} /> },
    { name: 'Contato', href: '#contact', icon: <MessageSquare size={18} /> },
  ];

  const isOnline = businessInfo.status === 'online';

  const handleNavClick = (href: string) => {
    setIsMenuOpen(false);
    if (href === '#') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${isScrolled ? 'bg-brand-blue/98 backdrop-blur-md shadow-2xl py-3 border-b border-white/5' : 'bg-transparent py-6'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center gap-4 cursor-pointer" onClick={() => handleNavClick('#')}>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tighter text-white leading-none">
                AMBIENTAL
              </span>
              <span className="text-[0.65rem] font-black text-brand-green tracking-[0.2em] uppercase mt-0.5">
                Controle de Pragas
              </span>
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-10">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.href);
                }}
                className="flex items-center gap-3 text-gray-300 hover:text-brand-green transition-all text-[11px] font-black uppercase tracking-[0.2em] group"
              >
                <span className="text-brand-green/50 group-hover:text-brand-green transition-colors">{link.icon}</span>
                {link.name}
              </a>
            ))}
            
            <a 
              href={`https://wa.me/55${businessInfo.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex items-center gap-3 px-6 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all transform hover:scale-105 shadow-xl ${isOnline ? 'bg-brand-green hover:bg-brand-dark text-white' : 'bg-gray-700 text-gray-400 pointer-events-none'}`}
            >
              <Phone size={16} className={isOnline ? 'animate-bounce' : ''} />
              {businessInfo.whatsapp}
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden text-white p-3 bg-white/5 rounded-2xl border border-white/10">
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 bg-brand-blue z-40 md:hidden transition-all duration-500 transform ${isMenuOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}`}>
        <div className="flex flex-col h-full p-8 pt-28 space-y-4">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => {
                e.preventDefault();
                handleNavClick(link.href);
              }}
              className="flex items-center gap-6 p-7 rounded-[2rem] bg-white/5 text-white font-black uppercase tracking-[0.2em] text-xs hover:bg-brand-green/20 transition-all border border-white/5 shadow-lg"
            >
              <div className="text-brand-green bg-brand-green/10 p-3 rounded-2xl">{link.icon}</div>
              {link.name}
            </a>
          ))}
          <div className="mt-auto">
             <a 
                href={`https://wa.me/55${businessInfo.whatsapp.replace(/\D/g, '')}`}
                className="flex items-center justify-center gap-4 w-full py-7 bg-brand-green text-white rounded-[2rem] font-black uppercase tracking-widest text-[10px] shadow-2xl"
              >
                <Phone size={20} /> Falar com Especialista
              </a>
          </div>
        </div>
      </div>
    </nav>
  );
};
