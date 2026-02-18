
import React, { useState, useEffect } from 'react';
import { Testimonial } from '../types';
import { Star } from 'lucide-react';
import { fetchTestimonials, isFirebaseConfigured } from '../services/firebase';

const defaultTestimonials: Testimonial[] = [
  {
    id: 1,
    name: "Ricardo Mendes",
    role: "Uberaba, MG",
    content: "A Ambiental resolveu um problema sério de cupins na minha casa. Atendimento muito técnico.",
    rating: 5
  }
];

export const Testimonials: React.FC = () => {
  const [items, setItems] = useState<any[]>(defaultTestimonials);

  useEffect(() => {
    const loadData = async () => {
      if (isFirebaseConfigured()) {
        const data = await fetchTestimonials();
        if (data.length > 0) setItems(data);
      }
    };
    loadData();
  }, []);

  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-blue mb-4">O que dizem nossos clientes</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {items.map((t) => (
            <div key={t.id} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex text-yellow-400 mb-4">
                {[...Array(t.rating || 5)].map((_, i) => <Star key={i} fill="currentColor" size={16} />)}
              </div>
              <p className="text-gray-700 italic mb-6">"{t.content}"</p>
              <div className="flex items-center">
                <div className="w-10 h-10 bg-brand-green/20 rounded-full flex items-center justify-center text-brand-green font-bold text-lg">
                  {t.name.charAt(0)}
                </div>
                <div className="ml-3">
                  <h4 className="font-bold text-brand-blue text-sm">{t.name}</h4>
                  <span className="text-xs text-gray-500">{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
