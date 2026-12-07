
import React, { useState, useEffect } from 'react';
import { Testimonial } from '../types';
import { Star, Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchTestimonials, isFirebaseConfigured } from '../services/firebase';
import { motion, AnimatePresence } from 'motion/react';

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
  },
  {
    id: 2,
    name: "Ana Paula Souza",
    role: "Uberaba, MG",
    content: "Excelente serviço! A equipe foi muito pontual e resolveu o problema com as formigas de forma definitiva. Recomendo muito!",
    rating: 5
  },
  {
    id: 3,
    name: "Carlos Eduardo",
    role: "Uberaba, MG",
    content: "Contratei para dedetização preventiva no meu comércio e fiquei muito satisfeito. Profissionais qualificados e preço justo.",
    rating: 5
  },
  {
    id: 4,
    name: "Mariana Lima",
    role: "Uberaba, MG",
    content: "Tive um problema com escorpiões e a Ambiental foi rápida no atendimento. Me senti muito mais segura após o serviço.",
    rating: 5
  },
  {
    id: 5,
    name: "Roberto Almeida",
    role: "Uberaba, MG",
    content: "Empresa séria e comprometida. O pós-venda também é ótimo, ligaram para saber se estava tudo certo. Parabéns!",
    rating: 5
  },
  {
    id: 6,
    name: "Fernanda Costa",
    role: "Uberaba, MG",
    content: "Já havia tentado outras empresas sem sucesso. A Ambiental identificou o foco da infestação e resolveu de vez.",
    rating: 5
  },
  {
    id: 7,
    name: "Marcos Santos",
    role: "Uberaba, MG",
    content: "Atendimento de primeira! Resolveram o problema de baratas no meu condomínio com muita rapidez. Vale cada centavo.",
    rating: 5
  },
  {
    id: 8,
    name: "Juliana Pereira",
    role: "Uberaba, MG",
    content: "A equipe é muito cordial e entende do que faz. Recomendo o plano de manutenção anual deles.",
    rating: 5
  },
  {
    id: 9,
    name: "Pedro Oliveira",
    role: "Uberaba, MG",
    content: "Serviço limpo e organizado. Não deixaram cheiro nem sujeira após a aplicação. Nota 10!",
    rating: 5
  }
];

export const Testimonials: React.FC<TestimonialsProps> = ({ refreshKey }) => {
  const [items, setItems] = useState<Testimonial[]>(defaultTestimonials);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      if (isFirebaseConfigured()) {
        const data = await fetchTestimonials();
        if (data.length > 0) setItems(data);
      }
    };
    loadData();
  }, [refreshKey]);

  const totalGroups = Math.ceil(items.length / 3);

  const nextGroup = () => {
    setActiveIndex((prev) => (prev + 1) % totalGroups);
  };

  const prevGroup = () => {
    setActiveIndex((prev) => (prev - 1 + totalGroups) % totalGroups);
  };

  useEffect(() => {
    if (totalGroups <= 1) return;
    
    const interval = setInterval(() => {
      nextGroup();
    }, 5000);

    return () => clearInterval(interval);
  }, [totalGroups, activeIndex]);

  const currentItems = items.slice(activeIndex * 3, activeIndex * 3 + 3);

  return (
    <section className="py-24 bg-[#013521] relative overflow-hidden">
      {/* Background radial gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.08),transparent_70%)] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-20">
            <h3 className="font-display text-3xl md:text-5xl font-extrabold text-yellow-400 tracking-tight mb-4">
              O que dizem nossos clientes
            </h3>
            <div className="w-20 h-1 bg-yellow-400 mx-auto rounded-full" />
        </div>

        <div className="relative">
          <div className="overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div 
                key={activeIndex}
                initial={{ opacity: 0, scale: 0.98, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 1.02, y: -10 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="grid grid-cols-1 md:grid-cols-3 gap-12"
              >
                {currentItems.map((t) => (
                  <div key={t.id} className="flex flex-col items-center text-center space-y-8 animate-fade-in group">
                    <div className="w-16 h-16 bg-[#0a462c] rounded-full flex items-center justify-center text-yellow-400 shadow-xl group-hover:scale-110 transition-transform duration-500">
                      <Quote size={28} fill="currentColor" className="opacity-90" />
                    </div>
                    
                    <p className="text-white/90 italic font-medium leading-relaxed text-sm md:text-base px-2">
                      "{t.content}"
                    </p>

                    <div className="space-y-6 flex flex-col items-center">
                      <div className="flex text-yellow-400 gap-1.5">
                        {[...Array(t.rating || 5)].map((_, i) => <Star key={i} fill="currentColor" size={16} />)}
                      </div>

                      <div className="space-y-1">
                        <h4 className="font-bold text-yellow-400 text-xs md:text-sm uppercase tracking-[0.2em]">{t.name}</h4>
                        <span className="text-[9px] md:text-[10px] text-emerald-400 font-bold uppercase tracking-[0.3em]">{t.role}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dots Navigation */}
          <div className="flex justify-center mt-20 gap-3">
            {[...Array(totalGroups)].map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`transition-all duration-300 ${
                  activeIndex === i 
                    ? 'w-10 bg-yellow-400 hover:bg-red-500 shadow-[0_0_15px_rgba(250,204,21,0.4)]' 
                    : 'w-2 bg-white/25 hover:bg-red-500'
                } h-2 rounded-full`}
                aria-label={`Ir para grupo de depoimentos ${i + 1}`}
              />
            ))}
          </div>

          {/* Arrows */}
          <button 
            onClick={prevGroup}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 hidden 2xl:flex w-14 h-14 items-center justify-center text-white/40 hover:text-white hover:bg-red-600 rounded-full transition-all"
            aria-label="Grupo anterior"
          >
            <ChevronLeft size={40} strokeWidth={1.5} />
          </button>
          <button 
            onClick={nextGroup}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 hidden 2xl:flex w-14 h-14 items-center justify-center text-white/40 hover:text-white hover:bg-red-600 rounded-full transition-all"
            aria-label="Próximo grupo"
          >
            <ChevronRight size={40} strokeWidth={1.5} />
          </button>
        </div>
      </div>
    </section>
  );
};

