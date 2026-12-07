import React from 'react';

interface AboutProps {
  title?: string;
  description?: string;
  imageUrl?: string;
}

export const About: React.FC<AboutProps> = ({ title, description, imageUrl }) => {
  const [imgSrc, setImgSrc] = React.useState(imageUrl || "https://picsum.photos/800/600?grayscale");

  React.useEffect(() => {
    setImgSrc(imageUrl || "https://picsum.photos/800/600?grayscale");
  }, [imageUrl]);

  return (
    <section id="about" className="py-20 bg-white relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl -ml-32 -mt-32 pointer-events-none"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-brand-blue/5 rounded-full blur-3xl -mr-48 -mb-48 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
          <div className="order-2 md:order-1">
            <div className="relative rounded-[3rem] overflow-hidden shadow-2xl border border-gray-100 group h-[500px]">
              <img 
                src={imgSrc}
                alt="Equipe Ambiental" 
                className="w-full h-full object-cover transform transition-transform duration-700 group-hover:scale-105"
                referrerPolicy="no-referrer"
                onError={() => setImgSrc("https://picsum.photos/800/600?grayscale")}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
              <div className="absolute bottom-8 left-8 text-white">
                <p className="font-black uppercase tracking-widest text-xs mb-2 text-brand-green">Nossa Missão</p>
                <p className="font-bold text-lg">Proteger seu ambiente com responsabilidade e tecnologia.</p>
              </div>
            </div>
          </div>
          
          <div className="order-1 md:order-2">
            <h2 className="text-yellow-500 font-bold tracking-wider uppercase text-xs mb-3">Quem Somos</h2>
            <h3 className="font-display text-3xl md:text-5xl font-extrabold text-yellow-500 tracking-tight mb-7 leading-tight">
              {title || "Excelência em Controle de Pragas"}
            </h3>
            <div className="space-y-5 text-gray-700 leading-relaxed text-base md:text-lg">
              {description ? (
                description.split('\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))
              ) : (
                <>
                  <p>
                    Com anos de experiência no mercado, a Ambiental se destaca pelo uso de tecnologias avançadas e métodos seguros para o controle de pragas urbanas. Nossa equipe é altamente treinada para identificar e resolver problemas de forma eficaz, garantindo a segurança da sua família e do seu patrimônio.
                  </p>
                  <p>
                    Atuamos com responsabilidade ambiental, utilizando produtos certificados e técnicas que minimizam o impacto na natureza, proporcionando um ambiente saudável e livre de pragas.
                  </p>
                </>
              )}
            </div>
            
            <div className="mt-12 grid grid-cols-2 gap-10 border-t border-gray-100 pt-10">
              <div>
                <h4 className="font-display text-5xl font-extrabold text-yellow-500 mb-2 tabular-nums">+15</h4>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Anos de Experiência</p>
              </div>
              <div>
                <h4 className="font-display text-5xl font-extrabold text-yellow-500 mb-2 tabular-nums">+5k</h4>
                <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Clientes Atendidos</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
