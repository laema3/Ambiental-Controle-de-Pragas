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
            <h2 className="text-brand-green font-black tracking-[0.3em] uppercase text-[10px] mb-4">Onde Atuamos</h2>
            <h3 className="text-3xl md:text-5xl font-black text-brand-blue uppercase tracking-tighter mb-8 leading-none">
              {title || "Regiões Atendidas"}
            </h3>
            <div className="space-y-6 text-gray-600 leading-relaxed text-lg">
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
            
            <div className="mt-10 p-8 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
               <div className="flex items-center gap-4 mb-6">
                 <div className="w-10 h-10 bg-brand-green/10 rounded-xl flex items-center justify-center text-brand-green">
                   <MapPin size={20} />
                 </div>
                 <h4 className="font-black text-brand-blue uppercase tracking-widest text-xs">Cidades Atendidas</h4>
               </div>
               <div className="flex flex-wrap gap-2">
                 {cities.map((city, idx) => (
                   <motion.span 
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    className="px-4 py-2 bg-slate-50 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-slate-100 hover:border-brand-green hover:text-brand-green transition-colors cursor-default"
                   >
                     {city}
                   </motion.span>
                 ))}
               </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
