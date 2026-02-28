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

    // Scroll listener
    const handleScroll = () => {
      if (window.scrollY > 200 && !isStandaloneMode) {
        // Only show if we haven't dismissed it in this session
        if (!sessionStorage.getItem('installPromptDismissed')) {
            setShowPrompt(true);
        }
      }
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setShowPrompt(false);
      }
    } else {
      // Show instructions instead of alert
      setShowInstructions(true);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    sessionStorage.setItem('installPromptDismissed', 'true');
  };

  if (isStandalone) return null;

  return (
    <AnimatePresence>
      {showPrompt && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-4 left-4 right-4 z-50 md:left-auto md:right-4 md:w-96"
        >
          <div className="bg-white rounded-2xl shadow-2xl p-5 border border-slate-100 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-20 h-20 bg-brand-green/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            
            {!showInstructions ? (
              <div className="flex items-center gap-4">
                {logoUrl ? (
                  <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-slate-100 shadow-sm bg-white p-1">
                    <img src={logoUrl} alt="App Icon" className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="bg-brand-green/10 p-3 rounded-xl text-brand-green shrink-0">
                    <Download size={24} />
                  </div>
                )}
                
                <div className="flex-1">
                  <h3 className="font-black text-slate-900 text-sm uppercase tracking-tight">Instale nosso App</h3>
                  <p className="text-xs text-slate-500 font-medium mt-1">Acesso rápido e offline.</p>
                </div>
              </div>
            ) : (
              <div className="mb-4">
                <div className="flex items-center gap-2 mb-3 text-amber-600 bg-amber-50 p-2 rounded-lg border border-amber-100">
                   <AlertTriangle size={16} className="shrink-0" />
                   <span className="text-xs font-bold leading-tight">Instalação Manual Necessária</span>
                </div>
                
                <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                  Seu navegador não permitiu a instalação automática. Siga os passos abaixo:
                </p>

                {isIOS ? (
                  <ol className="text-xs text-slate-600 space-y-2 list-decimal pl-4">
                    <li>Toque no botão <strong>Compartilhar</strong> <span className="inline-flex align-middle bg-slate-100 p-1 rounded"><Share size={10} /></span></li>
                    <li>Role para baixo e toque em <strong>"Adicionar à Tela de Início"</strong></li>
                    <li>Confirme clicando em <strong>Adicionar</strong>.</li>
                  </ol>
                ) : (
                  <ol className="text-xs text-slate-600 space-y-2 list-decimal pl-4">
                    <li>Toque no menu do navegador (3 pontinhos)</li>
                    <li>Procure por <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à tela inicial"</strong></li>
                    <li>Confirme a instalação na janela que abrir.</li>
                  </ol>
                )}
              </div>
            )}

            <div className="flex items-center gap-2 mt-4 justify-end">
                {!showInstructions && (
                  <button 
                    onClick={handleDismiss}
                    className="px-4 py-2 text-slate-400 hover:text-slate-600 text-xs font-bold uppercase tracking-widest transition-colors"
                  >
                    Agora não
                  </button>
                )}
                
                {!showInstructions && (
                  <button 
                    onClick={handleInstallClick}
                    className="bg-brand-green text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-brand-dark transition-colors shadow-lg shadow-brand-green/20"
                  >
                    Instalar
                  </button>
                )}
                
                {showInstructions && (
                  <button 
                    onClick={handleDismiss}
                    className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-colors w-full"
                  >
                    Fechar (Instalação Manual)
                  </button>
                )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
