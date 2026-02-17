import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { Testimonials } from './components/Testimonials';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { ChatBot } from './components/ChatBot';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { CheckCircle2, MapPin, Settings } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { getBannerSettings, isFirebaseConfigured } from './services/firebase';

function App() {
  const [heroImage, setHeroImage] = useState<string>("https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=1974&auto=format&fit=crop");
  const [isAdminOpen, setIsAdminOpen] = useState(false);

  useEffect(() => {
    const initApp = async () => {
      if (isFirebaseConfigured()) {
        const settings = await getBannerSettings();
        if (settings && settings.hero_image_url) {
          setHeroImage(settings.hero_image_url);
        }
      } else {
        const local = localStorage.getItem('heroImage');
        if (local) setHeroImage(local);
      }
    };
    initApp();
  }, []);

  const handleUpdateHeroImage = (url: string) => {
    setHeroImage(url);
    localStorage.setItem('heroImage', url);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-brand-green selection:text-white">
      <Navbar />
      
      <button 
        onClick={() => setIsAdminOpen(true)}
        className="fixed top-24 left-4 z-40 bg-white shadow-lg border border-gray-200 p-2 pr-4 rounded-full flex items-center gap-2 hover:bg-gray-50 transition-all text-gray-600 hover:text-brand-green group hover:border-brand-green/30"
      >
        <div className="bg-gray-100 p-1.5 rounded-full group-hover:bg-brand-green/10 transition-colors">
           <Settings size={18} className="group-hover:rotate-90 transition-transform duration-500" />
        </div>
        <span className="text-xs font-bold uppercase tracking-wider">Painel</span>
      </button>

      <main>
        <Hero backgroundImage={heroImage} />
        <Services />
        <section id="about" className="py-24 bg-brand-blue text-white relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h2 className="text-3xl md:text-5xl font-bold mb-8">Excelência em controle de pragas em <span className="text-brand-green">Uberaba</span>.</h2>
                <p className="text-gray-300 text-lg leading-relaxed mb-6">Equipe capacitada e tecnologia de ponta para sua segurança total.</p>
                <div className="flex items-center gap-4 p-6 bg-white/5 rounded-xl border-l-4 border-brand-green italic">"Ambiente limpo é ambiente seguro."</div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="bg-white/5 p-8 rounded-2xl border border-white/10 group"><MapPin className="text-brand-green mb-4" size={24} /><div className="text-2xl font-bold">Uberaba</div><p className="text-gray-400 text-sm">Sede local.</p></div>
                <div className="bg-white/5 p-8 rounded-2xl border border-white/10 group"><CheckCircle2 className="text-brand-green mb-4" size={24} /><div className="text-2xl font-bold">Garantia</div><p className="text-gray-400 text-sm">Satisfação total.</p></div>
              </div>
            </div>
          </div>
        </section>
        <Testimonials />
        <ContactForm />
      </main>
      <Footer />
      <AdminPanel isOpen={isAdminOpen} onClose={() => setIsAdminOpen(false)} currentHeroImage={heroImage} onUpdateHeroImage={handleUpdateHeroImage} />
      <ChatBot />
      <WhatsAppFloat />
    </div>
  );
}

export default App;