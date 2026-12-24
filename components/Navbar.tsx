import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Menu,
  X,
  Phone,
  Home,
  Shield,
  Info,
  MessageSquare,
  Briefcase,
  ChevronDown,
  ArrowRight
} from 'lucide-react';
import { ServiceItem } from '../types';
import { getServiceSlug, getServiceRoutePath, sortServicesAlphabetically, getServiceThumbnail } from '../utils/serviceCatalog';

interface NavbarProps {
  businessInfo: {
    whatsapp: string;
    email: string;
    address: string;
    instagram: string;
    status?: string;
  };
  logoUrl?: string;
  services?: ServiceItem[];
  activeServiceSlug?: string | null;
  onNavigateHome?: (sectionId?: string) => void;
  onSelectService?: (slug: string) => void;
  onOpenClientPortal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  businessInfo,
  logoUrl,
  services = [],
  activeServiceSlug = null,
  onNavigateHome,
  onSelectService,
  onOpenClientPortal
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isServicesDropdownOpen, setIsServicesDropdownOpen] = useState(false);
  const [isMobileServicesOpen, setIsMobileServicesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const sortedServices = useMemo(() => sortServicesAlphabetically(services), [services]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsServicesDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsServicesDropdownOpen(false);
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navLinks = [
    { name: 'Início', href: '#', sectionId: undefined, icon: <Home size={16} /> },
    { name: 'Serviços', href: '#services', sectionId: 'services', icon: <Shield size={16} />, hasDropdown: true },
    { name: 'Sobre Nós', href: '#about', sectionId: 'about', icon: <Info size={16} /> },
    { name: 'Regiões', href: '#regions', sectionId: 'regions', icon: <Briefcase size={16} /> },
    { name: 'Contato', href: '#contact', sectionId: 'contact', icon: <MessageSquare size={16} /> },
  ];

  const isOnline = businessInfo.status === 'online';

  const handleNavClick = (sectionId?: string) => {
    setIsMenuOpen(false);
    setIsServicesDropdownOpen(false);

    if (onNavigateHome) {
      onNavigateHome(sectionId);
      return;
    }

    if (!sectionId) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        const offset = 80;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = el.getBoundingClientRect().top;
        const offsetPosition = elementRect - bodyRect - offset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
      }
    }
  };

  const handleSelectSubpage = (slug: string) => {
    setIsMenuOpen(false);
    setIsServicesDropdownOpen(false);
    if (onSelectService) {
      onSelectService(slug);
    } else {
      window.history.pushState({ serviceSlug: slug }, '', getServiceRoutePath(slug));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleWhatsAppClick = () => {
    if (typeof window !== 'undefined' && window.gtag) {
      window.gtag('event', 'conversion', {
        'send_to': 'AW-16724515243/mlpgCNuHqN0ZEKuz76Y-'
      });
    }
  };

  return (
    <nav 
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 border-b border-white/10 bg-brand-blue shadow-2xl ${
        isScrolled ? 'py-3' : 'py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          
          {/* Logo */}
          <button
            type="button"
            className="flex-shrink-0 flex items-center gap-4 cursor-pointer text-left"
            onClick={() => handleNavClick(undefined)}
          >
            {logoUrl && (
              <img src={logoUrl} alt="Ambiental Logo" className="h-12 object-contain" />
            )}
            <div className="flex flex-col">
              <span className="text-xl md:text-2xl font-black tracking-tighter text-white leading-none uppercase">
                AMBIENTAL
              </span>
              <span className="text-[0.6rem] md:text-[0.65rem] font-black text-white tracking-[0.2em] uppercase mt-0.5 opacity-80">
                CONTROLE DE PRAGAS
              </span>
            </div>
          </button>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center space-x-6 xl:space-x-7">
            {navLinks.map((link) => {
              if (link.hasDropdown && services.length > 0) {
                const isServicesActive = Boolean(activeServiceSlug);
                return (
                  <div
                    key={link.name}
                    ref={dropdownRef}
                    className="relative"
                    onMouseEnter={() => setIsServicesDropdownOpen(true)}
                    onMouseLeave={() => setIsServicesDropdownOpen(false)}
                  >
                    <button
                      type="button"
                      onClick={() => setIsServicesDropdownOpen(prev => !prev)}
                      aria-expanded={isServicesDropdownOpen}
                      className={`flex items-center gap-1.5 transition-all text-xs font-bold uppercase tracking-wider group py-2 ${
                        isServicesActive ? 'text-brand-green hover:text-red-400' : 'text-gray-200 hover:text-red-400'
                      }`}
                    >
                      <span className="text-brand-green/70 group-hover:text-red-400 transition-colors">
                        {link.icon}
                      </span>
                      {link.name}
                      <ChevronDown
                        size={14}
                        className={`transition-transform duration-200 ${isServicesDropdownOpen ? 'rotate-180 text-red-400' : ''}`}
                      />
                    </button>

                    {isServicesDropdownOpen && (
                      <div className="absolute left-0 top-full pt-2 w-[22rem] z-50">
                        <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
                          <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                              Especialidades ({sortedServices.length})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleNavClick('services')}
                              className="text-[11px] font-bold uppercase tracking-wider text-brand-green hover:text-red-600 transition-colors"
                            >
                              Ver Todos
                            </button>
                          </div>
                          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
                            {sortedServices.map((srv) => {
                              const slug = getServiceSlug(srv);
                              const isCurrent = activeServiceSlug === slug;
                              const thumb = getServiceThumbnail(srv);
                              return (
                                <a
                                  key={srv.id}
                                  href={getServiceRoutePath(slug)}
                                  onClick={(e) => {
                                    e.preventDefault();
                                    handleSelectSubpage(slug);
                                  }}
                                  className={`flex items-center justify-between gap-3 px-4 py-2.5 text-sm font-semibold transition-colors ${
                                    isCurrent
                                      ? 'bg-brand-green/10 text-brand-green hover:bg-red-50 hover:text-red-600'
                                      : 'text-slate-700 hover:bg-red-50 hover:text-red-600'
                                  }`}
                                >
                                  <span className="flex items-center gap-3 min-w-0">
                                    <span className="w-9 h-9 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                                      <img
                                        src={thumb}
                                        alt={srv.title}
                                        referrerPolicy="no-referrer"
                                        className="w-full h-full object-cover"
                                      />
                                    </span>
                                    <span className="truncate">{srv.title}</span>
                                  </span>
                                  <ArrowRight size={14} className="shrink-0 opacity-60" />
                                </a>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavClick(link.sectionId);
                  }}
                  className="flex items-center gap-2 text-gray-200 hover:text-red-400 transition-all text-xs font-bold uppercase tracking-wider group"
                >
                  <span className="text-brand-green/60 group-hover:text-red-400 transition-colors">{link.icon}</span>
                  {link.name}
                </a>
              );
            })}
            
            <button
              onClick={onOpenClientPortal}
              className="flex items-center gap-2 px-5 py-3 bg-white/10 hover:bg-red-600 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all border border-white/15 hover:border-red-600 shadow-lg"
            >
              <Shield size={15} className="text-brand-green group-hover:text-white" /> Portal do Cliente
            </button>

            <a 
              href={`https://wa.me/55${businessInfo.whatsapp.replace(/\D/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleWhatsAppClick}
              className={`flex items-center gap-2.5 px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all transform hover:scale-105 shadow-xl ${isOnline ? 'bg-brand-green hover:bg-red-600 text-white' : 'bg-gray-700 text-gray-400 pointer-events-none'}`}
            >
              <Phone size={15} />
              {businessInfo.whatsapp}
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="lg:hidden text-white p-3 bg-white/5 hover:bg-red-600 rounded-xl border border-white/10 transition-colors"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 bg-brand-blue z-40 lg:hidden transition-all duration-500 transform overflow-y-auto ${isMenuOpen ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 pointer-events-none'}`}>
        <div className="flex flex-col min-h-full p-6 pt-28 pb-10 space-y-3">
          {navLinks.map((link) => {
            if (link.hasDropdown && services.length > 0) {
              return (
                <div key={link.name} className="rounded-[2rem] bg-white/5 border border-white/5 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setIsMobileServicesOpen(prev => !prev)}
                    className="w-full flex items-center justify-between p-5 text-white font-black uppercase tracking-[0.2em] text-xs"
                  >
                    <span className="flex items-center gap-5">
                      <span className="text-brand-green bg-brand-green/10 p-3 rounded-2xl">{link.icon}</span>
                      Serviços ({sortedServices.length})
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-brand-green transition-transform ${isMobileServicesOpen ? 'rotate-180' : ''}`}
                    />
                  </button>

                  {isMobileServicesOpen && (
                    <div className="px-5 pb-5 space-y-2 border-t border-white/10 pt-3">
                      <button
                        type="button"
                        onClick={() => handleNavClick('services')}
                        className="w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-brand-green bg-brand-green/10 hover:bg-red-600 hover:text-white transition-colors"
                      >
                        Ver Todos os Serviços
                      </button>
                      {sortedServices.map((srv) => {
                        const slug = getServiceSlug(srv);
                        const thumb = getServiceThumbnail(srv);
                        return (
                          <a
                            key={srv.id}
                            href={getServiceRoutePath(slug)}
                            onClick={(e) => {
                              e.preventDefault();
                              handleSelectSubpage(slug);
                            }}
                            className={`flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                              activeServiceSlug === slug
                                ? 'bg-brand-green text-white hover:bg-red-600'
                                : 'text-slate-200 hover:bg-red-600 hover:text-white'
                            }`}
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <span className="w-8 h-8 rounded-lg overflow-hidden border border-white/20 bg-white shrink-0">
                                <img
                                  src={thumb}
                                  alt={srv.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </span>
                              <span className="truncate">{srv.title}</span>
                            </span>
                            <ArrowRight size={14} className="shrink-0" />
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(link.sectionId);
                }}
                className="flex items-center gap-5 p-5 rounded-2xl bg-white/5 text-white font-bold uppercase tracking-wider text-xs hover:bg-red-600 transition-all border border-white/5 shadow-lg"
              >
                <div className="text-brand-green bg-brand-green/10 p-3 rounded-xl">{link.icon}</div>
                {link.name}
              </a>
            );
          })}

          <button
            onClick={() => {
              setIsMenuOpen(false);
              onOpenClientPortal();
            }}
            className="flex items-center gap-5 p-5 rounded-2xl bg-brand-green/20 text-white font-bold uppercase tracking-wider text-xs hover:bg-red-600 transition-all border border-brand-green/30 hover:border-red-600 shadow-lg text-left"
          >
            <div className="text-brand-green bg-brand-green/20 p-3 rounded-xl"><Shield size={18} /></div>
            Portal do Cliente / App
          </button>

          <div className="pt-4 mt-auto">
             <a 
                href={`https://wa.me/55${businessInfo.whatsapp.replace(/\D/g, '')}`}
                onClick={handleWhatsAppClick}
                className="flex items-center justify-center gap-4 w-full py-5 bg-brand-green hover:bg-red-600 text-white rounded-2xl font-bold uppercase tracking-wider text-xs shadow-2xl transition-colors"
              >
                <Phone size={18} /> Falar com Especialista
              </a>
          </div>
        </div>
      </div>
    </nav>
  );
};
