
import React, { useState, useEffect } from 'react';
import { Testimonial } from '../types';
import { Star } from 'lucide-react';
import { fetchTestimonials, isFirebaseConfigured } from '../services/firebase';

interface TestimonialsProps {
  refreshKey?: number;
}

const defaultTestimonials: Testimonial[] = [
  {
    id: 1,
    name: "Ricardo Mendes",
    role: "Uberaba, MG",
    content: "A Ambiental resolveu um problema sério de cupins na minha casa. Atendimento muito técnico.",
    rating: 5
  }
];

export const Testimonials: React.FC<TestimonialsProps> = ({ refreshKey }) => {
  const [items, setItems] = useState<any[]>(defaultTestimonials);

  useEffect(() => {
    const loadData = async () => {
      if (isFirebaseConfigured()) {
        const data = await fetchTestimonials();
        if (data.length > 0) setItems(data);
      }
    };
    loadData();
  }, [refreshKey]);

  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
            <h2 className="text-brand-green font-black tracking-[0.3em] uppercase text-[10px] mb-4">Experiências Reais</h2>
            <h3 className="text-3xl md:text-4xl font-black text-brand-blue uppercase tracking-tighter">O que dizem nossos clientes</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {items.map((t) => (
            <div key={t.id} className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 hover:shadow-xl transition-all animate-fade-in">
              <div className="flex text-yellow-400 mb-6 gap-1">
                {[...Array(t.rating || 5)].map((_, i) => <Star key={i} fill="currentColor" size={14} />)}
              </div>
              <p className="text-gray-700 italic mb-8 leading-relaxed text-sm">"{t.content}"</p>
              <div className="flex items-center pt-6 border-t border-gray-50">
                <div className="w-10 h-10 bg-brand-green/10 rounded-xl flex items-center justify-center text-brand-green font-black text-base">
                  {t.name.charAt(0)}
                </div>
                <div className="ml-4">
                  <h4 className="font-black text-brand-blue text-xs uppercase tracking-widest">{t.name}</h4>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
