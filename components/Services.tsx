
import React, { useState, useEffect } from 'react';
import { ServiceItem } from '../types';
import { Bug, Rat, Bird, Droplets, SprayCan, ShieldAlert, Briefcase } from 'lucide-react';
import { fetchServices, isFirebaseConfigured } from '../services/firebase';

const defaultServices: ServiceItem[] = [
  {
    id: 'cupins',
    title: 'Descupinização',
    description: 'Tratamento especializado contra cupins de solo e madeira seca, protegendo o patrimônio.',
    icon: <Bug size={40} />
  },
  {
    id: 'ratos',
    title: 'Desratização',
    description: 'Controle estratégico de roedores com mapeamento de tocas e iscas de alta segurança.',
    icon: <Rat size={40} />
  },
  {
    id: 'baratas',
    title: 'Desinsetização',
    description: 'Combate a baratas, formigas e aranhas com gel inodoro e micro-pulverização.',
    icon: <SprayCan size={40} />
  }
];

const IconMap: any = {
  Bug: <Bug size={40} />,
  Rat: <Rat size={40} />,
  Droplets: <Droplets size={40} />,
  Briefcase: <Briefcase size={40} />,
  SprayCan: <SprayCan size={40} />
};

export const Services: React.FC = () => {
  const [items, setItems] = useState<any[]>(defaultServices);

  useEffect(() => {
    const loadData = async () => {
      if (isFirebaseConfigured()) {
        const data = await fetchServices();
        if (data.length > 0) {
          const formatted = data.map(s => ({
            ...s,
            icon: IconMap[s.iconName] || <Briefcase size={40} />
          }));
          setItems(formatted);
        }
      }
    };
    loadData();
  }, []);

  return (
    <section id="services" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-brand-green font-bold tracking-wide uppercase text-sm mb-2">Nossas Especialidades</h2>
          <h3 className="text-3xl md:text-4xl font-bold text-brand-blue">Soluções Completas em Controle de Pragas</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((service) => (
            <div 
              key={service.id} 
              className="group bg-slate-50 rounded-2xl p-8 hover:bg-brand-blue transition-all duration-300 hover:-translate-y-2 border border-slate-100 hover:border-brand-blue hover:shadow-xl"
            >
              <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center text-brand-green shadow-sm mb-6 group-hover:bg-white/10">
                {service.icon}
              </div>
              <h4 className="text-xl font-bold text-brand-blue mb-3 group-hover:text-white">
                {service.title}
              </h4>
              <p className="text-gray-600 leading-relaxed group-hover:text-gray-300">
                {service.description}
              </p>
              <div className="mt-6 flex items-center text-brand-green font-medium group-hover:text-brand-green/90 cursor-pointer">
                Solicitar Orçamento <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
