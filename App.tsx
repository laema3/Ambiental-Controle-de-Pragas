
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Testimonials } from './components/Testimonials';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { ChatBot } from './components/ChatBot';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { CheckCircle2, MapPin, Settings, ShieldCheck } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { getBannerSettings, isFirebaseConfigured, getBusinessInfo } from './services/firebase';

function App() {
  const [heroImage, setHeroImage] = useState<string>("https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=1974&auto=format&fit=crop");
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [businessInfo, setBusinessInfo] = useState({
    whatsapp: "(11) 99999-9999",
    email: "contato@ambiental.com.br",
    address: "Uberaba, MG",
    instagram: "@ambiental",
    status: "online"
  });

  const loadData = async () => {
    if (isFirebaseConfigured()) {
      const settings = await getBannerSettings();
      if (settings && settings.hero_image_url) {
        setHeroImage(settings.hero_image_url);
      }
      const info = await getBusinessInfo();
      if (info) setBusinessInfo(info as any);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateHeroImage = (url: string) => {
    setHeroImage(url);
  };

  const handleUpdateBusinessInfo = (info: any) => {
    setBusinessInfo(info);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-green selection:text-white">
      <Navbar businessInfo={businessInfo} />
      
      <button 
        onClick={() => setIsAdminOpen(true)}
        className="fixed top-24 left-4 z-40 bg-white shadow-xl border border-gray-100 p-2 pr-4 rounded-full flex items-center gap-2 hover:bg-slate-50 transition-all text-gray-500 hover:text-brand-green group"
      >
        <div className="bg-gray-100 p-1.5 rounded-full group-hover:bg-brand-green/10 transition-colors">
           <Settings size={16} className="group-hover:rotate-90 transition-transform duration-500" />
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest">Painel</span>
      </button>

      <main>
        <Hero backgroundImage={heroImage} />
        <Services />
        <section id="about" className="py-32 bg-brand-blue text-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
            <div className="absolute top-10 left-10 w-64 h-64 bg-brand-green rounded-full blur-3xl"></div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
              <div>
                <div className="text-brand-green font-black uppercase tracking-widest text-xs mb-4">Sobre a Empresa</div>
                <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">Referência em controle<br/> de pragas em <span className="text-brand-green underline decoration-4 underline-offset-8">{businessInfo.address.split(',')[0]}</span>.</h2>
                <p className="text-gray-300 text-lg leading-relaxed mb-10 max-w-xl">
                  Combinamos décadas de experiência prática com as mais recentes tecnologias de biosegurança para garantir que seu ambiente seja seguro, limpo e livre de pragas.
                </p>
                <div className="flex items-center gap-5 p-8 bg-white/5 rounded-[2rem] border border-white/10 backdrop-blur-md">
                   <div className="w-12 h-12 bg-brand-green/20 rounded-2xl flex items-center justify-center text-brand-green">
                      <ShieldCheck size={28} />
                   </div>
                   <div className="italic text-gray-200">"Nossa missão é proteger a saúde pública com sustentabilidade e eficácia total."</div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white/5 p-10 rounded-[2.5rem] border border-white/10 hover:bg-white/10 transition-all group">
                  <MapPin className="text-brand-green mb-6 group-hover:scale-110 transition-transform" size={32} />
                  <div className="text-2xl font-black uppercase tracking-tighter">{businessInfo.address.split(',')[0]}</div>
                  <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mt-1">Sede Local</p>
                </div>
                <div className="bg-white/5 p-10 rounded-[2.5rem] border border-white/10 hover:bg-white/10 transition-all group">
                  <CheckCircle2 className="text-brand-green mb-6 group-hover:scale-110 transition-transform" size={32} />
                  <div className="text-2xl font-black uppercase tracking-tighter">100% Garantia</div>
                  <p className="text-gray-400 text-sm font-bold uppercase tracking-widest mt-1">Pós-venda Premium</p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <Testimonials />
        <ContactForm />
      </main>
      <Footer businessInfo={businessInfo} />
      <AdminPanel 
        isOpen={isAdminOpen} 
        onClose={() => setIsAdminOpen(false)} 
        currentHeroImage={heroImage} 
        onUpdateHeroImage={handleUpdateHeroImage}
        onUpdateBusinessInfo={handleUpdateBusinessInfo}
      />
      <ChatBot />
      <WhatsAppFloat whatsapp={businessInfo.whatsapp} />
    </div>
  );
}

export default App;
