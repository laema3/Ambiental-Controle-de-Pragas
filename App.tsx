
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Services } from './components/Services';
import { About } from './components/About';
import { Regions } from './components/Regions';
import { Testimonials } from './components/Testimonials';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { WhatsAppFloat } from './components/WhatsAppFloat';
import { Settings, Rat, ArrowLeft, ArrowRight } from 'lucide-react';
import { AdminPanel } from './components/AdminPanel';
import { ChatBot } from './components/ChatBot';
import { ClientPortal } from './components/ClientPortal';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import {
  getBannerSettings,
  isFirebaseConfigured,
  getBusinessInfo,
  fetchServices,
  fetchCategories
} from './services/firebase';
import { ServiceItem, CategoryRecord } from './types';
import {
  CORE_DEFAULT_SERVICES,
  mergeServicesWithDefaults,
  parseServiceSlugFromLocation,
  getServiceSlug,
  getServiceRoutePath,
  buildServiceSubpageData,
  stripMarkdownBold
} from './utils/serviceCatalog';

const DEFAULT_PAGE_TITLE = 'Ambiental Controle de Pragas | Dedetização em Uberaba e Região';
const DEFAULT_PAGE_DESCRIPTION =
  'Especialistas em dedetização, controle de escorpiões, descupinização, desratização, desinsetização, limpeza de caixa d\'água, sanitização, desentupimento e combate à dengue em Uberaba e região.';

function App() {
  const [heroImage, setHeroImage] = useState<string | string[]>([
    "https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=1974&auto=format&fit=crop"
  ]);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isClientPortalOpen, setIsClientPortalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0); 
  const [isLoadingScreen, setIsLoadingScreen] = useState(true);
  const [services, setServices] = useState<ServiceItem[]>(CORE_DEFAULT_SERVICES);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [activeServiceSlug, setActiveServiceSlug] = useState<string | null>(() =>
    parseServiceSlugFromLocation()
  );
  const [selectedQuoteService, setSelectedQuoteService] = useState<string>('');
  const [businessInfo, setBusinessInfo] = useState({
    whatsapp: "34 98855-1726",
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
    logoUrl: "/logo-ambiental.png",
    faviconUrl: "",
    heroTitle: "Em Uberaba, a AMBIENTAL CONTROLE DE PRAGAS, garante proteção invisível, *segurança total* para seu ambiente.",
    aboutTitle: "",
    aboutDescription: "",
    aboutImageUrl: "",
    regionsTitle: "",
    regionsDescription: "",
    regionsImageUrl: "",
    citiesList: "",
    googleAdsId: "AW-16724515243",
    googleAnalyticsId: "",
    googleTagManagerId: "",
    facebookPixelId: ""
  });

  // Sync route on browser back/forward and upgrade any legacy #/servico/ link to a clean URL
  useEffect(() => {
    const syncRoute = () => {
      const parsed = parseServiceSlugFromLocation();
      if (parsed && window.location.hash.startsWith('#/servico/')) {
        window.history.replaceState({ serviceSlug: parsed }, '', getServiceRoutePath(parsed));
      }
      setActiveServiceSlug(parsed);
    };
    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const handleSelectService = useCallback((slug: string) => {
    const targetPath = getServiceRoutePath(slug);
    setActiveServiceSlug(slug);
    if (window.location.pathname !== targetPath || window.location.hash) {
      window.history.pushState({ serviceSlug: slug }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateHome = useCallback((sectionId?: string) => {
    const wasOnSubpage = Boolean(activeServiceSlug);
    setActiveServiceSlug(null);

    if (window.location.pathname !== '/' || window.location.hash.startsWith('#/servico/')) {
      window.history.pushState(null, '', '/');
    }

    const scrollTarget = () => {
      if (!sectionId) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        const offset = 80;
        const bodyRect = document.body.getBoundingClientRect().top;
        const elementRect = el.getBoundingClientRect().top;
        const offsetPosition = elementRect - bodyRect - offset;
        window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
      }
    };

    if (wasOnSubpage) {
      setTimeout(scrollTarget, 90);
    } else {
      scrollTarget();
    }
  }, [activeServiceSlug]);

  const activeService = useMemo(() => {
    if (!activeServiceSlug) return null;
    const direct = services.find(s => getServiceSlug(s) === activeServiceSlug);
    if (direct) return direct;
    return CORE_DEFAULT_SERVICES.find(s => getServiceSlug(s) === activeServiceSlug) || null;
  }, [activeServiceSlug, services]);

  // Dynamic document title, meta description, canonical URL, OG/Twitter tags & JSON-LD per real page
  useEffect(() => {
    const origin = window.location.origin;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    let canonical = document.querySelector("link[rel='canonical']") as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }

    if (activeService) {
      const pageData = buildServiceSubpageData(activeService);
      const pageTitle = pageData.pageHeading
        ? `${pageData.pageHeading} | Ambiental Controle de Pragas`
        : `${pageData.title} em Uberaba | Ambiental Controle de Pragas`;
      const pageDesc = stripMarkdownBold(pageData.subtitle || pageData.description).slice(0, 158);
      const pageUrl = `${origin}${getServiceRoutePath(pageData.slug)}`;

      document.title = pageTitle;
      canonical.href = pageUrl;
      setMeta("meta[name='description']", pageDesc);
      setMeta("meta[property='og:title']", pageTitle);
      setMeta("meta[property='og:description']", pageDesc);
      setMeta("meta[property='og:url']", pageUrl);
      setMeta("meta[name='twitter:title']", pageTitle);
      setMeta("meta[name='twitter:description']", pageDesc);

      let ldScript = document.getElementById('client-seo-jsonld') as HTMLScriptElement | null;
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.id = 'client-seo-jsonld';
        ldScript.type = 'application/ld+json';
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Service',
            name: pageData.pageHeading || pageData.title,
            description: pageDesc,
            url: pageUrl,
            provider: {
              '@type': 'PestControlService',
              name: 'Ambiental Controle de Pragas',
              telephone: businessInfo.whatsapp,
              address: businessInfo.address
            }
          },
          ...(pageData.faqs.length > 0
            ? [
                {
                  '@type': 'FAQPage',
                  mainEntity: pageData.faqs.map(faq => ({
                    '@type': 'Question',
                    name: faq.question,
                    acceptedAnswer: {
                      '@type': 'Answer',
                      text: faq.answer
                    }
                  }))
                }
              ]
            : [])
        ]
      });
    } else {
      const homeUrl = `${origin}/`;
      document.title = DEFAULT_PAGE_TITLE;
      canonical.href = homeUrl;
      setMeta("meta[name='description']", DEFAULT_PAGE_DESCRIPTION);
      setMeta("meta[property='og:title']", DEFAULT_PAGE_TITLE);
      setMeta("meta[property='og:description']", DEFAULT_PAGE_DESCRIPTION);
      setMeta("meta[property='og:url']", homeUrl);
      setMeta("meta[name='twitter:title']", DEFAULT_PAGE_TITLE);
      setMeta("meta[name='twitter:description']", DEFAULT_PAGE_DESCRIPTION);

      const ldScript = document.getElementById('client-seo-jsonld');
      if (ldScript) ldScript.remove();
    }
  }, [activeService, businessInfo.address, businessInfo.whatsapp]);

  // Google Analytics, GTM & Google Ads Injection
  useEffect(() => {
    if (businessInfo.googleAdsId) {
      const scriptId = 'google-ads-script';
      if (!document.getElementById(scriptId)) {
        const script = document.createElement('script');
        script.id = scriptId;
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${businessInfo.googleAdsId}`;
        document.head.appendChild(script);

        const inlineScript = document.createElement('script');
        inlineScript.id = 'google-ads-inline-script';
        inlineScript.innerHTML = `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${businessInfo.googleAdsId}');
        `;
        document.head.appendChild(inlineScript);
      }
    }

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
  }, [businessInfo.googleAnalyticsId, businessInfo.googleTagManagerId, businessInfo.googleAdsId]);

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
    const customFavicon = businessInfo.faviconUrl?.trim();
    const rawLogo = businessInfo.logoUrl?.trim();
    const isDefaultLogo =
      !rawLogo ||
      rawLogo === '/logo-ambiental.png' ||
      rawLogo.includes('lh3.googleusercontent.com/-xI3AtwESpbQ/AAAAAAAAAAI/AAAAAAAAAAA/61HwJLwP6qo');

    const targetIcon = customFavicon || (!isDefaultLogo ? rawLogo : '');

    if (targetIcon) {
      document.querySelectorAll("link[rel='icon'], link[rel='shortcut icon'], link[rel='apple-touch-icon']").forEach(el => el.remove());

      const iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      iconLink.href = targetIcon;
      document.head.appendChild(iconLink);

      const shortcutLink = document.createElement('link');
      shortcutLink.rel = 'shortcut icon';
      shortcutLink.href = targetIcon;
      document.head.appendChild(shortcutLink);

      const appleLink = document.createElement('link');
      appleLink.rel = 'apple-touch-icon';
      appleLink.href = targetIcon;
      document.head.appendChild(appleLink);

      const ogImage = document.querySelector("meta[property='og:image']");
      if (ogImage) {
        ogImage.setAttribute('content', targetIcon);
      }
    }
  }, [businessInfo.logoUrl, businessInfo.faviconUrl]);

  useEffect(() => {
    if (refreshKey === 0) {
      window.scrollTo(0, 0);
    }
    
    const loadData = async () => {
      setServicesLoading(true);
      if (isFirebaseConfigured()) {
        try {
          const [settings, info, servicesData, categoriesData] = await Promise.all([
            getBannerSettings().catch(() => null),
            getBusinessInfo().catch(() => null),
            fetchServices().catch(() => []),
            fetchCategories().catch(() => [])
          ]);

          if (settings?.hero_image_url) {
            setHeroImage(settings.hero_image_url);
          }
          if (info) {
            setBusinessInfo(prev => ({ ...prev, ...info }));
          }
          setServices(mergeServicesWithDefaults(servicesData));
          setCategories(categoriesData);
        } catch (err) {
          console.warn("Firebase offline ou com erro de carregamento.");
          setServices(CORE_DEFAULT_SERVICES);
        }
      } else {
        setServices(CORE_DEFAULT_SERVICES);
      }
      setServicesLoading(false);
    };

    loadData();
    
    const timer = setTimeout(() => {
      setIsLoadingScreen(false);
    }, refreshKey === 0 ? 1500 : 0);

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
          <h2 className="font-display text-yellow-400 font-extrabold text-2xl uppercase tracking-[0.4em]">Ambiental</h2>
          <p className="text-brand-green font-black text-[10px] uppercase tracking-[0.6em] mt-3">Carregando Ecossistema</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 relative">
      <Navbar 
        businessInfo={businessInfo} 
        logoUrl={businessInfo.logoUrl}
        services={services}
        activeServiceSlug={activeServiceSlug}
        onNavigateHome={handleNavigateHome}
        onSelectService={handleSelectService}
        onOpenClientPortal={() => setIsClientPortalOpen(true)}
      />
      
      <button 
        onClick={() => setIsAdminOpen(true)}
        className="fixed top-24 left-4 z-[40] bg-white shadow-2xl border border-gray-100 p-2 pr-4 rounded-full flex items-center gap-2 hover:bg-red-600 hover:border-red-600 hover:text-white transition-all text-gray-600 group"
      >
        <div className="bg-gray-100 p-1.5 rounded-full group-hover:bg-white/20 transition-colors">
           <Settings size={16} className="group-hover:rotate-90 transition-transform duration-500" />
        </div>
        <span className="text-[11px] font-bold uppercase tracking-wider">Painel Admin</span>
      </button>

      <div className="animate-fade-in">
        <main className="pt-20">
          {activeServiceSlug ? (
            activeService ? (
              <ServiceDetailPage
                service={activeService}
                allServices={services}
                businessInfo={businessInfo}
                onNavigateHome={handleNavigateHome}
                onSelectService={handleSelectService}
              />
            ) : (
              <section className="py-24 bg-white">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
                  <p className="text-xs font-bold uppercase tracking-widest text-brand-green mb-4">
                    Especialidade não encontrada
                  </p>
                  <h1 className="font-display text-3xl md:text-4xl font-extrabold text-yellow-500 tracking-tight mb-4">
                    Esta página de serviço não está disponível
                  </h1>
                  <p className="text-slate-600 mb-10">
                    Escolha uma de nossas especialidades abaixo ou retorne para a página inicial da Ambiental Controle de Pragas.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleNavigateHome()}
                    className="inline-flex items-center gap-2 px-7 py-4 rounded-2xl bg-brand-blue text-white font-bold text-xs uppercase tracking-widest hover:bg-red-600 transition-colors mb-12"
                  >
                    <ArrowLeft size={16} /> Voltar ao Início
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                    {services.map(item => {
                      const slug = getServiceSlug(item);
                      return (
                        <a
                          key={item.id}
                          href={getServiceRoutePath(slug)}
                          onClick={(e) => {
                            e.preventDefault();
                            handleSelectService(slug);
                          }}
                          className="flex items-center justify-between px-5 py-4 rounded-2xl border border-slate-200 hover:border-red-600 text-sm font-bold text-brand-blue hover:text-red-600 transition-colors"
                        >
                          <span>{item.title}</span>
                          <ArrowRight size={16} />
                        </a>
                      );
                    })}
                  </div>
                </div>
              </section>
            )
          ) : (
            <>
              <Hero backgroundImage={heroImage} title={businessInfo.heroTitle} />
              <Services
                refreshKey={refreshKey}
                services={services}
                categories={categories}
                isLoading={servicesLoading}
                onSelectService={handleSelectService}
                onQuickQuote={(serviceTitle) => setSelectedQuoteService(serviceTitle)}
              />
              <About title={businessInfo.aboutTitle} description={businessInfo.aboutDescription} imageUrl={businessInfo.aboutImageUrl} />
              <Regions 
                title={businessInfo.regionsTitle} 
                description={businessInfo.regionsDescription} 
                imageUrl={businessInfo.regionsImageUrl} 
                citiesList={businessInfo.citiesList}
              />
              <Testimonials refreshKey={refreshKey} />
              <ContactForm
                businessInfo={businessInfo}
                initialService={selectedQuoteService}
                serviceOptions={services}
              />
            </>
          )}
        </main>

        <Footer
          businessInfo={businessInfo}
          logoUrl={businessInfo.logoUrl}
          services={services}
          onSelectService={handleSelectService}
          onNavigateHome={handleNavigateHome}
        />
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
        onOpenServicePage={(slug) => {
          setIsAdminOpen(false);
          setRefreshKey(k => k + 1);
          handleSelectService(slug);
        }}
        onServicesUpdated={() => setRefreshKey(k => k + 1)}
      />

      <ClientPortal 
        isOpen={isClientPortalOpen}
        onClose={() => setIsClientPortalOpen(false)}
        businessInfo={businessInfo}
      />
      
      <WhatsAppFloat whatsapp={businessInfo.whatsapp} />
      <ChatBot businessInfo={businessInfo} services={services} />
    </div>
  );
}

export default App;
