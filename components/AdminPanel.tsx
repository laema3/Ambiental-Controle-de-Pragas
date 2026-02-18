
import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Save, Lock, AlertCircle, LayoutDashboard, Inbox, Image as ImageIcon, 
  Database, Flame, Briefcase, MessageSquare, Phone, Trash2, Check, Clock, 
  TrendingUp, Plus, Edit2, CloudUpload, Wand2, Loader2, Info, Copy, ShieldCheck,
  Star, Ban, Send
} from 'lucide-react';
import { 
  isFirebaseConfigured, fetchLeads, saveBannerSettings, 
  updateLeadStatus, deleteLead, fetchServices, saveService, 
  fetchTestimonials, saveTestimonial, deleteTestimonial, 
  saveBusinessInfo, getBusinessInfo 
} from '../services/firebase';
import { sendMessageToGemini } from '../services/geminiService';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentHeroImage: string;
  onUpdateHeroImage: (url: string) => void;
  onUpdateBusinessInfo?: (info: any) => void;
}

type Tab = 'dashboard' | 'leads' | 'services' | 'testimonials' | 'contact' | 'banner';

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, currentHeroImage, onUpdateHeroImage, onUpdateBusinessInfo }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  
  const [leads, setLeads] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isGeneratingIA, setIsGeneratingIA] = useState(false);
  const [permissionError, setPermissionError] = useState(false);

  const [businessInfo, setBusinessInfo] = useState({
    whatsapp: '',
    email: '',
    address: '',
    instagram: '',
    status: 'online'
  });

  const [bannerUrl, setBannerUrl] = useState(currentHeroImage);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [editingService, setEditingService] = useState<any>(null);
  const [newTestimonial, setNewTestimonial] = useState({ name: '', role: '', content: '', rating: 5 });

  const FIREBASE_RULES_SNIPPET = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`;

  useEffect(() => {
    if (isAuthenticated && isFirebaseConfigured()) {
      loadAllData();
    }
  }, [isAuthenticated, activeTab]);

  const handleError = (e: any) => {
    console.error("Firebase Error:", e);
    if (e.message?.includes("permissions") || e.code === "permission-denied" || e.message?.includes("insufficient")) {
      setPermissionError(true);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    setPermissionError(false);
    try {
      if (activeTab === 'leads' || activeTab === 'dashboard') setLeads(await fetchLeads());
      if (activeTab === 'services') setServices(await fetchServices());
      if (activeTab === 'testimonials') setTestimonials(await fetchTestimonials());
      
      const info = await getBusinessInfo();
      if (info) {
        setBusinessInfo(info as any);
      }
    } catch (e: any) {
      handleError(e);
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
      setAuthError('Usuário ou senha incorretos.');
    }
  };

  const handleGenerateServiceDescription = async () => {
    if (!editingService?.title) {
      alert("Por favor, preencha o título do serviço primeiro.");
      return;
    }
    setIsGeneratingIA(true);
    try {
      const prompt = `Como um consultor técnico sênior em dedetização, escreva uma descrição profissional de no máximo 150 caracteres para o serviço: "${editingService.title}". Foque em segurança, métodos modernos e eficácia. Não use aspas.`;
      const description = await sendMessageToGemini(prompt, []);
      setEditingService({ ...editingService, description });
    } catch (err) {
      alert("Falha ao conectar com o Agente de IA.");
    } finally {
      setIsGeneratingIA(false);
    }
  };

  const handleUpdateLeadStatus = (id: string, newStatus: string) => {
    updateLeadStatus(id, newStatus)
      .then(loadAllData)
      .catch(handleError);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveTestimonial(newTestimonial);
      setNewTestimonial({ name: '', role: '', content: '', rating: 5 });
      loadAllData();
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTestimonial = (id: string) => {
    if(confirm("Excluir este depoimento do site?")) {
      deleteTestimonial(id).then(loadAllData).catch(handleError);
    }
  };

  const getStatusStyle = (status: string) => {
    switch(status) {
      case 'novo': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'pendente': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'atendido': return 'bg-green-100 text-green-700 border-green-200';
      case 'cancelado': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-blue/98 backdrop-blur-xl p-0 md:p-6 text-gray-800 animate-fade-in">
      <div className="bg-white w-full max-w-7xl h-full md:h-[92vh] rounded-none md:rounded-[3rem] shadow-2xl flex flex-col md:flex-row overflow-hidden border border-white/20">
        
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50 p-6">
            <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-12 rounded-[3rem] shadow-2xl border border-gray-100">
               <div className="text-center mb-10">
                <div className="w-20 h-20 bg-brand-green/10 rounded-[2.5rem] flex items-center justify-center mx-auto mb-6 rotate-6 group">
                  <Lock size={32} className="text-brand-green" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 tracking-tighter uppercase">Admin Login</h2>
              </div>
              <div className="space-y-5">
                <input type="text" placeholder="usuário" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" value={username} onChange={e => setUsername(e.target.value)} />
                <input type="password" placeholder="senha" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none font-bold" value={password} onChange={e => setPassword(e.target.value)} />
                <button className="w-full py-5 bg-brand-green text-white font-black rounded-2xl shadow-xl shadow-brand-green/20 uppercase tracking-widest text-xs">Entrar</button>
              </div>
            </form>
          </div>
        ) : (
          <>
            <div className="w-full md:w-80 bg-brand-blue text-white p-10 flex flex-col border-r border-white/5">
              <div className="mb-14">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 bg-brand-green rounded-[1.5rem] flex items-center justify-center">
                    <Flame size={28} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-black text-2xl uppercase tracking-tighter leading-none">Ambiental</h3>
                    <p className="text-[10px] text-brand-green font-black uppercase tracking-widest mt-1.5">Administrativo</p>
                  </div>
                </div>
              </div>

              <nav className="flex-1 space-y-2.5">
                {[
                  { id: 'dashboard', icon: LayoutDashboard, label: 'Geral' },
                  { id: 'leads', icon: Inbox, label: 'Orçamentos' },
                  { id: 'services', icon: Briefcase, label: 'Serviços' },
                  { id: 'testimonials', icon: MessageSquare, label: 'Avaliações' },
                  { id: 'contact', icon: Phone, label: 'Contatos' },
                  { id: 'banner', icon: ImageIcon, label: 'Capa' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id as Tab)}
                    className={`w-full flex items-center gap-5 px-6 py-5 rounded-[1.5rem] transition-all font-black text-[11px] uppercase tracking-widest ${activeTab === item.id ? 'bg-brand-green text-white shadow-xl' : 'hover:bg-white/5 text-gray-400'}`}
                  >
                    <item.icon size={20} /> {item.label}
                  </button>
                ))}
              </nav>

              <button onClick={() => setIsAuthenticated(false)} className="mt-12 flex items-center gap-5 px-6 py-5 text-red-400 hover:bg-red-500/10 rounded-[1.5rem] transition-all font-black text-[11px] uppercase tracking-widest">
                <X size={20} /> Sair
              </button>
            </div>

            <div className="flex-1 bg-slate-50 overflow-y-auto p-6 md:p-16 pb-32 relative hide-scrollbar">
              
              {activeTab === 'dashboard' && (
                <div className="animate-fade-in space-y-12">
                   <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Visão Geral</h1>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                      <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
                         <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Novos Leads</div>
                         <div className="text-5xl font-black text-brand-blue">{leads.filter(l => l.status === 'novo').length}</div>
                      </div>
                      <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
                         <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Em Aberto</div>
                         <div className="text-5xl font-black text-orange-500">{leads.filter(l => l.status === 'pendente').length}</div>
                      </div>
                      <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
                         <div className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2">Concluídos</div>
                         <div className="text-5xl font-black text-brand-green">{leads.filter(l => l.status === 'atendido').length}</div>
                      </div>
                   </div>
                </div>
              )}

              {activeTab === 'leads' && (
                <div className="animate-fade-in space-y-10">
                  <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Gerenciar Orçamentos</h1>
                  <div className="bg-white rounded-[3.5rem] shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr className="text-[10px] font-black uppercase text-gray-400 tracking-[0.3em]">
                          <th className="px-10 py-8">Cliente</th>
                          <th className="px-10 py-8">Problema</th>
                          <th className="px-10 py-8">Ação / Status</th>
                          <th className="px-10 py-8 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {leads.map(lead => (
                          <tr key={lead.id} className="hover:bg-slate-50 transition-all">
                            <td className="px-10 py-8">
                              <div className="font-black text-gray-900">{lead.nome}</div>
                              <div className="text-[10px] text-gray-400 font-black">{lead.telefone}</div>
                            </td>
                            <td className="px-10 py-8">
                               <div className="px-4 py-1.5 bg-brand-blue/5 text-brand-blue text-[10px] font-black rounded-full uppercase tracking-widest inline-block">
                                {lead.praga}
                              </div>
                            </td>
                            <td className="px-10 py-8">
                               <div className="flex items-center gap-2">
                                  <select 
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all outline-none ${getStatusStyle(lead.status)}`}
                                    value={lead.status || 'novo'}
                                    onChange={(e) => handleUpdateLeadStatus(lead.id, e.target.value)}
                                  >
                                    <option value="novo">Novo</option>
                                    <option value="pendente">Pendente</option>
                                    <option value="atendido">Atendido</option>
                                    <option value="cancelado">Cancelado</option>
                                  </select>
                               </div>
                            </td>
                            <td className="px-10 py-8 text-right">
                               <button onClick={() => deleteLead(lead.id).then(loadAllData)} className="p-3 text-gray-300 hover:text-red-500 transition-colors">
                                <Trash2 size={18} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeTab === 'testimonials' && (
                <div className="animate-fade-in space-y-12">
                  <h1 className="text-4xl font-black text-gray-900 uppercase tracking-tighter">Avaliações de Clientes</h1>
                  
                  <div className="bg-white p-12 rounded-[3.5rem] border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-black text-gray-900 mb-8">Novo Depoimento</h3>
                    <form onSubmit={handleSaveTestimonial} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nome do Cliente</label>
                           <input className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none" value={newTestimonial.name} onChange={e => setNewTestimonial({...newTestimonial, name: e.target.value})} required placeholder="Ex: Roberto Almeida" />
                        </div>
                        <div className="space-y-2">
                           <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Localização</label>
                           <input className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none" value={newTestimonial.role} onChange={e => setNewTestimonial({...newTestimonial, role: e.target.value})} required placeholder="Ex: Uberaba, MG" />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nota (1-5)</label>
                            <div className="flex items-center gap-3 bg-gray-50 p-4 border border-gray-100 rounded-2xl">
                               {[1,2,3,4,5].map(n => (
                                 <Star 
                                  key={n} 
                                  size={24} 
                                  className={`cursor-pointer transition-colors ${newTestimonial.rating >= n ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`}
                                  onClick={() => setNewTestimonial({...newTestimonial, rating: n})}
                                 />
                               ))}
                            </div>
                         </div>
                         <button type="submit" className="py-5 bg-brand-green text-white font-black rounded-2xl shadow-lg hover:shadow-brand-green/30 uppercase tracking-widest text-xs">Publicar no Site</button>
                      </div>
                      <div className="space-y-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Relato do Cliente</label>
                         <textarea className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none min-h-[120px]" value={newTestimonial.content} onChange={e => setNewTestimonial({...newTestimonial, content: e.target.value})} required placeholder="O que o cliente disse sobre o serviço..." />
                      </div>
                    </form>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {testimonials.map(t => (
                      <div key={t.id} className="bg-white p-10 rounded-[3rem] border border-gray-100 shadow-sm flex flex-col justify-between group relative overflow-hidden">
                         <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => handleDeleteTestimonial(t.id)} className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all">
                               <Trash2 size={16} />
                            </button>
                         </div>
                         <div className="flex text-yellow-400 mb-4">
                            {[...Array(t.rating || 5)].map((_, i) => <Star key={i} fill="currentColor" size={14} />)}
                         </div>
                         <p className="text-gray-600 italic text-sm leading-relaxed mb-6">"{t.content}"</p>
                         <div className="flex items-center gap-4 border-t border-gray-50 pt-6">
                            <div className="w-12 h-12 bg-brand-green/10 text-brand-green rounded-full flex items-center justify-center font-black">
                               {t.name.charAt(0)}
                            </div>
                            <div>
                               <div className="font-black text-gray-900 text-sm uppercase tracking-tight">{t.name}</div>
                               <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{t.role}</div>
                            </div>
                         </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* ... Outras abas (services, contact, banner) seguindo o padrão visual ... */}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
