import React, { useState, useEffect } from 'react';
import { Download, X, Share, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface InstallAppPromptProps {
  logoUrl?: string;
  deferredPrompt: any;
}

export const InstallAppPrompt: React.FC<InstallAppPromptProps> = ({ logoUrl, deferredPrompt }) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    // Check if already installed
    const isStandaloneMode = window.matchMedia('(display-mode: standalone)').matches || 
                             (window.navigator as any).standalone || 
                             document.referrer.includes('android-app://');
    setIsStandalone(isStandaloneMode);

    // Check if iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    if (isStandaloneMode) return;

    // Check prompt count for today (Max 2 times per day)
    const todayStr = new Date().toDateString();
    const storedDate = localStorage.getItem('ambiental_prompt_date');
    let currentCount = parseInt(localStorage.getItem('ambiental_prompt_count') || '0', 10);

    if (storedDate !== todayStr) {
      // New day, reset count
      localStorage.setItem('ambiental_prompt_date', todayStr);
      localStorage.setItem('ambiental_prompt_count', '0');
      currentCount = 0;
    }

    if (currentCount < 2) {
      // Scroll listener or timer to show prompt
      const handleScroll = () => {
        if (window.scrollY > 150) {
          setShowPrompt(true);
          // Increment count and store
          localStorage.setItem('ambiental_prompt_count', (currentCount + 1).toString());
          window.removeEventListener('scroll', handleScroll);
        }
      };

      const timer = setTimeout(() => {
        if (!showPrompt) {
          setShowPrompt(true);
          localStorage.setItem('ambiental_prompt_count', (currentCount + 1).toString());
        }
      }, 4000); // Show after 4s if no scroll

      window.addEventListener('scroll', handleScroll);

      return () => {
        window.removeEventListener('scroll', handleScroll);
        clearTimeout(timer);
      };
    }
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
      }
    } else {
      setShowInstructions(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
  };

  if (isStandalone) return null;

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 z-[99999] md:left-auto md:right-4 md:w-96"
        >
          <div className="bg-white rounded-3xl shadow-2xl p-6 border border-slate-100 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-brand-green/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            
            {!showInstructions ? (
              <div className="flex items-center gap-4">
                {logoUrl ? (
                  <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0 border border-slate-100 shadow-sm bg-white p-1">
                    <img src={logoUrl} alt="App Logo" className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="bg-brand-green/10 p-3.5 rounded-2xl text-brand-green shrink-0">
                    <Download size={24} />
                  </div>
                )}
                
                <div className="flex-1">
                  <span className="text-[9px] font-black uppercase tracking-widest text-brand-green bg-emerald-50 px-2 py-0.5 rounded-full">Aplicativo Oficial</span>
                  <h3 className="font-display font-extrabold text-yellow-500 text-sm uppercase tracking-tight mt-1">Instalar App Ambiental</h3>
                  <p className="text-xs text-slate-500 font-medium mt-0.5">Acesso rápido na tela inicial.</p>
                </div>
              </div>
            ) : (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3 text-amber-600 bg-amber-50 p-2.5 rounded-xl border border-amber-100">
                   <AlertTriangle size={16} className="shrink-0" />
                   <span className="text-xs font-bold leading-tight">Instalação na Área de Trabalho</span>
                </div>
                
                <p className="text-xs text-slate-600 mb-3 leading-relaxed">
                  Para instalar o aplicativo na sua tela inicial (como um APK):
                </p>

                {isIOS ? (
                  <ol className="text-xs text-slate-600 space-y-2 list-decimal pl-4">
                    <li>Toque no botão <strong>Compartilhar</strong> <span className="inline-flex align-middle bg-slate-100 p-1 rounded"><Share size={10} /></span></li>
                    <li>Role e toque em <strong>"Adicionar à Tela de Início"</strong></li>
                    <li>Confirme em <strong>Adicionar</strong>.</li>
                  </ol>
                ) : (
                  <ol className="text-xs text-slate-600 space-y-2 list-decimal pl-4">
                    <li>Toque no menu do navegador (3 pontinhos no canto superior)</li>
                    <li>Selecione <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong></li>
                    <li>Confirme para ter o app na sua área de trabalho.</li>
                  </ol>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 mt-5 justify-end">
                {!showInstructions && (
                  <button 
                    onClick={handleDismiss}
                    className="px-4 py-2.5 text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-widest transition-colors"
                  >
                    Agora não
                  </button>
                )}
                
                {!showInstructions && (
                  <button 
                    onClick={handleInstallClick}
                    className="bg-brand-green text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-brand-dark transition-colors shadow-lg shadow-brand-green/20"
                  >
                    Instalar App
                  </button>
                )}
                
                {showInstructions && (
                  <button 
                    onClick={handleDismiss}
                    className="bg-slate-100 text-slate-600 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-colors w-full"
                  >
                    Fechar
                  </button>
                )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
