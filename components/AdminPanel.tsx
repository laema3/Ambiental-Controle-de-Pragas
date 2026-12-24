
import React, { useState, useEffect } from 'react';
import { 
  X, Save, Lock, LayoutDashboard, Inbox, Image as ImageIcon, 
  Flame, Phone, Trash2, CircleDot, Loader2, AlertTriangle,
  User, Key, LogOut, CheckCircle2, Plus, Pencil, PlusCircle, Clock, Check, Bell, Send, MessageSquare,
  ExternalLink, Copy, Globe, Upload
} from 'lucide-react';
import { 
  fetchLeads, 
  deleteLead, 
  updateLeadStatus,
  saveBusinessInfo, 
  getBusinessInfo, 
  getFirebaseDB,
  uploadImage,
  checkFirestoreConnection,
  checkAdminAuth,
  updateAdminPassword,
  signInWithGoogle,
  logout,
  onAuthChange,
  getAuthorizedEmails,
  saveAuthorizedEmails,
  fetchServices,
  fetchCategories,
  saveCategory,
  saveService,
  deleteService,
  sendNtfyNotification,
  fetchClientTickets,
  updateClientTicketStatus
} from '../services/firebase';
import { User as FirebaseUser } from 'firebase/auth';
import { ServiceItem, CategoryRecord } from '../types';
import {
  getServiceSlug,
  getServiceRoutePath,
  getFullServiceShareUrl,
  mergeServicesWithDefaults,
  slugifyService,
  stripMarkdownBold
} from '../utils/serviceCatalog';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentHeroImage: string | string[];
  onUpdateHeroImage: (url: string | string[]) => void;
  onUpdateBusinessInfo?: (info: any) => void;
  initialBusinessInfo?: any;
  onOpenServicePage?: (slug: string) => void;
  onServicesUpdated?: () => void;
}

type Tab = 'dashboard' | 'leads' | 'tickets' | 'contact' | 'services';

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  isOpen, 
  onClose, 
  onUpdateBusinessInfo,
  initialBusinessInfo,
  currentHeroImage,
  onUpdateHeroImage,
  onOpenServicePage,
  onServicesUpdated
}) => {
  // Autenticação com persistência simples e Firebase Auth
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem('admin_session') === 'active';
  });
  const [user, setUser] = useState<FirebaseUser | null>(null);
  
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dbError, setDbError] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [uploadingAboutImage, setUploadingAboutImage] = useState(false);
  const [uploadingRegionsImage, setUploadingRegionsImage] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'online' | 'offline' | 'checking'>('checking');
  const [heroUrlInput, setHeroUrlInput] = useState('');
  
  // Estados para troca de senha
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');
  
  // Estados para gerenciamento de usuários (Google)
  const [authorizedEmails, setAuthorizedEmails] = useState<string[]>(['camillasites@gmail.com']);
  const [newAuthEmail, setNewAuthEmail] = useState('');
  const [authEmailSaving, setAuthEmailSaving] = useState(false);
  
  const [leads, setLeads] = useState<any[]>([]);
  const [clientTickets, setClientTickets] = useState<any[]>([]);
  const [selectedLead, setSelectedLead] = useState<any>(null);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [editingService, setEditingService] = useState<any>(null);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [copiedServiceId, setCopiedServiceId] = useState<string | null>(null);
  const [uploadingServiceHero, setUploadingServiceHero] = useState(false);
  const [serviceFeedback, setServiceFeedback] = useState<{ message: string; slug?: string } | null>(null);
  const [businessInfo, setBusinessInfo] = useState({
    whatsapp: '34-3321-5329',
    fixedPhone: '',
    email: '',
    address: 'Rua Ibiá, 159 - Fabrício, Uberaba (MG)',
    instagram: '',
    facebook: '',
    linkedin: '',
    status: 'online',
    footerDescription: '',
    contactTitle: '',
    contactSubtitle: '',
    logoUrl: '',
    faviconUrl: '',
    heroTitle: '',
    aboutTitle: '',
    aboutDescription: '',
    aboutImageUrl: '',
    regionsTitle: '',
    regionsDescription: '',
    regionsImageUrl: '',
    citiesList: '',
    googleAdsId: '',
    googleAnalyticsId: '',
    googleTagManagerId: '',
    facebookPixelId: '',
    ntfyTopic: 'ambiental_pragas_leads'
  });

  const handleSendTestNotification = async () => {
    try {
      const topic = businessInfo.ntfyTopic || 'ambiental_pragas_leads';
      await sendNtfyNotification({
        nome: 'Cliente de Teste',
        telefone: '(34) 99999-9999',
        praga: 'Dedetização Geral (Teste)',
        detalhes: 'Esta é uma notificação de teste enviada a partir do painel de controle.'
      }, topic);
      alert(`Notificação de teste enviada com sucesso para o tópico "${topic}"! Verifique seu app ntfy.`);
    } catch (err) {
      alert("Erro ao enviar notificação de teste.");
    }
  };

  useEffect(() => {
    if (initialBusinessInfo) {
      setBusinessInfo(prev => ({ ...prev, ...initialBusinessInfo }));
    }
  }, [initialBusinessInfo]);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const allowed = await getAuthorizedEmails();
        setAuthorizedEmails(allowed);
        if (allowed.includes(firebaseUser.email || '')) {
          setIsAuthenticated(true);
          localStorage.setItem('admin_session', 'active');
        }
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      loadInitialData();
    }
  }, [isOpen, isAuthenticated, activeTab]);

  useEffect(() => {
    if (isOpen) {
      const checkStatus = async () => {
        setConnectionStatus('checking');
        const isConnected = await checkFirestoreConnection();
        setConnectionStatus(isConnected ? 'online' : 'offline');
      };
      
      checkStatus();
      const interval = setInterval(checkStatus, 30000); // Checa a cada 30s
      return () => clearInterval(interval);
    }
  }, [isOpen]);

  const loadInitialData = async () => {
    setLoading(true);
    setDbError(false);
    try {
      const db = getFirebaseDB();
      if (!db) {
        setDbError(true);
        setLoading(false);
        return;
      }

      const [info, leadsData, servicesData, categoriesData, ticketsData] = await Promise.all([
        getBusinessInfo().catch(() => null),
        (activeTab === 'leads' || activeTab === 'dashboard') ? fetchLeads().catch(() => []) : Promise.resolve([]),
        (activeTab === 'services' || activeTab === 'dashboard') ? fetchServices().catch(() => []) : Promise.resolve([]),
        (activeTab === 'services' || activeTab === 'dashboard') ? fetchCategories().catch(() => []) : Promise.resolve([]),
        (activeTab === 'tickets' || activeTab === 'dashboard') ? fetchClientTickets().catch(() => []) : Promise.resolve([])
      ]);

      if (info) setBusinessInfo(prev => ({ ...prev, ...info }));
      if (leadsData) setLeads(leadsData);
      if (servicesData) setServices(mergeServicesWithDefaults(servicesData));
      if (categoriesData) setCategories(categoriesData);
      if (ticketsData) setClientTickets(ticketsData);

    } catch (e) {
      console.error("Erro no carregamento administrativo:", e);
      setDbError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTicketStatus = async (id: string, status: string) => {
    await updateClientTicketStatus(id, status);
    loadInitialData();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError('');
    
    try {
      const isValid = await checkAdminAuth(username, password);
      
      if (isValid) {
        setIsAuthenticated(true);
        localStorage.setItem('admin_session', 'active');
      } else {
        setAuthError('Usuário ou senha inválidos.');
      }
    } catch (error) {
       setAuthError('Erro ao verificar credenciais.');
    } finally {
       setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setAuthError('');
    try {
      const firebaseUser = await signInWithGoogle();
      if (firebaseUser) {
        const allowed = await getAuthorizedEmails();
        setAuthorizedEmails(allowed);
        if (allowed.includes(firebaseUser.email || '')) {
          setIsAuthenticated(true);
          localStorage.setItem('admin_session', 'active');
        } else {
          setAuthError('Este e-mail Google não tem permissão de acesso.');
          await logout();
        }
      }
    } catch (error: any) {
      setAuthError(error.message || 'Erro ao entrar com Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmail = async () => {
    if (!newAuthEmail.trim() || !newAuthEmail.includes('@')) {
      alert("Por favor, insira um e-mail válido.");
      return;
    }
    
    setAuthEmailSaving(true);
    const updatedEmails = [...authorizedEmails, newAuthEmail.trim().toLowerCase()];
    const success = await saveAuthorizedEmails(updatedEmails);
    
    if (success) {
      setAuthorizedEmails(updatedEmails);
      setNewAuthEmail('');
    } else {
      alert("Erro ao salvar e-mail.");
    }
    setAuthEmailSaving(false);
  };

  const handleRemoveEmail = async (emailToRemove: string) => {
    if (emailToRemove === user?.email) {
      alert("Você não pode remover seu próprio e-mail enquanto está logado.");
      return;
    }
    
    if (confirm(`Deseja remover o acesso de ${emailToRemove}?`)) {
      setAuthEmailSaving(true);
      const updatedEmails = authorizedEmails.filter(e => e !== emailToRemove);
      const success = await saveAuthorizedEmails(updatedEmails);
      if (success) {
        setAuthorizedEmails(updatedEmails);
      }
      setAuthEmailSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    setIsAuthenticated(false);
    localStorage.removeItem('admin_session');
    setUsername('');
    setPassword('');
  };

  const openNewServiceModal = () => {
    setEditingService({
      title: '',
      description: '',
      iconName: 'Briefcase',
      iconCustomUrl: '',
      slug: '',
      subtitle: '',
      longDescription: '',
      heroImageUrl: '',
      categoryId: '',
      benefitsText: '',
      targetPestsText: ''
    });
    setIsServiceModalOpen(true);
  };

  const openEditServiceModal = (service: ServiceItem) => {
    setEditingService({
      ...service,
      slug: service.slug || getServiceSlug(service),
      subtitle: service.subtitle || '',
      longDescription: service.longDescription || '',
      heroImageUrl: service.heroImageUrl || '',
      categoryId: service.categoryId || '',
      benefitsText: Array.isArray(service.benefits) ? service.benefits.join('\n') : '',
      targetPestsText: Array.isArray(service.targetPests) ? service.targetPests.join(', ') : ''
    });
    setIsServiceModalOpen(true);
  };

  const handleCopyServiceLink = async (service: ServiceItem) => {
    const slug = getServiceSlug(service);
    const fullUrl = getFullServiceShareUrl(slug);
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedServiceId(service.id);
      setTimeout(() => setCopiedServiceId(null), 2200);
    } catch {
      setServiceFeedback({ message: `Link da subpágina: ${fullUrl}`, slug });
    }
  };

  const handleServiceHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadingServiceHero(true);
      const file = e.target.files[0];
      const path = `services/${Date.now()}_${file.name}`;
      const url = await uploadImage(file, path);
      if (url) {
        setEditingService((prev: any) => ({ ...prev, heroImageUrl: url }));
      }
      setUploadingServiceHero(false);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService?.title?.trim()) return;
    setLoading(true);
    try {
      const normalizedSlug = slugifyService(editingService.slug?.trim() || editingService.title);
      const benefits = (editingService.benefitsText || '')
        .split('\n')
        .map((line: string) => line.trim())
        .filter(Boolean);
      const targetPests = (editingService.targetPestsText || '')
        .split(',')
        .map((item: string) => item.trim())
        .filter(Boolean);

      // Garante sincronia com a coleção de categorias ao criar uma nova opção
      let resolvedCategoryId = editingService.categoryId || '';
      if (!resolvedCategoryId) {
        const matchedCategory = categories.find(
          c => slugifyService(c.name) === slugifyService(editingService.title)
        );
        if (matchedCategory) {
          resolvedCategoryId = matchedCategory.id;
        } else {
          const createdCategoryId = await saveCategory({ name: editingService.title.trim() });
          if (createdCategoryId) resolvedCategoryId = createdCategoryId;
        }
      }

      const payload: Record<string, any> = {
        id: editingService.id,
        title: editingService.title.trim(),
        description: editingService.description.trim(),
        slug: normalizedSlug,
        iconName: editingService.iconName || 'Briefcase',
        iconCustomUrl: editingService.iconCustomUrl?.trim() || '',
        subtitle: editingService.subtitle?.trim() || '',
        longDescription: editingService.longDescription?.trim() || '',
        heroImageUrl: editingService.heroImageUrl?.trim() || '',
        categoryId: resolvedCategoryId,
        benefits,
        targetPests
      };

      await saveService(payload);
      await loadInitialData();
      onServicesUpdated?.();
      setIsServiceModalOpen(false);
      setEditingService(null);
      setServiceFeedback({
        message: `Página "${payload.title}" publicada automaticamente em /servico/${normalizedSlug}`,
        slug: normalizedSlug
      });
    } catch (err) {
      setServiceFeedback({ message: 'Erro ao salvar serviço. Verifique sua conexão e tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLeadStatus = async (id: string, status: string) => {
    setLoading(true);
    try {
      await updateLeadStatus(id, status);
      await loadInitialData();
    } catch (err) {
      alert("Erro ao atualizar status do lead.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este serviço?")) {
      setLoading(true);
      try {
        await deleteService(id);
        await loadInitialData();
      } catch (err) {
        alert("Erro ao excluir serviço.");
      } finally {
        setLoading(false);
      }
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSaveSuccess(false);
    try {
      // Inclui a imagem do hero atual no payload de salvamento
      const dataToSave = {
        ...businessInfo,
        hero_image_url: currentHeroImage // Passa o array ou string atual
      };
      
      await saveBusinessInfo(dataToSave);
      if (onUpdateBusinessInfo) onUpdateBusinessInfo(businessInfo);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert("Erro ao salvar no banco de dados.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadingLogo(true);
      const file = e.target.files[0];
      const path = `logos/${Date.now()}_${file.name}`;
      const url = await uploadImage(file, path);
      
      if (url) {
        setBusinessInfo(prev => ({ ...prev, logoUrl: url }));
      } else {
        alert("Erro no upload. Verifique as permissões de CORS no Firebase Storage.");
      }
      setUploadingLogo(false);
    }
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadingFavicon(true);
      const file = e.target.files[0];
      const path = `favicons/${Date.now()}_${file.name}`;
      const url = await uploadImage(file, path);

      if (url) {
        setBusinessInfo(prev => ({ ...prev, faviconUrl: url }));
      } else {
        alert("Erro no upload. Verifique as permissões de CORS no Firebase Storage.");
      }
      setUploadingFavicon(false);
    }
  };

  const handleHeroUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadingHero(true);
      const file = e.target.files[0];
      const path = `banners/${Date.now()}_${file.name}`;
      const url = await uploadImage(file, path);
      
      if (url) {
        // Se já for array, adiciona. Se for string, converte pra array e adiciona.
        const currentImages = Array.isArray(currentHeroImage) ? currentHeroImage : [currentHeroImage];
        // Limita a 5 imagens
        if (currentImages.length >= 5) {
            alert("Limite de 5 imagens atingido. Remova uma para adicionar outra.");
            setUploadingHero(false);
            return;
        }
        const newImages = [...currentImages, url];
        onUpdateHeroImage(newImages);
        // Opcional: Salvar a URL do banner no Firestore se houver uma coleção para isso
        // await saveBannerSettings({ hero_image_url: newImages }); 
      } else {
        alert("Erro no upload. Verifique as permissões de CORS no Firebase Storage.");
      }
      setUploadingHero(false);
    }
  };

  const removeHeroImage = (indexToRemove: number) => {
    const currentImages = Array.isArray(currentHeroImage) ? currentHeroImage : [currentHeroImage];
    const newImages = currentImages.filter((_, index) => index !== indexToRemove);
    // Se ficar vazio, coloca uma imagem padrão ou deixa array vazio (mas Hero precisa tratar)
    onUpdateHeroImage(newImages.length > 0 ? newImages : ["https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=1974&auto=format&fit=crop"]);
  };

  const handleAddHeroUrl = () => {
    if (!heroUrlInput.trim()) return;
    
    const currentImages = Array.isArray(currentHeroImage) ? currentHeroImage : [currentHeroImage];
    if (currentImages.length >= 5) {
        alert("Limite de 5 imagens atingido. Remova uma para adicionar outra.");
        return;
    }
    
    const newImages = [...currentImages, heroUrlInput.trim()];
    onUpdateHeroImage(newImages);
    setHeroUrlInput('');
  };

  const handleAboutImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadingAboutImage(true);
      const file = e.target.files[0];
      const path = `about/${Date.now()}_${file.name}`;
      const url = await uploadImage(file, path);
      
      if (url) {
        setBusinessInfo(prev => ({ ...prev, aboutImageUrl: url }));
      } else {
        alert("Erro no upload. Verifique as permissões de CORS no Firebase Storage.");
      }
      setUploadingAboutImage(false);
    }
  };

  const handleRegionsImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setUploadingRegionsImage(true);
      const file = e.target.files[0];
      const path = `regions/${Date.now()}_${file.name}`;
      const url = await uploadImage(file, path);
      
      if (url) {
        setBusinessInfo(prev => ({ ...prev, regionsImageUrl: url }));
      } else {
        alert("Erro no upload. Verifique as permissões de CORS no Firebase Storage.");
      }
      setUploadingRegionsImage(false);
    }
  };

  const handleChangePassword = async () => {
      setPasswordError('');
      setPasswordSuccess('');

      if (newPassword !== confirmPassword) {
          setPasswordError("As senhas não coincidem.");
          return;
      }
      if (newPassword.length < 4) {
          setPasswordError("A senha deve ter pelo menos 4 caracteres.");
          return;
      }
      
      setLoading(true);
      const success = await updateAdminPassword(newPassword);
      if (success) {
          setPasswordSuccess("Senha atualizada com sucesso! Use a nova senha no próximo login.");
          setNewPassword('');
          setConfirmPassword('');
      } else {
          setPasswordError("Erro ao atualizar senha. Tente novamente.");
      }
      setLoading(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-6xl h-full md:h-[85vh] md:rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row overflow-hidden animate-fade-in border border-white/20">
        
        {!isAuthenticated ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-white p-8 relative overflow-hidden">
            {/* Background pattern */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-green/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-blue/5 rounded-full blur-3xl -ml-32 -mb-32"></div>
            
            <div className="w-full max-w-md relative z-10">
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-brand-blue rounded-3xl flex items-center justify-center mx-auto mb-6 text-brand-green shadow-xl shadow-brand-blue/20">
                  <Lock size={32} />
                </div>
                <h2 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Painel de Controle</h2>
                <p className="text-slate-400 text-sm font-bold uppercase tracking-widest mt-2">Acesso Restrito - Ambiental</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-green transition-colors">
                    <User size={18} />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Usuário" 
                    autoComplete="username"
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                    value={username} 
                    onChange={e => setUsername(e.target.value)} 
                  />
                </div>
                
                <div className="relative group">
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-green transition-colors">
                    <Key size={18} />
                  </div>
                  <input 
                    type="password" 
                    placeholder="Senha" 
                    autoComplete="current-password"
                    className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                  />
                </div>

                {authError && (
                  <div className="bg-red-50 text-red-500 p-4 rounded-xl flex items-center gap-3 animate-fade-in border border-red-100">
                    <AlertTriangle size={18} />
                    <span className="text-xs font-black uppercase tracking-widest">{authError}</span>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full py-5 bg-brand-blue text-white font-black rounded-2xl uppercase tracking-widest text-[11px] hover:bg-brand-dark transition-all shadow-lg flex items-center justify-center gap-3 disabled:opacity-70"
                >
                  {loading ? <Loader2 size={18} className="animate-spin" /> : 'Entrar no Sistema'}
                </button>

                <div className="relative flex items-center justify-center py-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-100"></div>
                  </div>
                  <span className="relative px-4 bg-white text-[9px] font-black text-slate-400 uppercase tracking-widest">Ou</span>
                </div>

                <button 
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full py-5 bg-white border border-slate-200 text-slate-700 font-black rounded-2xl uppercase tracking-widest text-[11px] hover:bg-slate-50 transition-all shadow-sm flex items-center justify-center gap-3 disabled:opacity-70"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
                  Entrar com Google
                </button>
              </form>
              
              <button 
                onClick={onClose} 
                className="w-full mt-6 py-4 text-slate-400 font-black text-[10px] uppercase tracking-[0.2em] hover:text-slate-600 transition-colors"
              >
                Voltar ao site
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Sidebar */}
            <div className="w-full md:w-72 bg-brand-blue text-white p-8 flex flex-col shrink-0 border-r border-white/5">
              <div className="mb-12 flex items-center gap-4">
                <div className="bg-brand-green/20 p-2 rounded-xl text-brand-green">
                  <Flame size={20} />
                </div>
                <h3 className="font-black text-lg uppercase tracking-tighter text-white">Ambiental</h3>
              </div>
              
              <nav className="flex-1 space-y-2">
                {[
                  { id: 'dashboard', icon: LayoutDashboard, label: 'Resumo' },
                  { id: 'leads', icon: Inbox, label: 'Leads de Orçamentos' },
                  { id: 'tickets', icon: MessageSquare, label: 'Chamados de Clientes' },
                  { id: 'services', icon: Flame, label: 'Serviços' },
                  { id: 'contact', icon: Phone, label: 'Informações do Site' }
                ].map((item) => (
                  <button 
                    key={item.id} 
                    onClick={() => setActiveTab(item.id as Tab)} 
                    className={`w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest ${
                      activeTab === item.id 
                      ? 'bg-brand-green text-white shadow-lg shadow-brand-green/20' 
                      : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <item.icon size={18} /> {item.label}
                  </button>
                ))}
              </nav>

              <div className="mt-10 pt-8 border-t border-white/5 space-y-4">
                <div className="flex items-center gap-3 px-4">
                  {user ? (
                    <img src={user.photoURL || ''} alt="Avatar" className="w-8 h-8 rounded-full border border-brand-green/30" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold">AD</div>
                  )}
                  <div className="overflow-hidden">
                    <p className="text-[10px] font-black uppercase tracking-widest truncate">{user ? user.displayName : 'Administrador'}</p>
                    <p className="text-[9px] text-slate-500 font-bold uppercase truncate">{user ? user.email : 'admin@ambiental.com'}</p>
                  </div>
                </div>
                <button 
                  onClick={handleLogout} 
                  className="w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-red-400 hover:bg-red-400/10 transition-all font-black text-[10px] uppercase tracking-widest"
                >
                  <LogOut size={18} /> Sair
                </button>
                <div className={`text-[9px] font-black uppercase tracking-widest text-center flex items-center justify-center gap-2 ${connectionStatus === 'online' ? 'text-brand-green' : 'text-red-500'}`}>
                  <div className={`w-2 h-2 rounded-full ${connectionStatus === 'online' ? 'bg-brand-green' : 'bg-red-500'} animate-pulse`}></div>
                  {connectionStatus === 'online' ? 'Sistema Online' : 'Sistema Offline'}
                </div>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 bg-slate-50 overflow-y-auto p-8 md:p-12 relative">
              <button 
                onClick={onClose} 
                className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 transition-colors p-2 hover:bg-slate-200 rounded-full"
              >
                <X size={24} />
              </button>

              {dbError ? (
                <div className="flex flex-col items-center justify-center h-full text-center max-w-md mx-auto">
                  <div className="bg-red-100 p-6 rounded-full text-red-600 mb-6">
                    <AlertTriangle size={48} />
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">Erro de Conexão</h2>
                  <p className="text-slate-500 mt-4 font-medium leading-relaxed">
                    O serviço de banco de dados (Firestore) não está disponível ou há um conflito de versões carregadas.
                  </p>
                  <div className="mt-8 bg-white p-4 rounded-2xl border border-red-50 text-[10px] font-mono text-left w-full overflow-hidden text-red-400">
                    Status: FAILED_PRECONDITION (Service firestore is not available)
                  </div>
                  <button 
                    onClick={loadInitialData} 
                    className="mt-8 px-10 py-4 bg-brand-blue text-white rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-brand-dark transition-all shadow-xl"
                  >
                    Tentar Novamente
                  </button>
                </div>
              ) : (
                <div className="animate-fade-in h-full">
                  <div className="flex items-center justify-between mb-12">
                    <div>
                      <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter">
                        {activeTab === 'dashboard'
                          ? 'Início'
                          : activeTab === 'leads'
                          ? 'Orçamentos'
                          : activeTab === 'tickets'
                          ? 'Chamados'
                          : activeTab === 'services'
                          ? 'Serviços & Subpáginas'
                          : 'Configurações'}
                      </h1>
                      <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">
                        {activeTab === 'dashboard'
                          ? 'Visão geral do sistema'
                          : activeTab === 'leads'
                          ? 'Gestão de solicitações'
                          : activeTab === 'tickets'
                          ? 'Atendimento do aplicativo do cliente'
                          : activeTab === 'services'
                          ? 'Cada categoria cadastrada gera uma subpágina automática no site'
                          : 'Dados exibidos no site'}
                      </p>
                    </div>
                    
                    {loading && (
                      <div className="flex items-center gap-3 text-brand-green font-black text-[10px] uppercase tracking-widest">
                        <Loader2 className="animate-spin" size={16} /> Carregando...
                      </div>
                    )}
                  </div>

                  {activeTab === 'dashboard' && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
                       <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Total de Leads</p>
                          <div className="flex items-end justify-between">
                            <h4 className="text-4xl font-black text-brand-blue">{leads.length}</h4>
                            <Inbox size={24} className="text-slate-200" />
                          </div>
                       </div>
                       <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Aguardando</p>
                          <div className="flex items-end justify-between">
                            <h4 className="text-4xl font-black text-yellow-500">{leads.filter(l => l.status !== 'atendido').length}</h4>
                            <Clock size={24} className="text-yellow-100" />
                          </div>
                       </div>
                       <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Atendidos</p>
                          <div className="flex items-end justify-between">
                            <h4 className="text-4xl font-black text-brand-green">{leads.filter(l => l.status === 'atendido').length}</h4>
                            <CheckCircle2 size={24} className="text-brand-green/20" />
                          </div>
                       </div>
                       <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Serviços Ativos</p>
                          <div className="flex items-end justify-between">
                            <h4 className="text-4xl font-black text-brand-blue">{services.length}</h4>
                            <Flame size={24} className="text-slate-200" />
                          </div>
                       </div>
                    </div>
                  )}

                  {activeTab === 'leads' && (
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Status / Cliente</th>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Problema</th>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Data</th>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Ações</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {leads.length > 0 ? leads.map(l => (
                              <tr key={l.id} className={`hover:bg-slate-50/50 transition-all group ${l.status === 'atendido' ? 'opacity-60' : ''}`}>
                                <td className="px-10 py-6">
                                  <div className="flex items-start gap-4">
                                    <div className={`w-2 h-12 rounded-full flex-shrink-0 ${l.status === 'atendido' ? 'bg-brand-green' : 'bg-yellow-400'}`} />
                                    <div>
                                      <div className="font-bold text-slate-900">{l.nome}</div>
                                      <div className="text-[10px] text-brand-green font-black uppercase tracking-widest mt-1 flex items-center gap-1">
                                        <Phone size={10} /> {l.telefone}
                                      </div>
                                      <div className={`text-[8px] font-black uppercase tracking-[0.2em] mt-2 px-2 py-0.5 rounded-md inline-block ${l.status === 'atendido' ? 'bg-brand-green/10 text-brand-green' : 'bg-yellow-100 text-yellow-600'}`}>
                                        {l.status === 'atendido' ? 'Atendido' : 'Aguardando'}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-10 py-6">
                                  <span className="px-4 py-1.5 bg-slate-100 rounded-full text-[10px] font-black text-slate-600 uppercase tracking-widest">
                                    {l.praga || 'Não especificado'}
                                  </span>
                                  {l.detalhes && (
                                    <p className="text-xs text-slate-400 mt-2 line-clamp-1 max-w-[300px]">
                                      {l.detalhes}
                                    </p>
                                  )}
                                </td>
                                <td className="px-10 py-6">
                                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                    {l.created_at ? new Intl.DateTimeFormat('pt-BR', {
                                      day: '2-digit',
                                      month: '2-digit',
                                      year: 'numeric',
                                      hour: '2-digit',
                                      minute: '2-digit'
                                    }).format(new Date(l.created_at)) : '---'}
                                  </span>
                                </td>
                                <td className="px-10 py-6 text-right">
                                  <div className="flex justify-end gap-2">
                                    {l.status !== 'atendido' ? (
                                      <button 
                                        onClick={() => handleUpdateLeadStatus(l.id, 'atendido')}
                                        className="p-3 text-brand-green hover:bg-brand-green/10 rounded-2xl transition-all shadow-sm flex items-center justify-center"
                                        title="Marcar como Atendido"
                                      >
                                        <Check size={18} />
                                      </button>
                                    ) : (
                                      <button 
                                        onClick={() => handleUpdateLeadStatus(l.id, 'novo')}
                                        className="p-3 text-slate-400 hover:bg-slate-100 rounded-2xl transition-all"
                                        title="Desmarcar Atendimento"
                                      >
                                        <Clock size={18} />
                                      </button>
                                    )}
                                    <button 
                                      onClick={() => setSelectedLead(l)}
                                      className="p-3 text-brand-blue hover:bg-brand-blue/5 rounded-2xl transition-all"
                                      title="Ver Detalhes Completos"
                                    >
                                      <PlusCircle size={18} />
                                    </button>
                                    <button 
                                      onClick={() => deleteLead(l.id).then(loadInitialData)} 
                                      className="p-3 text-red-400 hover:bg-red-50 hover:text-red-600 rounded-2xl transition-all"
                                      title="Excluir Lead"
                                    >
                                      <Trash2 size={18} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )) : (
                              <tr>
                                <td colSpan={3} className="px-10 py-24 text-center">
                                  <Inbox size={48} className="mx-auto text-slate-200 mb-4" />
                                  <p className="font-black text-slate-300 uppercase tracking-[0.2em] text-xs">Caixa de entrada vazia</p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeTab === 'tickets' && (
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                      <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                        <div>
                          <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight">Chamados Abertos por Clientes</h3>
                          <p className="text-xs text-slate-400 mt-1">Gerencie solicitações de serviços e assistência técnica enviadas pelo app do cliente.</p>
                        </div>
                        <span className="bg-brand-green/10 text-brand-green px-4 py-2 rounded-2xl text-xs font-black uppercase tracking-wider">
                          {clientTickets.length} Chamados
                        </span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Cliente / Contato</th>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Serviço / Assunto</th>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</th>
                              <th className="px-10 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Alterar Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {clientTickets.length > 0 ? clientTickets.map(t => (
                              <tr key={t.id} className="hover:bg-slate-50/50 transition-all">
                                <td className="px-10 py-6">
                                  <div className="font-bold text-slate-900">{t.name}</div>
                                  <div className="text-xs text-slate-500">{t.email}</div>
                                  <div className="text-[10px] text-brand-green font-black uppercase tracking-widest mt-1">{t.phone}</div>
                                </td>
                                <td className="px-10 py-6">
                                  <span className="px-3 py-1 bg-brand-green/10 text-brand-green rounded-full text-[10px] font-black uppercase tracking-wider inline-block mb-1">
                                    {t.serviceType}
                                  </span>
                                  <div className="font-black text-slate-900 text-sm mt-1">{t.subject}</div>
                                  <p className="text-xs text-slate-500 mt-1 max-w-sm">{t.description}</p>
                                </td>
                                <td className="px-10 py-6">
                                  <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                    t.status === 'Aberto' ? 'bg-amber-100 text-amber-800' :
                                    t.status === 'Em Andamento' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                                  }`}>
                                    {t.status || 'Aberto'}
                                  </span>
                                </td>
                                <td className="px-10 py-6 text-right">
                                  <div className="flex justify-end gap-2">
                                    <button 
                                      onClick={() => handleUpdateTicketStatus(t.id, 'Aberto')}
                                      className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors ${t.status === 'Aberto' ? 'bg-amber-500 text-white' : 'bg-slate-100 text-slate-600'}`}
                                    >
                                      Aberto
                                    </button>
                                    <button 
                                      onClick={() => handleUpdateTicketStatus(t.id, 'Em Andamento')}
                                      className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors ${t.status === 'Em Andamento' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                                    >
                                      Em Andamento
                                    </button>
                                    <button 
                                      onClick={() => handleUpdateTicketStatus(t.id, 'Concluído')}
                                      className={`px-3 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors ${t.status === 'Concluído' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}
                                    >
                                      Concluído
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            )) : (
                              <tr>
                                <td colSpan={4} className="px-10 py-24 text-center">
                                  <MessageSquare size={48} className="mx-auto text-slate-200 mb-4" />
                                  <p className="font-black text-slate-300 uppercase tracking-[0.2em] text-xs">Nenhum chamado de cliente cadastrado</p>
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {activeTab === 'services' && (
                    <div className="space-y-8 animate-fade-in">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter">
                            Gestão de Categorias e Subpáginas ({services.length})
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">
                            Ao criar uma nova categoria aqui, uma página exclusiva com endereço próprio e formulário pré-preenchido é gerada automaticamente.
                          </p>
                        </div>
                        <button 
                          onClick={openNewServiceModal}
                          className="px-6 py-3.5 bg-brand-green text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-dark transition-all flex items-center gap-2 shadow-lg shadow-brand-green/20 shrink-0"
                        >
                          <Plus size={16} /> Nova Categoria / Página
                        </button>
                      </div>

                      {serviceFeedback && (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="flex items-center gap-3 text-emerald-800 text-xs font-bold">
                            <CheckCircle2 size={18} className="text-brand-green shrink-0" />
                            <span>{serviceFeedback.message}</span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            {serviceFeedback.slug && onOpenServicePage && (
                              <button
                                type="button"
                                onClick={() => onOpenServicePage(serviceFeedback.slug!)}
                                className="px-4 py-2 bg-brand-green text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-dark transition-colors flex items-center gap-1.5"
                              >
                                <ExternalLink size={13} /> Abrir Página
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setServiceFeedback(null)}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-100 rounded-lg"
                              aria-label="Fechar aviso"
                            >
                              <X size={15} />
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {services.map(service => {
                          const slug = getServiceSlug(service);
                          const routePath = getServiceRoutePath(slug);
                          const isCopied = copiedServiceId === service.id;
                          return (
                            <div key={service.id} className="bg-white p-7 rounded-[2rem] border border-slate-200/80 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                              <div>
                                <div className="flex items-start justify-between gap-2 mb-2">
                                  <h4 className="text-lg font-black text-brand-blue uppercase tracking-tight leading-snug">
                                    {service.title}
                                  </h4>
                                  {service.isDefaultFallback && (
                                    <span className="text-[9px] font-black uppercase tracking-widest text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md shrink-0">
                                      Padrão
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5 text-[11px] font-mono text-brand-green bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 mb-4 truncate">
                                  <Globe size={12} className="shrink-0" />
                                  <span className="truncate">{routePath}</span>
                                </div>

                                <p className="text-xs text-slate-500 line-clamp-3 mb-6 font-medium leading-relaxed">
                                  {stripMarkdownBold(service.description)}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (onOpenServicePage) {
                                        onOpenServicePage(slug);
                                      } else {
                                        window.history.pushState({ serviceSlug: slug }, '', routePath);
                                        window.dispatchEvent(new PopStateEvent('popstate'));
                                      }
                                    }}
                                    className="px-3 py-2 bg-brand-green/10 text-brand-green hover:bg-brand-green hover:text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                                    title="Visualizar Subpágina"
                                  >
                                    <ExternalLink size={13} /> Ver Página
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleCopyServiceLink(service)}
                                    className="px-3 py-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
                                    title="Copiar Link da Subpágina"
                                  >
                                    {isCopied ? <Check size={13} className="text-brand-green" /> : <Copy size={13} />}
                                    {isCopied ? 'Copiado' : 'Link'}
                                  </button>
                                </div>

                                <div className="flex items-center gap-1">
                                  <button 
                                    onClick={() => openEditServiceModal(service)}
                                    className="p-2.5 text-brand-blue hover:bg-brand-blue/5 rounded-xl transition-all"
                                    title="Editar Categoria e Subpágina"
                                  >
                                    <Pencil size={16} />
                                  </button>
                                  {!service.isDefaultFallback && (
                                    <button 
                                      onClick={() => handleDeleteService(service.id)}
                                      className="p-2.5 text-red-400 hover:bg-red-50 rounded-xl transition-all"
                                      title="Excluir"
                                    >
                                      <Trash2 size={16} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {services.length === 0 && (
                          <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                            <Flame size={48} className="mx-auto text-slate-100 mb-4" />
                            <p className="font-black text-slate-300 uppercase tracking-widest text-xs">Nenhum serviço cadastrado.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {activeTab === 'contact' && (
                    <>
                    <form onSubmit={handleSaveInfo} className="bg-white p-10 md:p-14 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-10 max-w-4xl">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                        <div className="space-y-4">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">WhatsApp (Botão Flutuante)</label>
                          <input 
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                            value={businessInfo.whatsapp} 
                            onChange={e => setBusinessInfo({...businessInfo, whatsapp: e.target.value})} 
                            placeholder="(XX) 9XXXX-XXXX"
                          />
                        </div>
                        <div className="space-y-4">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Telefone Fixo (Rodapé)</label>
                          <input 
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                            value={businessInfo.fixedPhone || ''} 
                            onChange={e => setBusinessInfo({...businessInfo, fixedPhone: e.target.value})} 
                            placeholder="(XX) XXXX-XXXX"
                          />
                        </div>
                        <div className="space-y-4 md:col-span-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Público</label>
                          <input 
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                            value={businessInfo.email} 
                            onChange={e => setBusinessInfo({...businessInfo, email: e.target.value})} 
                          />
                        </div>
                        <div className="space-y-4 md:col-span-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Endereço Completo</label>
                          <input 
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                            value={businessInfo.address} 
                            onChange={e => setBusinessInfo({...businessInfo, address: e.target.value})} 
                            placeholder="Rua, Número - Bairro, Cidade (UF)"
                          />
                        </div>
                        <div className="space-y-4 md:col-span-2 pt-6 border-t border-slate-50">
                          <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter mb-2">Redes Sociais</h3>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-4">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Instagram (Link ou @)</label>
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                                value={businessInfo.instagram} 
                                onChange={e => setBusinessInfo({...businessInfo, instagram: e.target.value})} 
                                placeholder="@seuinstagram"
                              />
                            </div>
                            <div className="space-y-4">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Facebook (Link)</label>
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                                value={businessInfo.facebook || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, facebook: e.target.value})} 
                                placeholder="https://facebook.com/..."
                              />
                            </div>
                            <div className="space-y-4">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">LinkedIn (Link)</label>
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                                value={businessInfo.linkedin || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, linkedin: e.target.value})} 
                                placeholder="https://linkedin.com/..."
                              />
                            </div>
                          </div>
                        </div>
                        <div className="space-y-4 md:col-span-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Logomarca (Topo e Rodapé)</label>
                          <div className="flex gap-4 items-center">
                            <div className="flex-1 relative">
                                <input 
                                  type="file" 
                                  accept="image/*"
                                  onChange={handleLogoUpload}
                                  className="hidden"
                                  id="logo-upload"
                                  disabled={uploadingLogo}
                                />
                                <label 
                                  htmlFor="logo-upload"
                                  className={`w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 cursor-pointer hover:border-brand-green hover:bg-brand-green/5 transition-all group ${uploadingLogo ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                  {uploadingLogo ? (
                                    <Loader2 size={20} className="animate-spin text-brand-green" />
                                  ) : (
                                    <ImageIcon size={20} className="text-slate-400 group-hover:text-brand-green" />
                                  )}
                                  <span className="text-xs font-bold text-slate-500 group-hover:text-brand-green uppercase tracking-widest">
                                    {uploadingLogo ? 'Enviando...' : 'Upload da Logo'}
                                  </span>
                                </label>
                            </div>
                            
                            <div className="flex-[2]">
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-xs" 
                                value={businessInfo.logoUrl || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, logoUrl: e.target.value})} 
                                placeholder="Ou cole a URL da imagem aqui..."
                              />
                            </div>

                            {businessInfo.logoUrl && (
                              <div className="w-20 h-20 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center p-2 relative group">
                                <img src={businessInfo.logoUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
                                <button 
                                  type="button"
                                  onClick={() => setBusinessInfo({...businessInfo, logoUrl: ''})}
                                  className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                >
                                  <X size={12} />
                                </button>
                              </div>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-400 ml-1">Recomendado: Imagem PNG com fundo transparente. Também é usada automaticamente como Favicon caso nenhum ícone específico seja enviado abaixo.</p>
                        </div>

                        <div className="space-y-4 md:col-span-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Favicon (Ícone da Aba e URL - Opcional)</label>
                          <div className="flex gap-4 items-center">
                            <div className="flex-1 relative">
                                <input 
                                  type="file" 
                                  accept="image/*" 
                                  onChange={handleFaviconUpload}
                                  className="hidden"
                                  id="favicon-upload"
                                  disabled={uploadingFavicon}
                                />
                                <label 
                                  htmlFor="favicon-upload"
                                  className={`w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 cursor-pointer hover:border-brand-green hover:bg-brand-green/5 transition-all group ${uploadingFavicon ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                  {uploadingFavicon ? (
                                    <Loader2 size={20} className="animate-spin text-brand-green" />
                                  ) : (
                                    <ImageIcon size={20} className="text-slate-400 group-hover:text-brand-green" />
                                  )}
                                  <span className="text-xs font-bold text-slate-500 group-hover:text-brand-green uppercase tracking-widest">
                                    {uploadingFavicon ? 'Enviando...' : 'Upload do Favicon'}
                                  </span>
                                </label>
                            </div>
                            
                            <div className="flex-[2]">
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-xs" 
                                value={businessInfo.faviconUrl || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, faviconUrl: e.target.value})} 
                                placeholder="Deixe vazio para usar a logomarca padrão da empresa..."
                              />
                            </div>

                            <div className="w-16 h-16 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center p-2 relative group shrink-0">
                              <img src={businessInfo.faviconUrl || '/favicon-32x32.png'} alt="Favicon Preview" className="w-8 h-8 object-contain" />
                              {businessInfo.faviconUrl && (
                                <button 
                                  type="button"
                                  onClick={() => setBusinessInfo({...businessInfo, faviconUrl: ''})}
                                  className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-400 ml-1">Atualmente configurado com o ícone da logomarca da Ambiental. Se desejar trocar no futuro, faça upload de uma imagem quadrada (PNG/ICO).</p>
                        </div>

                        <div className="space-y-4 md:col-span-2 pt-6 border-t border-slate-50">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Título do Banner (Use * para cor verde)</label>
                          <textarea 
                            rows={3}
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-lg" 
                            value={businessInfo.heroTitle || ''} 
                            onChange={e => setBusinessInfo({...businessInfo, heroTitle: e.target.value})} 
                            placeholder="Ex: Proteção invisível, *segurança total* para seu ambiente."
                          />
                          <p className="text-[10px] text-slate-400 ml-1">
                            Dica: Coloque o texto que deseja destacar em verde entre asteriscos. Ex: *texto verde*
                          </p>
                        </div>

                        <div className="space-y-4 md:col-span-2 pt-6 border-t border-slate-50">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Banner Principal (Carrossel - Máx 5)</label>
                          <div className="flex flex-col gap-4">
                            <div className="flex gap-4 items-center">
                                <div className="flex-1 relative">
                                    <input 
                                      type="file" 
                                      accept="image/*"
                                      onChange={handleHeroUpload}
                                      className="hidden"
                                      id="hero-upload"
                                      disabled={uploadingHero}
                                    />
                                    <label 
                                      htmlFor="hero-upload"
                                      className={`w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 cursor-pointer hover:border-brand-green hover:bg-brand-green/5 transition-all group ${uploadingHero ? 'opacity-50 cursor-not-allowed' : ''}`}
                                    >
                                      {uploadingHero ? (
                                        <Loader2 size={20} className="animate-spin text-brand-green" />
                                      ) : (
                                        <ImageIcon size={20} className="text-slate-400 group-hover:text-brand-green" />
                                      )}
                                      <span className="text-xs font-bold text-slate-500 group-hover:text-brand-green uppercase tracking-widest">
                                        {uploadingHero ? 'Enviando...' : 'Upload'}
                                      </span>
                                    </label>
                                </div>
                                <div className="flex-[2] flex gap-2">
                                  <input 
                                    className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-xs" 
                                    value={heroUrlInput} 
                                    onChange={e => setHeroUrlInput(e.target.value)} 
                                    placeholder="Ou cole a URL da imagem..."
                                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddHeroUrl())}
                                  />
                                  <button
                                    type="button"
                                    onClick={handleAddHeroUrl}
                                    className="px-6 py-4 bg-brand-blue text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-dark transition-all"
                                  >
                                    Adicionar
                                  </button>
                                </div>
                            </div>
                            
                            <div className="flex flex-wrap gap-4 mt-2">
                              {(Array.isArray(currentHeroImage) ? currentHeroImage : [currentHeroImage]).map((img, idx) => (
                                <div key={idx} className="w-32 h-20 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center overflow-hidden relative group shadow-sm">
                                  <img src={img} alt={`Hero Preview ${idx}`} className="w-full h-full object-cover" />
                                  <button 
                                    type="button"
                                    onClick={() => removeHeroImage(idx)}
                                    className="absolute top-1 right-1 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-all z-10"
                                    title="Remover imagem"
                                  >
                                    <X size={14} />
                                  </button>
                                  <div className="absolute bottom-1 left-1 bg-black/50 text-white text-[8px] px-2 py-0.5 rounded-full font-bold backdrop-blur-sm">
                                    {idx + 1}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-4 md:col-span-2 pt-6 border-t border-slate-50">
                          <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter mb-2">Seção Sobre Nós</h3>
                          
                          <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Imagem da Seção</label>
                            <div className="flex gap-4 items-center">
                              <div className="flex-1 relative">
                                  <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={handleAboutImageUpload}
                                    className="hidden"
                                    id="about-image-upload"
                                    disabled={uploadingAboutImage}
                                  />
                                  <label 
                                    htmlFor="about-image-upload"
                                    className={`w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 cursor-pointer hover:border-brand-green hover:bg-brand-green/5 transition-all group ${uploadingAboutImage ? 'opacity-50 cursor-not-allowed' : ''}`}
                                  >
                                    {uploadingAboutImage ? (
                                      <Loader2 size={20} className="animate-spin text-brand-green" />
                                    ) : (
                                      <ImageIcon size={20} className="text-slate-400 group-hover:text-brand-green" />
                                    )}
                                    <span className="text-xs font-bold text-slate-500 group-hover:text-brand-green uppercase tracking-widest">
                                    {uploadingAboutImage ? 'Enviando...' : 'Upload da Imagem'}
                                  </span>
                                </label>
                            </div>

                            <div className="flex-[2]">
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-xs" 
                                value={businessInfo.aboutImageUrl || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, aboutImageUrl: e.target.value})} 
                                placeholder="Ou cole a URL da imagem aqui..."
                              />
                            </div>
                            
                            {businessInfo.aboutImageUrl && (
                                <div className="w-32 h-20 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center overflow-hidden relative group">
                                  <img src={businessInfo.aboutImageUrl} alt="About Preview" className="w-full h-full object-cover" />
                                  <button 
                                    type="button"
                                    onClick={() => setBusinessInfo({...businessInfo, aboutImageUrl: ''})}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              )}
                            </div>
                            <p className="text-[10px] text-slate-400 ml-1 mt-2">
                              Após carregar a imagem, clique em "ATUALIZAR SITE" no final da página para salvar.
                            </p>
                          </div>

                          <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Título da Seção</label>
                            <input 
                              className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                              value={businessInfo.aboutTitle || ''} 
                              onChange={e => setBusinessInfo({...businessInfo, aboutTitle: e.target.value})} 
                              placeholder="Ex: Excelência em Controle de Pragas"
                            />
                          </div>

                          <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Descrição (Texto)</label>
                            <textarea 
                              rows={6}
                              className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold leading-relaxed" 
                              value={businessInfo.aboutDescription || ''} 
                              onChange={e => setBusinessInfo({...businessInfo, aboutDescription: e.target.value})} 
                              placeholder="Descreva a empresa..."
                            />
                          </div>
                        </div>

                        <div className="space-y-4 md:col-span-2 pt-6 border-t border-slate-50">
                          <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter mb-2">Seção Regiões Atendidas</h3>
                          
                          <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Imagem da Seção</label>
                            <div className="flex gap-4 items-center">
                              <div className="flex-1 relative">
                                  <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={handleRegionsImageUpload}
                                    className="hidden"
                                    id="regions-image-upload"
                                    disabled={uploadingRegionsImage}
                                  />
                                  <label 
                                    htmlFor="regions-image-upload"
                                    className={`w-full flex items-center justify-center gap-3 px-6 py-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 cursor-pointer hover:border-brand-green hover:bg-brand-green/5 transition-all group ${uploadingRegionsImage ? 'opacity-50 cursor-not-allowed' : ''}`}
                                  >
                                    {uploadingRegionsImage ? (
                                      <Loader2 size={20} className="animate-spin text-brand-green" />
                                    ) : (
                                      <ImageIcon size={20} className="text-slate-400 group-hover:text-brand-green" />
                                    )}
                                    <span className="text-xs font-bold text-slate-500 group-hover:text-brand-green uppercase tracking-widest">
                                      {uploadingRegionsImage ? 'Enviando...' : 'Upload da Imagem'}
                                    </span>
                                  </label>
                              </div>

                              <div className="flex-[2]">
                                <input 
                                  className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-xs" 
                                  value={businessInfo.regionsImageUrl || ''} 
                                  onChange={e => setBusinessInfo({...businessInfo, regionsImageUrl: e.target.value})} 
                                  placeholder="Ou cole a URL da imagem aqui..."
                                />
                              </div>
                              
                              {businessInfo.regionsImageUrl && (
                                <div className="w-32 h-20 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center overflow-hidden relative group">
                                  <img src={businessInfo.regionsImageUrl} alt="Regions Preview" className="w-full h-full object-cover" />
                                  <button 
                                    type="button"
                                    onClick={() => setBusinessInfo({...businessInfo, regionsImageUrl: ''})}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Título da Seção</label>
                            <input 
                              className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                              value={businessInfo.regionsTitle || ''} 
                              onChange={e => setBusinessInfo({...businessInfo, regionsTitle: e.target.value})} 
                              placeholder="Ex: Regiões Atendidas"
                            />
                          </div>

                          <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Descrição da Seção</label>
                            <textarea 
                              rows={4}
                              className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold leading-relaxed" 
                              value={businessInfo.regionsDescription || ''} 
                              onChange={e => setBusinessInfo({...businessInfo, regionsDescription: e.target.value})} 
                              placeholder="Descreva como a empresa atua nas regiões..."
                            />
                          </div>

                          <div className="space-y-4">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Cidades Atendidas (Separadas por vírgula)</label>
                            <textarea 
                              rows={3}
                              className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold leading-relaxed" 
                              value={businessInfo.citiesList || ''} 
                              onChange={e => setBusinessInfo({...businessInfo, citiesList: e.target.value})} 
                              placeholder="Ex: Uberaba, Uberlândia, Araxá, Sacramento..."
                            />
                          </div>
                        </div>

                        <div className="space-y-4 md:col-span-2 pt-6 border-t border-slate-50">
                          <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter mb-2">Rastreamento e Marketing</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Google Ads (ID AW-XXXX)</label>
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                                value={businessInfo.googleAdsId || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, googleAdsId: e.target.value})} 
                                placeholder="AW-XXXXXXXXXXX"
                              />
                            </div>
                            <div className="space-y-4">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Google Analytics (ID G-XXXX)</label>
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                                value={businessInfo.googleAnalyticsId || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, googleAnalyticsId: e.target.value})} 
                                placeholder="G-XXXXXXXXXX"
                              />
                            </div>
                            <div className="space-y-4">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Google Tag Manager (ID GTM-XXXX)</label>
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                                value={businessInfo.googleTagManagerId || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, googleTagManagerId: e.target.value})} 
                                placeholder="GTM-XXXXXXX"
                              />
                            </div>
                            <div className="space-y-4 md:col-span-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Facebook/Instagram Pixel (ID)</label>
                              <input 
                                className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                                value={businessInfo.facebookPixelId || ''} 
                                onChange={e => setBusinessInfo({...businessInfo, facebookPixelId: e.target.value})} 
                                placeholder="XXXXXXXXXXXXXXX"
                              />
                            </div>
                          </div>
                        </div>

                        <div className="space-y-6 md:col-span-2 pt-6 border-t border-slate-50">
                          <div className="flex items-center justify-between">
                            <div>
                              <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter flex items-center gap-2">
                                <Bell size={20} className="text-brand-green" /> Notificações Push no Celular (ntfy)
                              </h3>
                              <p className="text-xs text-slate-400 font-medium mt-1">
                                Receba alertas instantâneos em múltiplos celulares (com som/vibração) sempre que um orçamento for solicitado.
                              </p>
                            </div>
                          </div>

                          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 space-y-4">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                                Nome do Tópico ntfy
                              </label>
                              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                                <div className="relative flex-1">
                                  <input 
                                    className="w-full px-6 py-4 bg-white rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-sm" 
                                    value={businessInfo.ntfyTopic || 'ambiental_pragas_leads'} 
                                    onChange={e => setBusinessInfo({...businessInfo, ntfyTopic: e.target.value})} 
                                    placeholder="ex: ambiental_pragas_leads"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={handleSendTestNotification}
                                  className="px-6 py-4 bg-brand-blue text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-brand-blue/90 transition-all flex items-center justify-center gap-2 shrink-0 shadow-md"
                                >
                                  <Send size={14} /> Enviar Teste
                                </button>
                              </div>
                            </div>

                            <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3 text-xs text-slate-600">
                              <h4 className="font-bold text-slate-900 flex items-center gap-2">
                                📱 Como receber em 2 (ou mais) celulares ao mesmo tempo:
                              </h4>
                              <ol className="list-decimal list-inside space-y-1 text-slate-600 font-medium leading-relaxed">
                                <li>Instale o aplicativo gratuito <strong>ntfy</strong> na Google Play Store (Android) ou App Store (iPhone) nos celulares da equipe.</li>
                                <li>Abra o app <strong>ntfy</strong> em cada celular e toque em <strong>+ (Inscrever-se no tópico)</strong>.</li>
                                <li>Digite o nome exato do tópico: <strong className="text-brand-green font-mono bg-brand-green/10 px-2 py-0.5 rounded">{businessInfo.ntfyTopic || 'ambiental_pragas_leads'}</strong></li>
                                <li>Pronto! Todos os celulares inscritos receberão uma notificação com o nome, telefone e praga no instante em que o cliente preencher o formulário.</li>
                              </ol>
                              <div className="pt-2 border-t border-slate-100">
                                <a 
                                  href={`https://ntfy.sh/${businessInfo.ntfyTopic || 'ambiental_pragas_leads'}`} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="text-brand-blue font-bold hover:underline flex items-center gap-1 text-[11px]"
                                >
                                  🔗 Ver mensagens e canal no ntfy.sh/{businessInfo.ntfyTopic || 'ambiental_pragas_leads'}
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-50 flex items-center justify-between">
                        {saveSuccess && (
                          <div className="flex items-center gap-2 text-brand-green animate-fade-in font-black text-[10px] uppercase tracking-widest">
                            <CheckCircle2 size={16} /> Alterações salvas com sucesso!
                          </div>
                        )}
                        <button 
                          type="submit" 
                          disabled={loading} 
                          className="ml-auto px-12 py-5 bg-brand-green text-white font-black rounded-2xl uppercase tracking-widest text-[11px] hover:bg-brand-dark transition-all shadow-xl shadow-brand-green/20 flex items-center gap-3 disabled:opacity-70"
                        >
                          {loading ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />} 
                          Atualizar Site
                        </button>
                      </div>
                    </form>

                    <div className="mt-10 bg-white p-10 md:p-14 rounded-[2.5rem] border border-slate-100 shadow-xl max-w-4xl">
                      <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter mb-6 flex items-center gap-2">
                        <Lock size={20} className="text-brand-green" /> Segurança do Painel
                      </h3>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                        <div className="space-y-4">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Nova Senha</label>
                          <input 
                            type="password"
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                            value={newPassword} 
                            onChange={e => setNewPassword(e.target.value)} 
                            placeholder="Digite a nova senha"
                          />
                        </div>
                        <div className="space-y-4">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Confirmar Nova Senha</label>
                          <input 
                            type="password"
                            className="w-full px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                            value={confirmPassword} 
                            onChange={e => setConfirmPassword(e.target.value)} 
                            placeholder="Repita a nova senha"
                          />
                        </div>
                      </div>

                      <div className="mt-6 flex items-center justify-between">
                        <div className="flex-1">
                          {passwordError && (
                            <div className="text-red-500 text-xs font-black uppercase tracking-widest flex items-center gap-2">
                              <AlertTriangle size={14} /> {passwordError}
                            </div>
                          )}
                          {passwordSuccess && (
                            <div className="text-brand-green text-xs font-black uppercase tracking-widest flex items-center gap-2">
                              <CheckCircle2 size={14} /> {passwordSuccess}
                            </div>
                          )}
                        </div>
                        <button 
                          type="button"
                          onClick={handleChangePassword}
                          disabled={loading || !newPassword || !confirmPassword}
                          className="px-8 py-4 bg-slate-800 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-slate-900 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Alterar Senha
                        </button>
                      </div>
                    </div>

                    <div className="mt-10 bg-white p-10 md:p-14 rounded-[2.5rem] border border-slate-100 shadow-xl max-w-4xl">
                      <h3 className="text-lg font-black text-brand-blue uppercase tracking-tighter mb-6 flex items-center gap-2">
                        <User size={20} className="text-brand-green" /> Usuários Autorizados (Google Login)
                      </h3>
                      
                      <div className="space-y-6">
                        <div className="flex gap-4">
                          <input 
                            type="email"
                            className="flex-1 px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                            value={newAuthEmail} 
                            onChange={e => setNewAuthEmail(e.target.value)} 
                            placeholder="Adicionar e-mail Gmail"
                          />
                          <button 
                            onClick={handleAddEmail}
                            disabled={authEmailSaving || !newAuthEmail}
                            className="px-8 py-4 bg-brand-green text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-dark transition-all shadow-lg disabled:opacity-50"
                          >
                            Add Corretor
                          </button>
                        </div>

                        <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
                          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 ml-1">Quem pode acessar</h4>
                          <div className="space-y-3">
                            {authorizedEmails.map(email => (
                              <div key={email} className="flex items-center justify-between bg-white px-6 py-4 rounded-xl border border-slate-200/50">
                                <span className="font-bold text-slate-600 text-sm">{email}</span>
                                <button 
                                  onClick={() => handleRemoveEmail(email)}
                                  className="text-slate-300 hover:text-red-500 transition-colors p-1"
                                  title="Remover Acesso"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Modal de Lead */}
      {selectedLead && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-fade-in border border-white/20">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">
                Detalhes do Lead
              </h3>
              <button 
                onClick={() => setSelectedLead(null)}
                className="text-slate-400 hover:text-slate-900 transition-colors p-2 hover:bg-slate-200 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            
            <div className="p-10 space-y-8">
              <div className="grid grid-cols-2 gap-8">
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Nome do Cliente</label>
                  <p className="font-bold text-slate-900 text-lg uppercase tracking-tight">{selectedLead.nome}</p>
                </div>
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Telefone</label>
                  <p className="font-bold text-brand-green text-lg tracking-tight">{selectedLead.telefone}</p>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Praga / Problema</label>
                <div className="inline-flex px-4 py-2 bg-brand-green/10 text-brand-green rounded-xl font-black text-[10px] uppercase tracking-widest">
                  {selectedLead.praga}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Descrição Completa</label>
                <div className="bg-slate-50 p-8 rounded-3xl border border-slate-100 text-slate-600 font-medium leading-relaxed whitespace-pre-wrap text-sm italic">
                  "{selectedLead.detalhes || 'Sem descrição adicional.'}"
                </div>
              </div>

              {selectedLead.created_at && (
                <div>
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] block mb-2">Data do Contato</label>
                  <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                    {new Date(selectedLead.created_at).toLocaleString('pt-BR')}
                  </p>
                </div>
              )}

              <div className="pt-4">
                <button 
                  onClick={() => setSelectedLead(null)}
                  className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-blue transition-all shadow-xl"
                >
                  Fechar Detalhes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Serviço & Subpágina Automática */}
      {isServiceModalOpen && (
        <div className="fixed inset-0 z-[10000] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden animate-fade-in border border-white/20 flex flex-col">
            <div className="p-7 border-b border-slate-100 flex justify-between items-center bg-slate-50 shrink-0">
              <div>
                <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">
                  {editingService?.id && !editingService?.isDefaultFallback
                    ? 'Editar Categoria e Subpágina'
                    : 'Nova Categoria e Subpágina Automática'}
                </h3>
                <p className="text-[11px] font-bold text-brand-green mt-1 flex items-center gap-1.5">
                  <Globe size={13} />
                  Endereço automático: <span className="font-mono">/servico/{slugifyService(editingService?.slug || editingService?.title || 'novo-servico')}</span>
                </p>
              </div>
              <button 
                onClick={() => setIsServiceModalOpen(false)}
                className="text-slate-400 hover:text-slate-900 transition-colors p-2 hover:bg-slate-200 rounded-full"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSaveService} className="p-7 space-y-5 overflow-y-auto">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Nome da Categoria / Serviço *
                  </label>
                  <input 
                    required
                    className="w-full px-5 py-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold" 
                    value={editingService?.title || ''} 
                    onChange={e => setEditingService({ ...editingService, title: e.target.value })} 
                    placeholder="Ex: Dedetização, Descupinização..."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Slug da URL (Automático se vazio)
                  </label>
                  <input 
                    className="w-full px-5 py-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-mono text-sm" 
                    value={editingService?.slug || ''} 
                    onChange={e => setEditingService({ ...editingService, slug: e.target.value })} 
                    placeholder={slugifyService(editingService?.title || 'dedetizacao')}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                  Resumo do Card (Página Inicial) *
                </label>
                <textarea 
                  required
                  rows={3}
                  className="w-full px-5 py-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-medium leading-relaxed text-sm" 
                  value={editingService?.description || ''} 
                  onChange={e => setEditingService({ ...editingService, description: e.target.value })} 
                  placeholder="Explique resumidamente o serviço para o card da página inicial..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Ícone do Card
                  </label>
                  <select
                    className="w-full px-5 py-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-sm"
                    value={editingService?.iconName || 'Briefcase'}
                    onChange={e => setEditingService({ ...editingService, iconName: e.target.value })}
                  >
                    <option value="Bug">Insetos / Pragas (Bug)</option>
                    <option value="Rat">Roedores (Rat)</option>
                    <option value="Droplets">Água / Caixa d'água (Droplets)</option>
                    <option value="SprayCan">Pulverização / Sanitização (Spray)</option>
                    <option value="Briefcase">Técnico / Geral (Briefcase)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Categoria de Filtro
                  </label>
                  <select
                    className="w-full px-5 py-3.5 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all font-bold text-sm"
                    value={editingService?.categoryId || ''}
                    onChange={e => setEditingService({ ...editingService, categoryId: e.target.value })}
                  >
                    <option value="">Criar automaticamente com o nome do serviço</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-4">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-green">
                  Conteúdo da Subpágina (Opcional — preenchido automaticamente se deixar em branco)
                </p>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Subtítulo de Destaque da Página
                  </label>
                  <input 
                    className="w-full px-5 py-3 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all text-sm font-medium" 
                    value={editingService?.subtitle || ''} 
                    onChange={e => setEditingService({ ...editingService, subtitle: e.target.value })} 
                    placeholder="Ex: Controle seguro com produtos licenciados pela ANVISA e garantia técnica."
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Descrição Detalhada da Subpágina
                  </label>
                  <textarea 
                    rows={3}
                    className="w-full px-5 py-3 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all text-sm font-medium leading-relaxed" 
                    value={editingService?.longDescription || ''} 
                    onChange={e => setEditingService({ ...editingService, longDescription: e.target.value })} 
                    placeholder="Detalhe como o procedimento é executado, recomendações e benefícios..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                      Pragas / Aplicações (separadas por vírgula)
                    </label>
                    <input 
                      className="w-full px-5 py-3 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all text-sm font-medium" 
                      value={editingService?.targetPestsText || ''} 
                      onChange={e => setEditingService({ ...editingService, targetPestsText: e.target.value })} 
                      placeholder="Ex: Baratas, Formigas, Escorpiões, Aranhas"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                      URL do Ícone Personalizado (Opcional)
                    </label>
                    <input 
                      className="w-full px-5 py-3 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all text-sm font-medium" 
                      value={editingService?.iconCustomUrl || ''} 
                      onChange={e => setEditingService({ ...editingService, iconCustomUrl: e.target.value })} 
                      placeholder="https://..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Diferenciais / Benefícios (um por linha)
                  </label>
                  <textarea 
                    rows={3}
                    className="w-full px-5 py-3 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all text-sm font-medium leading-relaxed" 
                    value={editingService?.benefitsText || ''} 
                    onChange={e => setEditingService({ ...editingService, benefitsText: e.target.value })} 
                    placeholder={"Produtos sem cheiro forte e registrados na ANVISA\nCertificado técnico para Vigilância Sanitária\nAtendimento ágil em Uberaba e região"}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">
                    Imagem de Capa da Subpágina (Opcional)
                  </label>
                  <div className="flex gap-3">
                    <input 
                      className="flex-1 px-5 py-3 bg-slate-50 rounded-2xl border border-slate-200/70 outline-none focus:ring-2 focus:ring-brand-green/20 focus:border-brand-green transition-all text-sm font-medium" 
                      value={editingService?.heroImageUrl || ''} 
                      onChange={e => setEditingService({ ...editingService, heroImageUrl: e.target.value })} 
                      placeholder="Deixe vazio para usar a imagem padrão da categoria"
                    />
                    <label className="px-4 py-3 bg-brand-blue text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-brand-dark transition-all cursor-pointer flex items-center gap-2 shrink-0">
                      {uploadingServiceHero ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      Enviar
                      <input type="file" accept="image/*" className="hidden" onChange={handleServiceHeroUpload} />
                    </label>
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-4 sticky bottom-0 bg-white pb-1">
                <button 
                  type="button"
                  onClick={() => setIsServiceModalOpen(false)}
                  className="flex-1 py-4 bg-slate-100 text-slate-500 font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-slate-200 transition-all"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="flex-[2] py-4 bg-brand-green text-white font-black rounded-2xl uppercase tracking-widest text-[10px] hover:bg-brand-dark transition-all shadow-xl shadow-brand-green/10 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  Salvar e Publicar Página
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
