
import React from 'react';
import { Facebook, Instagram, Linkedin, MapPin, Phone } from 'lucide-react';
import { ServiceItem } from '../types';
import { getServiceSlug, getServiceRouteHash } from '../utils/serviceCatalog';

interface FooterProps {
  businessInfo: {
    whatsapp: string;
    fixedPhone?: string;
    email: string;
    address: string;
    instagram: string;
    facebook?: string;
    linkedin?: string;
    footerDescription?: string;
  };
  logoUrl?: string;
  services?: ServiceItem[];
  onSelectService?: (slug: string) => void;
  onNavigateHome?: (sectionId?: string) => void;
}

export const Footer: React.FC<FooterProps> = ({
  businessInfo,
  logoUrl,
  services = [],
  onSelectService,
  onNavigateHome
}) => {
  return (
    <footer className="bg-brand-blue text-white py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <button
              type="button"
              onClick={() => onNavigateHome?.()}
              className="flex items-center gap-4 mb-4 text-left"
            >
              {logoUrl ? (
                <img src={logoUrl} alt="Ambiental Logo" className="h-12 object-contain w-fit" />
              ) : (
                <div className="flex flex-col">
                  <span className="text-xl font-black tracking-tighter text-white leading-none uppercase">
                    AMBIENTAL
                  </span>
                  <span className="text-[0.6rem] font-black text-white tracking-[0.2em] uppercase mt-0.5 opacity-80">
                    CONTROLE DE PRAGAS
                  </span>
                </div>
              )}
            </button>
            <p className="text-gray-400 text-sm max-w-sm mb-6">
              {businessInfo.footerDescription || "Soluções modernas em controle de pragas urbanas. Tecnologia, segurança e sustentabilidade para proteger o que é importante para você."}
            </p>
            
            <div className="bg-white/5 p-6 rounded-2xl border border-white/10 max-w-sm mb-6">
                <div className="flex items-start gap-3 mb-4">
                    <MapPin className="text-brand-green shrink-0 mt-1" size={20} />
                    <div>
                        <h5 className="text-xs font-black uppercase tracking-widest text-brand-green mb-1">Endereço</h5>
                        <p className="text-sm font-medium text-white">{businessInfo.address || "Endereço não cadastrado"}</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <Phone className="text-brand-green shrink-0 mt-1" size={20} />
                    <div>
                        <h5 className="text-xs font-black uppercase tracking-widest text-brand-green mb-1">Telefone</h5>
                        <p className="text-sm font-medium text-white">{businessInfo.fixedPhone || businessInfo.whatsapp || "Telefone não cadastrado"}</p>
                    </div>
                </div>
            </div>

            <div className="flex space-x-4">
              {businessInfo.instagram && (
                <a 
                  href={businessInfo.instagram.startsWith('http') ? businessInfo.instagram : `https://instagram.com/${businessInfo.instagram.replace('@', '')}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-gray-400 hover:text-brand-green transition-colors"
                  title="Instagram"
                >
                  <Instagram size={20} />
                </a>
              )}
              {businessInfo.facebook && (
                <a 
                  href={businessInfo.facebook} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-gray-400 hover:text-brand-green transition-colors"
                  title="Facebook"
                >
                  <Facebook size={20} />
                </a>
              )}
              {businessInfo.linkedin && (
                <a 
                  href={businessInfo.linkedin} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-gray-400 hover:text-brand-green transition-colors"
                  title="LinkedIn"
                >
                  <Linkedin size={20} />
                </a>
              )}
            </div>
          </div>
          
          <div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-white mb-6">Serviços</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              {services.length > 0 ? (
                services.map(service => {
                  const slug = getServiceSlug(service);
                  return (
                    <li key={service.id}>
                      <a
                        href={getServiceRouteHash(slug)}
                        onClick={(e) => {
                          e.preventDefault();
                          if (onSelectService) {
                            onSelectService(slug);
                          } else {
                            window.location.hash = getServiceRouteHash(slug);
                          }
                        }}
                        className="hover:text-brand-green transition-colors"
                      >
                        {service.title}
                      </a>
                    </li>
                  );
                })
              ) : (
                ['Dedetização', 'Descupinização', 'Desratização', 'Desinsetização', 'Limpeza de Caixa d\'Água', 'Sanitização', 'Desentupimento', 'Dengue'].map(s => (
                  <li key={s}><a href="#services" className="hover:text-brand-green transition-colors">{s}</a></li>
                ))
              )}
            </ul>
          </div>

          <div>
            <h4 className="text-[10px] font-black uppercase tracking-widest text-white mb-6">Institucional</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li>
                <button type="button" onClick={() => onNavigateHome?.('about')} className="hover:text-brand-green transition-colors">
                  Sobre a Ambiental
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateHome?.('regions')} className="hover:text-brand-green transition-colors">
                  Regiões Atendidas
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateHome?.('services')} className="hover:text-brand-green transition-colors">
                  Todas as Especialidades
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigateHome?.('contact')} className="hover:text-brand-green transition-colors">
                  Solicitar Orçamento
                </button>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Ambiental Controle de Pragas. Todos os direitos reservados.</p>
          <p className="mt-2 md:mt-0">Uberaba e Triângulo Mineiro · Licenciada pela Vigilância Sanitária</p>
        </div>
      </div>
    </footer>
  );
};
