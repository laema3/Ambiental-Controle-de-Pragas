
import React, { useState, useEffect } from 'react';
import { Bug, Rat, Droplets, SprayCan, Briefcase, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { fetchServices, fetchCategories, isFirebaseConfigured } from '../services/firebase';

interface ServicesProps {
  refreshKey?: number;
}

const IconMap: any = {
  Bug: <Bug size={32} />,
  Rat: <Rat size={32} />,
  Droplets: <Droplets size={32} />,
  Briefcase: <Briefcase size={32} />,
  SprayCan: <SprayCan size={32} />
};

export const Services: React.FC<ServicesProps> = ({ refreshKey }) => {
  const [allServices, setAllServices] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      if (isFirebaseConfigured()) {
        try {
          const [servicesData, categoriesData] = await Promise.all([
            fetchServices(),
            fetchCategories()
          ]);
          setAllServices(servicesData);
          setCategories(categoriesData);
        } catch (error) {
          console.error("Erro ao carregar serviços:", error);
        }
      }
      setIsLoading(false);
    };
    loadData();
  }, [refreshKey]);

  const filteredServices = activeCategory === 'all' 
    ? allServices 
    : allServices.filter(s => s.categoryId === activeCategory);

  const handleServiceClick = () => {
    const contactSection = document.getElementById('contact');
    if (contactSection) contactSection.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="services" className="py-20 bg-white relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 right-0 w-1/3 h-full bg-slate-50 skew-x-[-12deg] translate-x-1/2 -z-10"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <h2 className="text-brand-green font-black tracking-[0.3em] uppercase text-[10px] mb-4 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-brand-green"></span>
              Especialidades Ambientais
            </h2>
            <h3 className="text-4xl md:text-5xl font-black text-brand-blue uppercase tracking-tighter leading-tight">
              Soluções Técnicas de <br/> Alta Performance
            </h3>
          </div>

          {/* Categorias / Tabs */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setActiveCategory('all')}
                className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === 'all' ? 'bg-brand-blue text-white shadow-lg' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
              >
                Todos
              </button>
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat.id ? 'bg-brand-blue text-white shadow-lg' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse">
            {[1,2,3].map(n => <div key={n} className="h-64 bg-slate-100 rounded-[2.5rem]"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.length > 0 ? (
              filteredServices.map((service) => (
                <div 
                  key={service.id} 
                  id={service.title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-').replace(/[^\w-]/g, '')}
                  className="group bg-white rounded-[2.5rem] p-10 hover:bg-brand-green transition-all duration-500 border-2 border-brand-green/60 hover:border-brand-green hover:shadow-2xl relative overflow-hidden flex flex-col h-full animate-fade-in"
                >
                  {/* Decorative number or subtle label */}
                  <div className="absolute -top-4 -right-4 w-24 h-24 bg-brand-green/5 rounded-full group-hover:bg-white/5 transition-colors"></div>

                  <div className="w-16 h-16 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green mb-8 group-hover:bg-white/20 group-hover:text-white transition-all transform group-hover:scale-110 group-hover:rotate-3 overflow-hidden">
                    {service.iconCustomUrl ? (
                      <img src={service.iconCustomUrl} className="w-full h-full object-cover" alt={service.title} />
                    ) : (
                      IconMap[service.iconName] || <Briefcase size={32} />
                    )}
                  </div>

                  <h4 className="text-2xl font-black text-brand-blue mb-4 group-hover:text-white uppercase tracking-tighter leading-none">
                    {service.title}
                  </h4>
                  
                  <p className="text-gray-500 text-sm leading-relaxed group-hover:text-white mb-8 flex-1">
                    {service.description}
                  </p>

                  <button 
                    onClick={handleServiceClick}
                    className="flex items-center gap-3 text-brand-green font-black text-[10px] uppercase tracking-[0.2em] group-hover:text-white transition-all w-fit"
                  >
                    Solicitar Orçamento 
                    <div className="w-8 h-8 rounded-full bg-brand-green/10 flex items-center justify-center group-hover:bg-white group-hover:text-brand-green group-hover:translate-x-2 transition-all">
                      <ChevronRight size={14} />
                    </div>
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-full py-20 text-center bg-slate-50 rounded-[3rem] border border-dashed border-gray-200">
                <p className="font-black text-gray-400 uppercase tracking-widest text-xs">Nenhum serviço encontrado nesta categoria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
