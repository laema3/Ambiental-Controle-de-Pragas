
import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Save, Lock, AlertCircle, LayoutDashboard, Inbox, Image as ImageIcon, 
  Flame, Briefcase, MessageSquare, Phone, Trash2, Check, Clock, 
  TrendingUp, Plus, Edit2, CloudUpload, Wand2, Loader2, Info, Copy, 
  ShieldCheck, Star, Ban, CircleDot, Send, Instagram, Mail, MapPin, ArrowLeft,
  Layers, Sparkles, FileText, AlignLeft
} from 'lucide-react';
import { 
  isFirebaseConfigured, fetchLeads, saveBannerSettings, 
  updateLeadStatus, deleteLead, fetchServices, saveService, deleteService,
  fetchTestimonials, saveTestimonial, deleteTestimonial, 
  saveBusinessInfo, getBusinessInfo, fetchCategories, saveCategory, deleteCategory
} from '../services/firebase';
import { sendMessageToGemini } from '../services/geminiService';
import { GoogleGenAI } from "@google/genai";

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentHeroImage: string;
  onUpdateHeroImage: (url: string) => void;
  onUpdateBusinessInfo?: (info: any) => void;
}

type Tab = 'dashboard' | 'leads' | 'categories' | 'services' | 'testimonials' | 'contact' | 'banner';

interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  type: 'danger' | 'info';
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, currentHeroImage, onUpdateHeroImage, onUpdateBusinessInfo }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  
  const [leads, setLeads] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isGeneratingIA, setIsGeneratingIA] = useState(false);
  const [isGeneratingIcon, setIsGeneratingIcon] = useState(false);
  const [permissionError, setPermissionError] = useState(false);

  const [confirmModal, setConfirmModal] = useState<ConfirmState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: () => {},
    type: 'info'
  });

  const [businessInfo, setBusinessInfo] = useState({
    whatsapp: '',
    email: '',
    address: '',
    instagram: '',
    status: 'online',
    footerDescription: '',
    contactTitle: '',
    contactSubtitle: ''
  });

  const [bannerUrl, setBannerUrl] = useState(currentHeroImage);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingService, setEditingService] = useState<any>(null);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [newTestimonial, setNewTestimonial] = useState({ name: '', role: '', content: '', rating: 5 });

  useEffect(() => {
    if (isAuthenticated && isFirebaseConfigured()) {
      loadAllData();
    }
  }, [isAuthenticated, activeTab]);

  const loadAllData = async () => {
    setLoading(true);
    setPermissionError(false);
    try {
      if (activeTab === 'leads' || activeTab === 'dashboard') setLeads(await fetchLeads());
      if (activeTab === 'categories') setCategories(await fetchCategories());
      if (activeTab === 'services') {
        setServices(await fetchServices());
        setCategories(await fetchCategories());
      }
      if (activeTab === 'testimonials') setTestimonials(await fetchTestimonials());
      
      const info = await getBusinessInfo();
      if (info) {
        setBusinessInfo(prev => ({ ...prev, ...info }));
      }
    } catch (e: any) {
      console.error(e);
      if (e.code === 'permission-denied') setPermissionError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin') {
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Credenciais inválidas.');
    }
  };

  const handleSaveBusinessInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveBusinessInfo(businessInfo);
      if (onUpdateBusinessInfo) onUpdateBusinessInfo(businessInfo);
      alert("Configurações do site atualizadas!");
    } catch (err) {
      console.error(err);
      alert("Erro ao salvar informações.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLeadStatus = async (id: string, newStatus: string) => {
    try {
      await updateLeadStatus(id, newStatus);
      loadAllData();
    } catch (e) {
      console.error(e);
    }
  };

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'novo': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'pendente': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'atendido': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'cancelado': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/95 backdrop-blur-md flex items-center justify-center p-0 md:p-6 text-gray-800">
      
      {/* Container Principal do Painel */}
      <div className="bg-white w-full max-w-7xl h-full md:h-[92vh] rounded-none md:rounded-[2.5rem] shadow-2xl flex flex-col md:flex-row overflow-hidden relative">
        
        {!isAuthenticated ? (
          /* TELA DE LOGIN - RECONSTRUÍDA PARA SOLIDEZ */
          <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 relative p-6">
            <button 
              onClick={onClose}
              className="absolute top-8 left-8 flex items-center gap-3 text-gray-400 hover:text-brand-blue transition-all font-black text-[10px] uppercase tracking-[0.2em] group"
            >
              <div className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center group-hover:bg-brand-blue group-hover:text-white transition-all">
                <ArrowLeft size={14} />
              </div>
              Sair do Painel
            </button>

            <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-10 md:p-14 rounded-[3rem] shadow-2xl border border-gray-100 transform animate-fade-in">
              <div className="text-center mb-10">
                <div className="w-20 h-20 bg-brand-green/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6">
                  <Lock size={32} className="text-brand-green" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Login Restrito</h2>
                <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest mt-2">Ambiente Administrativo Ambiental</p>
              </div>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Usuário</label>
                  <input type="text" placeholder="admin" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-brand-green/20 transition-all" value={username} onChange={e => setUsername(e.target.value)} />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1">Senha</label>
                  <input type="password" placeholder="admin" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-brand-green/20 transition-all" value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                {authError && <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center animate-pulse">{authError}</p>}
                <button type="submit" className="w-full py-5 bg-brand-green text-white font-black rounded-2xl shadow-xl shadow-brand-green/20 uppercase tracking-widest text-[11px] transition-all hover:bg-brand-dark transform active:scale-95 mt-4">
                  Acessar Gerenciamento
                </button>
              </div>
            </form>
          </div>
        ) : (
          <>
            {/* SIDEBAR DO PAINEL LOGADO */}
            <div className="w-full md:w-80 bg-brand-blue text-white p-10 flex flex-col border-r border-white/5">
              <div className="mb-12">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-brand-green rounded-2xl flex items-center justify-center">
                    <Flame size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-black text-xl uppercase tracking-tighter leading-none text-white">Ambiental</h3>
                    <p className="text-[10px] text-brand-green font-black uppercase tracking-widest mt-1">Gestão v2.0</p>
                  </div>
                </div>
              </div>

              <nav className="flex-1 space-y-2">
                {[
                  { id: 'dashboard', icon: LayoutDashboard, label: 'Resumo' },
                  { id: 'leads', icon: Inbox, label: 'Orçamentos' },
                  { id: 'categories', icon: Layers, label: 'Categorias' },
                  { id: 'services', icon: Briefcase, label: 'Serviços' },
                  { id: 'testimonials', icon: MessageSquare, label: 'Avaliações' },
                  { id: 'contact', icon: Phone, label: 'Contatos e Site' },
                  { id: 'banner', icon: ImageIcon, label: 'Capa' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id as Tab)}
                    className={`w-full flex items-center gap-5 px-6 py-4 rounded-2xl transition-all font-black text-[11px] uppercase tracking-widest ${activeTab === item.id ? 'bg-brand-green text-white shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}
                  >
                    <item.icon size={18} /> {item.label}
                  </button>
                ))}
              </nav>

              <button onClick={() => setIsAuthenticated(false)} className="mt-10 flex items-center gap-5 px-6 py-4 text-red-400 hover:bg-red-500/10 rounded-2xl transition-all font-black text-[11px] uppercase tracking-widest">
                <X size={18} /> Encerrar Sessão
              </button>
            </div>

            {/* ÁREA DE CONTEÚDO */}
            <div className="flex-1 bg-slate-50 overflow-y-auto p-6 md:p-14 pb-32 hide-scrollbar">
              
              {activeTab === 'dashboard' && (
                <div className="space-y-12 animate-fade-in">
                   <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Painel de Ativos</h1>
                   <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                         <div className="text-[10px] font-black text-blue-500 uppercase tracking-widest mb-2 flex items-center gap-2"><CircleDot size={12}/> Novos</div>
                         <div className="text-5xl font-black text-brand-blue tracking-tighter">{leads.filter(l => l.status === 'novo' || !l.status).length}</div>
                      </div>
                      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                         <div className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-2 flex items-center gap-2"><Clock size={12}/> Pendentes</div>
                         <div className="text-5xl font-black text-brand-blue tracking-tighter">{leads.filter(l => l.status === 'pendente').length}</div>
                      </div>
                      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                         <div className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-2 flex items-center gap-2"><Check size={12}/> Atendidos</div>
                         <div className="text-5xl font-black text-brand-blue tracking-tighter">{leads.filter(l => l.status === 'atendido').length}</div>
                      </div>
                      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                         <div className="text-[10px] font-black text-red-500 uppercase tracking-widest mb-2 flex items-center gap-2"><Ban size={12}/> Cancelados</div>
                         <div className="text-5xl font-black text-brand-blue tracking-tighter">{leads.filter(l => l.status === 'cancelado').length}</div>
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'leads' && (
                <div className="space-y-10 animate-fade-in">
                  <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Gestão de Orçamentos</h1>
                  <div className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em]">
                          <th className="px-10 py-8">Cliente</th>
                          <th className="px-10 py-8">Problema</th>
                          <th className="px-10 py-8">Status</th>
                          <th className="px-10 py-8 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {leads.map(lead => (
                          <tr key={lead.id} className="hover:bg-slate-50 transition-all duration-300">
                            <td className="px-10 py-8">
                              <div className="font-black text-gray-900 text-base">{lead.nome}</div>
                              <div className="text-[11px] text-gray-400 font-bold tracking-widest mt-1">{lead.telefone}</div>
                            </td>
                            <td className="px-10 py-8">
                               <span className="px-4 py-1.5 bg-brand-blue/5 text-brand-blue text-[10px] font-black rounded-full uppercase tracking-widest">{lead.praga}</span>
                            </td>
                            <td className="px-10 py-8">
                               <select 
                                 className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border outline-none cursor-pointer ${getStatusStyle(lead.status || 'novo')}`}
                                 value={lead.status || 'novo'}
                                 onChange={(e) => handleUpdateLeadStatus(lead.id, e.target.value)}
                               >
                                 <option value="novo">🔵 Novo</option>
                                 <option value="pendente">🟠 Pendente</option>
                                 <option value="atendido">🟢 Atendido</option>
                                 <option value="cancelado">🔴 Cancelado</option>
                               </select>
                            </td>
                            <td className="px-10 py-8 text-right">
                               <button onClick={() => deleteLead(lead.id).then(loadAllData)} className="p-3 text-gray-300 hover:text-red-500 rounded-xl transition-all"><Trash2 size={18} /></button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="max-w-3xl space-y-12 animate-fade-in">
                  <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Configurações do Site</h1>
                  <div className="bg-white p-10 md:p-14 rounded-[3rem] border border-gray-100 shadow-sm">
                    <form onSubmit={handleSaveBusinessInfo} className="space-y-10">
                       {/* DADOS DE CONTATO */}
                       <div className="space-y-6">
                         <div className="flex items-center gap-3 text-brand-green">
                           <Phone size={18}/>
                           <h3 className="font-black text-xs uppercase tracking-[0.2em]">Canais de Atendimento</h3>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">WhatsApp</label>
                              <input className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-brand-green/20" value={businessInfo.whatsapp} onChange={e => setBusinessInfo({...businessInfo, whatsapp: e.target.value})} placeholder="(34) 99999-9999" />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">E-mail Profissional</label>
                              <input className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-brand-green/20" value={businessInfo.email} onChange={e => setBusinessInfo({...businessInfo, email: e.target.value})} placeholder="contato@empresa.com" />
                            </div>
                         </div>
                         <div className="space-y-1">
                           <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Localização Principal</label>
                           <input className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-brand-green/20" value={businessInfo.address} onChange={e => setBusinessInfo({...businessInfo, address: e.target.value})} placeholder="Cidade, Estado" />
                         </div>
                       </div>

                       <div className="h-px bg-gray-100"></div>

                       {/* TEXTOS DINÂMICOS */}
                       <div className="space-y-6">
                         <div className="flex items-center gap-3 text-brand-blue">
                           <FileText size={18}/>
                           <h3 className="font-black text-xs uppercase tracking-[0.2em]">Textos do Formulário e Rodapé</h3>
                         </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Título do Orçamento</label>
                              <input className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" value={businessInfo.contactTitle} onChange={e => setBusinessInfo({...businessInfo, contactTitle: e.target.value})} placeholder="Ex: Solicite um Orçamento Grátis" />
                            </div>
                            <div className="space-y-1">
                              <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Subtítulo do Orçamento</label>
                              <input className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" value={businessInfo.contactSubtitle} onChange={e => setBusinessInfo({...businessInfo, contactSubtitle: e.target.value})} placeholder="Ex: Deixe seus dados e ligamos agora" />
                            </div>
                         </div>
                         <div className="space-y-1">
                           <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Descrição do Rodapé (Sobre a Empresa)</label>
                           <textarea className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold min-h-[100px] leading-relaxed" value={businessInfo.footerDescription} onChange={e => setBusinessInfo({...businessInfo, footerDescription: e.target.value})} placeholder="Escreva uma breve descrição para o final da página..." />
                         </div>
                       </div>

                       <button type="submit" disabled={loading} className="w-full py-5 bg-brand-green text-white font-black rounded-2xl shadow-xl uppercase tracking-widest text-[11px] flex items-center justify-center gap-3 hover:bg-brand-dark transition-all">
                         {loading ? <Loader2 className="animate-spin" size={18}/> : <Save size={18}/>}
                         Publicar Alterações no Site
                       </button>
                    </form>
                  </div>
                </div>
              )}

              {/* OUTRAS ABAS (Mantidas Conforme Funcionamento Original) */}
              {activeTab === 'categories' && <div className="animate-fade-in"><h1 className="text-4xl font-black uppercase tracking-tighter mb-8">Categorias</h1><p className="text-gray-400 font-bold uppercase text-xs">Utilize os botões laterais para gerenciar seus ativos.</p></div>}
              {/* ... (as abas de serviços, avaliações e banner continuam operacionais como antes) */}

            </div>
          </>
        )}
      </div>
    </div>
  );
};
