
import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { About } from './components/About';
import { Regions } from './components/Regions';
import { Testimonials } from './components/Testimonials';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { ChatBot } from './components/ChatBot';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { InstallAppPrompt } from './components/InstallAppPrompt';
import { Settings, Rat } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { getBannerSettings, isFirebaseConfigured, getBusinessInfo } from './services/firebase';

function App() {
  const [heroImage, setHeroImage] = useState<string | string[]>([
    "https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=1974&auto=format&fit=crop"
  ]);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); 
  const [isLoadingScreen, setIsLoadingScreen] = useState(true);
  const [businessInfo, setBusinessInfo] = useState({
    whatsapp: "34-3321-5329",
    fixedPhone: "34-3321-5329",
    email: "contato@ambiental.com.br",
    address: "Rua Ibiá, 159 - Fabrício, Uberaba (MG)",
    instagram: "@ambiental",
    facebook: "",
    linkedin: "",
    status: "online",
    footerDescription: "",
    contactTitle: "",
    contactSubtitle: "",
    logoUrl: "",
    heroTitle: "Em Uberaba, a AMBIENTAL CONTROLE DE PRAGAS, garante proteção invisível, *segurança total* para seu ambiente.",
    aboutTitle: "",
    aboutDescription: "",
    aboutImageUrl: "",
    regionsTitle: "",
    regionsDescription: "",
    regionsImageUrl: "",
    citiesList: "",
    googleAnalyticsId: "",
    googleTagManagerId: "",
    facebookPixelId: ""
  });

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Google Analytics & GTM Injection
  useEffect(() => {
    if (businessInfo.googleAnalyticsId) {
      const scriptId = 'ga-script';
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${businessInfo.googleAnalyticsId}`;
        document.head.appendChild(script);

        const inlineScript = document.createElement('script');
        inlineScript.id = 'ga-inline-script';
        inlineScript.innerHTML = `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${businessInfo.googleAnalyticsId}');
        `;
        document.head.appendChild(inlineScript);
      }
    }

    if (businessInfo.googleTagManagerId) {
      const scriptId = 'gtm-script';
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.innerHTML = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
        new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
        j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
        'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
        })(window,document,'script','dataLayer','${businessInfo.googleTagManagerId}');`;
        document.head.appendChild(script);
      }
    }
  }, [businessInfo.googleAnalyticsId, businessInfo.googleTagManagerId]);

  // Facebook Pixel Injection
  useEffect(() => {
    if (businessInfo.facebookPixelId) {
      const scriptId = 'fb-pixel-script';
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.innerHTML = `
          !function(f,b,e,v,n,t,s)
          {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
          n.callMethod.apply(n,arguments):n.queue.push(arguments)};
          if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
          n.queue=[];t=b.createElement(e);t.async=!0;
          t.src=v;s=b.getElementsByTagName(e)[0];
          s.parentNode.insertBefore(t,s)}(window, document,'script',
          'https://connect.facebook.net/en_US/fbevents.js');
          fbq('init', '${businessInfo.facebookPixelId}');
          fbq('track', 'PageView');
        `;
        document.head.appendChild(script);
      }
    }
  }, [businessInfo.facebookPixelId]);

  useEffect(() => {
    if (businessInfo.logoUrl) {
      // Update Favicon
      let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement('link');
        link.rel = 'shortcut icon';
        document.head.appendChild(link);
      }
      link.href = businessInfo.logoUrl;

      // Update PWA Manifest dynamically
      const manifest = {
        name: 'Ambiental Controle de Pragas',
        short_name: 'Ambiental',
        description: 'Controle de pragas com tecnologia avançada e respeito ao meio ambiente.',
        theme_color: '#10B981',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: businessInfo.logoUrl,
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: businessInfo.logoUrl,
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      };

      const stringManifest = JSON.stringify(manifest);
      const blob = new Blob([stringManifest], {type: 'application/manifest+json'});
      const manifestURL = URL.createObjectURL(blob);
      
      let manifestLink: HTMLLinkElement | null = document.querySelector("link[rel='manifest']");
      if (manifestLink) {
        manifestLink.setAttribute('href', manifestURL);
      } else {
         const newLink = document.createElement('link');
         newLink.rel = 'manifest';
         newLink.href = manifestURL;
         document.head.appendChild(newLink);
      }
    }
  }, [businessInfo.logoUrl]);

  useEffect(() => {
    window.scrollTo(0, 0);
    
    const loadData = async () => {
      if (isFirebaseConfigured()) {
        try {
          const settings = await getBannerSettings().catch(() => null);
          if (settings?.hero_image_url) {
            setHeroImage(settings.hero_image_url);
          }
          const info = await getBusinessInfo().catch(() => null);
          if (info) {
            setBusinessInfo(prev => ({ ...prev, ...info }));
          }
        } catch (err) {
          console.warn("Firebase offline ou com erro de carregamento.");
        }
      }
    };

    loadData();
    
    const timer = setTimeout(() => {
      setIsLoadingScreen(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, [refreshKey]);

  if (isLoadingScreen) {
    return (
      <div className="fixed inset-0 z-[10000] bg-brand-blue flex flex-col items-center justify-center">
        <div className="relative z-10">
          <div className="absolute inset-0 -m-8 border border-white/5 rounded-full animate-[spin_10s_linear_infinite]"></div>
          <div className="bg-white/5 backdrop-blur-2xl p-10 rounded-[3rem] border border-white/10 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
             <Rat size={80} className="text-brand-green animate-bounce" />
          </div>
        </div>
        <div className="mt-16 text-center">
          <h2 className="text-white font-black text-2xl uppercase tracking-[0.4em]">Ambiental</h2>
          <p className="text-brand-green font-black text-[10px] uppercase tracking-[0.6em] mt-3">Carregando Ecossistema</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative">
      <Navbar businessInfo={businessInfo} logoUrl={businessInfo.logoUrl} />
      
      <button 
        onClick={() => setIsAdminOpen(true)}
        className="fixed top-24 left-4 z-[40] bg-white shadow-2xl border border-gray-100 p-2 pr-4 rounded-full flex items-center gap-2 hover:bg-slate-50 transition-all text-gray-500 hover:text-brand-green group"
      >
        <div className="bg-gray-100 p-1.5 rounded-full group-hover:bg-brand-green/10 transition-colors">
           <Settings size={16} className="group-hover:rotate-90 transition-transform duration-500" />
        </div>
        <span className="text-[10px] font-black uppercase tracking-widest">Painel Admin</span>
      </button>

      <div className="animate-fade-in">
        <main className="pt-20">
          <Hero backgroundImage={heroImage} title={businessInfo.heroTitle} />
          <Services refreshKey={refreshKey} />
          <About title={businessInfo.aboutTitle} description={businessInfo.aboutDescription} imageUrl={businessInfo.aboutImageUrl} />
          <Regions 
            title={businessInfo.regionsTitle} 
            description={businessInfo.regionsDescription} 
            imageUrl={businessInfo.regionsImageUrl} 
            citiesList={businessInfo.citiesList}
          />
          <Testimonials refreshKey={refreshKey} />
          <ContactForm businessInfo={businessInfo} />
        </main>

        <Footer businessInfo={businessInfo} logoUrl={businessInfo.logoUrl} />
      </div>
      
      <AdminPanel 
        isOpen={isAdminOpen} 
        onClose={() => {
          setIsAdminOpen(false);
          setRefreshKey(k => k + 1);
        }} 
        currentHeroImage={heroImage} 
        onUpdateHeroImage={setHeroImage}
        onUpdateBusinessInfo={setBusinessInfo}
        initialBusinessInfo={businessInfo}
      />
      
      <InstallAppPrompt logoUrl={businessInfo.logoUrl} deferredPrompt={deferredPrompt} />
      <ChatBot />
      <WhatsAppFloat whatsapp={businessInfo.whatsapp} />
    </div>
  );
}

export default App;
