import React from 'react';
import { Testimonial } from '../types';
import { Star } from 'lucide-react';

const testimonials: Testimonial[] = [
  {
    id: 1,
    name: "Ricardo Mendes",
    role: "Gerente de Restaurante",
    content: "A Ambiental salvou nosso negócio. Tivemos um problema sério com roedores que outras empresas não resolveram. O atendimento foi técnico e rápido.",
    rating: 5
  },
  {
    id: 2,
    name: "Ana Paula Souza",
    role: "Dona de Casa",
    content: "Tenho crianças e pets, então tinha medo dos produtos. A equipe explicou tudo, usou gel seguro e resolveu as formigas sem cheiro nenhum.",
    rating: 5
  },
  {
    id: 3,
    name: "Carlos Eduardo",
    role: "Síndico Profissional",
    content: "Contratamos para a limpeza das caixas d'água do condomínio. Pontuais, uniformizados e com toda documentação em dia. Recomendo.",
    rating: 5
  }
];

export const Testimonials: React.FC = () => {
  return (
    <section className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12">
          <div className="md:w-1/2">
            <h2 className="text-3xl md:text-4xl font-bold text-brand-blue mb-4">O que dizem nossos clientes</h2>
            <p className="text-gray-600">A confiança é a nossa base. Veja as experiências de quem já contratou.</p>
          </div>
          <div className="hidden md:block">
            <div className="flex items-center gap-2">
              <span className="text-4xl font-bold text-brand-blue">4.9</span>
              <div className="flex text-yellow-400">
                {[...Array(5)].map((_, i) => <Star key={i} fill="currentColor" size={20} />)}
              </div>
              <span className="text-sm text-gray-500 ml-2">de 500+ avaliações</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t) => (
            <div key={t.id} className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex text-yellow-400 mb-4">
                {[...Array(t.rating)].map((_, i) => <Star key={i} fill="currentColor" size={16} />)}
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