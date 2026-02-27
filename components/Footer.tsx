
import React from 'react';
import { Facebook, Instagram, Linkedin, MapPin, Phone } from 'lucide-react';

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
}

export const Footer: React.FC<FooterProps> = ({ businessInfo, logoUrl }) => {
  return (
    <footer className="bg-brand-blue text-white py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-4 mb-4">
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
            </div>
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
            <h4 className="font-bold mb-4 text-gray-200">Serviços</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#services" className="hover:text-brand-green transition-colors">Descupinização</a></li>
              <li><a href="#services" className="hover:text-brand-green transition-colors">Desratização</a></li>
              <li><a href="#services" className="hover:text-brand-green transition-colors">Desinsetização</a></li>
              <li><a href="#services" className="hover:text-brand-green transition-colors">Controle de Pombos</a></li>
              <li><a href="#services" className="hover:text-brand-green transition-colors">Limpeza de Caixa d'Água</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 text-gray-200">Legal</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-brand-green transition-colors">Política de Privacidade</a></li>
              <li><a href="#" className="hover:text-brand-green transition-colors">Termos de Uso</a></li>
              <li><a href="#" className="hover:text-brand-green transition-colors">Certificações ANVISA</a></li>
              <li><a href="#" className="hover:text-brand-green transition-colors">Trabalhe Conosco</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Ambiental Controle de Pragas. Todos os direitos reservados.</p>
          <p className="mt-2 md:mt-0">Desenvolvido com tecnologia React & AI.</p>
        </div>
      </div>
    </footer>
  );
};
