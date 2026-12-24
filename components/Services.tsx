
import React, { useState, useEffect } from 'react';
import { Bug, Rat, Droplets, SprayCan, Briefcase, ChevronRight, ArrowUpRight } from 'lucide-react';
import { fetchServices, fetchCategories, isFirebaseConfigured } from '../services/firebase';
import { ServiceItem, CategoryRecord } from '../types';
import {
  getServiceSlug,
  getServiceRoutePath,
  mergeServicesWithDefaults,
  renderFormattedText,
  slugifyService
} from '../utils/serviceCatalog';

interface ServicesProps {
  refreshKey?: number;
  services?: ServiceItem[];
  categories?: CategoryRecord[];
  isLoading?: boolean;
  onSelectService?: (slug: string) => void;
  onQuickQuote?: (serviceTitle: string) => void;
}

const IconMap: Record<string, React.ReactNode> = {
  Bug: <Bug size={32} />,
  Rat: <Rat size={32} />,
  Droplets: <Droplets size={32} />,
  Briefcase: <Briefcase size={32} />,
  SprayCan: <SprayCan size={32} />
};

export const Services: React.FC<ServicesProps> = ({
  refreshKey,
  services: propServices,
  categories: propCategories,
  isLoading: propLoading,
  onSelectService,
  onQuickQuote
}) => {
  const [localServices, setLocalServices] = useState<ServiceItem[]>([]);
  const [localCategories, setLocalCategories] = useState<CategoryRecord[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [localLoading, setLocalLoading] = useState(!propServices);

  useEffect(() => {
    if (propServices) {
      setLocalLoading(false);
      return;
    }

    const loadData = async () => {
      setLocalLoading(true);
      if (isFirebaseConfigured()) {
        try {
          const [servicesData, categoriesData] = await Promise.all([
            fetchServices(),
            fetchCategories()
          ]);
          setLocalServices(mergeServicesWithDefaults(servicesData));
          setLocalCategories(categoriesData);
        } catch (error) {
          console.error("Erro ao carregar serviços:", error);
          setLocalServices(mergeServicesWithDefaults([]));
        }
      } else {
        setLocalServices(mergeServicesWithDefaults([]));
      }
      setLocalLoading(false);
    };
    loadData();
  }, [refreshKey, propServices]);

  const allServices = propServices ?? localServices;
  const categories = propCategories ?? localCategories;
  const isLoading = propLoading ?? localLoading;

  const filteredServices =
    activeCategory === 'all'
      ? allServices
      : allServices.filter(s => {
          if (s.categoryId === activeCategory) return true;
          const cat = categories.find(c => c.id === activeCategory);
          if (!cat) return false;
          return slugifyService(s.title).includes(slugifyService(cat.name).slice(0, 6));
        });

  const handleOpenSubpage = (e: React.MouseEvent, service: ServiceItem) => {
    e.preventDefault();
    const slug = getServiceSlug(service);
    if (onSelectService) {
      onSelectService(slug);
    } else {
      window.history.pushState({ serviceSlug: slug }, '', getServiceRoutePath(slug));
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  };

  const handleQuickQuote = (e: React.MouseEvent, serviceTitle: string) => {
    e.stopPropagation();
    if (onQuickQuote) {
      onQuickQuote(serviceTitle);
    }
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
            <h2 className="text-yellow-500 font-bold tracking-wider uppercase text-xs mb-3 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-yellow-500"></span>
              Especialidades Ambientais
            </h2>
            <h3 className="font-display text-3xl md:text-5xl font-extrabold text-yellow-500 tracking-tight leading-tight">
              Soluções Técnicas de <br/> Alta Performance
            </h3>
          </div>

          {/* Categorias / Tabs */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={() => setActiveCategory('all')}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all ${activeCategory === 'all' ? 'bg-brand-blue text-white shadow-lg hover:bg-red-600' : 'bg-gray-100 text-gray-600 hover:bg-red-600 hover:text-white'}`}
              >
                Todos ({allServices.length})
              </button>
              {categories.map(cat => (
                <button 
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all ${activeCategory === cat.id ? 'bg-brand-blue text-white shadow-lg hover:bg-red-600' : 'bg-gray-100 text-gray-600 hover:bg-red-600 hover:text-white'}`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-pulse">
            {[1, 2, 3].map(n => <div key={n} className="h-64 bg-slate-100 rounded-[2.5rem]"></div>)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.length > 0 ? (
              filteredServices.map((service) => {
                const slug = getServiceSlug(service);
                const routePath = getServiceRoutePath(slug);
                return (
                  <article
                    key={service.id}
                    id={slug}
                    onClick={(e) => handleOpenSubpage(e, service)}
                    className="group bg-white rounded-[2rem] p-9 hover:bg-brand-green transition-all duration-300 border-2 border-brand-green hover:border-brand-green hover:shadow-2xl relative overflow-hidden flex flex-col h-full animate-fade-in cursor-pointer"
                  >
                    <div className="absolute -top-4 -right-4 w-24 h-24 bg-brand-green/5 rounded-full group-hover:bg-white/5 transition-colors"></div>

                    <div className="flex items-start justify-between mb-7">
                      <div className="w-16 h-16 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green group-hover:bg-white/20 group-hover:text-white transition-all transform group-hover:scale-105 overflow-hidden">
                        {service.iconCustomUrl ? (
                          <img src={service.iconCustomUrl} className="w-full h-full object-cover" alt={service.title} referrerPolicy="no-referrer" />
                        ) : (
                          (service.iconName && IconMap[service.iconName]) || <Briefcase size={32} />
                        )}
                      </div>
                      <span className="text-slate-300 group-hover:text-white/80 transition-colors pt-1" aria-hidden="true">
                        <ArrowUpRight size={20} />
                      </span>
                    </div>

                    <h4 className="font-display text-2xl font-bold text-yellow-500 mb-3 group-hover:text-yellow-300 tracking-tight leading-snug">
                      <a
                        href={routePath}
                        onClick={(e) => handleOpenSubpage(e, service)}
                        className="focus:outline-none hover:underline"
                      >
                        {service.title}
                      </a>
                    </h4>
                    
                    <p className="text-gray-600 text-[15px] leading-relaxed group-hover:text-white/95 mb-8 flex-1">
                      {renderFormattedText(service.description)}
                    </p>

                    <div className="flex items-center justify-between gap-3 pt-5 border-t border-slate-100 group-hover:border-white/20 transition-colors">
                      <a
                        href={routePath}
                        onClick={(e) => handleOpenSubpage(e, service)}
                        className="flex items-center gap-2.5 px-3 py-1.5 -ml-3 rounded-xl text-brand-green font-bold text-xs uppercase tracking-wider group-hover:text-white hover:!bg-red-600 hover:!text-white transition-all"
                      >
                        Ver Página
                        <span className="w-7 h-7 rounded-full bg-brand-green/10 flex items-center justify-center group-hover:bg-white group-hover:text-brand-green transition-all">
                          <ChevronRight size={14} />
                        </span>
                      </a>

                      <button
                        type="button"
                        onClick={(e) => handleQuickQuote(e, service.title)}
                        className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-white/90 hover:!bg-red-600 hover:!text-white transition-colors"
                      >
                        Orçamento
                      </button>
                    </div>
                  </article>
                );
              })
            ) : (
              <div className="col-span-full py-20 text-center bg-slate-50 rounded-[3rem] border border-dashed border-gray-200">
                <p className="font-bold text-gray-500 text-sm">Nenhum serviço encontrado nesta categoria.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
