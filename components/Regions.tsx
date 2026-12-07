import React from 'react';
import { MapPin } from 'lucide-react';
import { motion } from 'motion/react';

interface RegionsProps {
  title?: string;
  description?: string;
  imageUrl?: string;
  citiesList?: string;
}

export const Regions: React.FC<RegionsProps> = ({ title, description, imageUrl, citiesList }) => {
  const [imgSrc, setImgSrc] = React.useState(imageUrl || "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=2066&auto=format&fit=crop");

  React.useEffect(() => {
    setImgSrc(imageUrl || "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=2066&auto=format&fit=crop");
  }, [imageUrl]);

  const cities = citiesList 
    ? citiesList.split(',').map(c => c.trim()).filter(c => c !== '')
    : ["Uberaba", "Uberlândia", "Araxá", "Sacramento", "Delta", "Conquista", "Igarapava"];

  return (
    <section id="regions" className="py-20 bg-slate-50 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl -mr-32 -mt-32 pointer-events-none"></div>
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="order-2"
          >
            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl border border-gray-100 group h-[500px]">
              <img 
                src={imgSrc}
                alt="Regiões Atendidas" 
                className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
                onError={() => setImgSrc("https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=2066&auto=format&fit=crop")}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-8 left-8 text-white">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-brand-green p-2 rounded-lg">
                    <MapPin size={16} className="text-white" />
                  </div>
                  <p className="font-black uppercase tracking-widest text-xs text-brand-green">Cobertura Total</p>
                </div>
                <p className="font-bold text-lg">Atendimento rápido em toda a região.</p>
              </div>
            </div>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="order-1"
          >
            <h2 className="text-yellow-500 font-bold tracking-wider uppercase text-xs mb-3">Onde Atuamos</h2>
            <h3 className="font-display text-3xl md:text-5xl font-extrabold text-yellow-500 tracking-tight mb-7 leading-tight">
              {title || "Regiões Atendidas"}
            </h3>
            <div className="space-y-5 text-gray-600 leading-relaxed text-base md:text-lg">
              {description ? (
                description.split('\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))
              ) : (
                <>
                  <p>
                    A Ambiental Controle de Pragas possui uma logística eficiente para atender diversas cidades da região, garantindo pontualidade e eficácia em cada chamado.
                  </p>
                  <p>
                    Nossa equipe está preparada para levar soluções de alta performance para residências, comércios e indústrias em toda a nossa área de cobertura.
                  </p>
                </>
              )}
            </div>
            
            <div className="mt-10 p-8 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
               <div className="flex items-center gap-4 mb-5">
                 <div className="w-10 h-10 bg-brand-green/10 rounded-xl flex items-center justify-center text-brand-green">
                   <MapPin size={20} />
                 </div>
                 <h4 className="font-display font-bold text-yellow-600 uppercase tracking-wider text-xs">Cidades Atendidas</h4>
               </div>
               <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-700 font-medium">
                 {cities.map((city, idx) => (
                   <React.Fragment key={idx}>
                     <span>{city}</span>
                     {idx < cities.length - 1 && (
                       <span aria-hidden="true" className="text-slate-300">·</span>
                     )}
                   </React.Fragment>
                 ))}
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
