
import React, { useState, useEffect, useRef } from 'react';
import { 
  X, Save, Settings, Upload, Lock, User, Key, LogIn, AlertCircle, 
  LayoutDashboard, Inbox, Image as ImageIcon, Database, Flame, 
  ExternalLink, HelpCircle, ShieldCheck, Briefcase, MessageSquare, 
  Phone, Trash2, Check, Clock, TrendingUp, Plus, Edit2, Star, Radio,
  Instagram, Mail, MapPin, FileImage, CloudUpload
} from 'lucide-react';
import { 
  isFirebaseConfigured, saveFirebaseConfig, fetchLeads, saveBannerSettings, 
  updateLeadStatus, deleteLead, fetchServices, saveService, 
  fetchTestimonials, saveTestimonial, deleteTestimonial, 
  saveBusinessInfo, getBusinessInfo, isUsingFixedConfig 
} from '../services/firebase';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentHeroImage: string;
  onUpdateHeroImage: (url: string) => void;
  onUpdateBusinessInfo?: (info: any) => void;
}

type Tab = 'dashboard' | 'leads' | 'services' | 'testimonials' | 'contact' | 'banner' | 'settings';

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

  useEffect(() => {
    if (isAuthenticated && isFirebaseConfigured()) {
      loadAllData();
    }
  }, [isAuthenticated, activeTab]);

  const loadAllData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'leads' || activeTab === 'dashboard') setLeads(await fetchLeads());
      if (activeTab === 'services') setServices(await fetchServices());
      if (activeTab === 'testimonials') setTestimonials(await fetchTestimonials());
      
      const info = await getBusinessInfo();
      if (info) {
        setBusinessInfo(info as any);
      }
    } catch (e) {
      console.error("Erro ao carregar dados:", e);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("A imagem é muito grande. Tente uma imagem de até 2MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setBannerUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await saveService(editingService);
    setEditingService(null);
    loadAllData();
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await saveTestimonial(newTestimonial);
    setNewTestimonial({ name: '', role: '', content: '', rating: 5 });
    loadAllData();
  };

  const handleSaveBusinessInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await saveBusinessInfo(businessInfo);
    if (onUpdateBusinessInfo) onUpdateBusinessInfo(businessInfo);
    setLoading(false);
    alert('Informações de contato atualizadas!');
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await saveBannerSettings(bannerUrl);
      onUpdateHeroImage(bannerUrl);
      alert('Imagem da capa atualizada com sucesso!');
    } catch (err) {
      alert('Erro ao salvar imagem. Verifique o tamanho ou tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async () => {
    const newStatus = businessInfo.status === 'online' ? 'offline' : 'online';
    const updatedInfo = { ...businessInfo, status: newStatus };
    setBusinessInfo(updatedInfo);
    await saveBusinessInfo(updatedInfo);
    if (onUpdateBusinessInfo) onUpdateBusinessInfo(updatedInfo);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-blue/95 backdrop-blur-md p-0 md:p-4 text-gray-800">
      <div className="bg-white w-full max-w-7xl h-full md:h-[95vh] rounded-none md:rounded-[2rem] shadow-2xl flex flex-col md:flex-row overflow-hidden border border-white/20">
        
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-12 rounded-[2.5rem] shadow-2xl border border-gray-100 animate-fade-in">
               <div className="text-center mb-8">
                <div className="w-16 h-16 bg-brand-green/10 rounded-3xl flex items-center justify-center mx-auto mb-4 rotate-3">
                  <Lock size={28} className="text-brand-green" />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Admin Login</h2>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Usuário (admin)" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green" value={username} onChange={e => setUsername(e.target.value)} />
                <input type="password" placeholder="Senha (admin)" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green" value={password} onChange={e => setPassword(e.target.value)} />
                {authError && <p className="text-red-500 text-xs font-bold text-center">{authError}</p>}
                <button className="w-full py-4 bg-brand-green text-white font-black rounded-2xl shadow-lg hover:bg-brand-dark transition-all text-sm uppercase tracking-widest">Acessar Painel</button>
              </div>
              <button type="button" onClick={onClose} className="w-full mt-6 text-gray-400 text-sm font-bold uppercase tracking-widest hover:text-brand-blue">Voltar ao Site</button>
            </form>
          </div>
        ) : (
          <>
            {/* Sidebar */}
            <div className="w-full md:w-72 bg-brand-blue text-white p-8 flex flex-col border-r border-white/5">
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-brand-green rounded-xl flex items-center justify-center shadow-lg shadow-brand-green/20">
                    <Flame size={20} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tighter leading-none uppercase">Ambiental</h3>
                    <p className="text-[10px] text-brand-green font-black uppercase tracking-widest">Gerenciador de Conteúdo</p>
                  </div>
                </div>
              </div>

              <nav className="flex-1 space-y-1.5">
                {[
                  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
                  { id: 'leads', icon: Inbox, label: 'Orçamentos' },
                  { id: 'services', icon: Briefcase, label: 'Serviços' },
                  { id: 'testimonials', icon: MessageSquare, label: 'Depoimentos' },
                  { id: 'contact', icon: Phone, label: 'Contatos' },
                  { id: 'banner', icon: ImageIcon, label: 'Imagens' },
                  { id: 'settings', icon: Database, label: 'Configurações' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id as Tab)}
                    className={`w-full flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all font-bold text-xs uppercase tracking-wider ${activeTab === item.id ? 'bg-brand-green text-white shadow-lg' : 'hover:bg-white/5 text-gray-400'}`}
                  >
                    <item.icon size={18} /> {item.label}
                  </button>
                ))}
              </nav>

              <button onClick={() => setIsAuthenticated(false)} className="mt-8 flex items-center gap-3 px-5 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-all font-black text-xs uppercase tracking-widest">
                <X size={18} /> Sair
              </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 bg-slate-50 overflow-y-auto p-6 md:p-12 pb-24">
              
              {activeTab === 'dashboard' && (
                <div className="animate-fade-in space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <div>
                      <h1 className="text-2xl font-black text-gray-900 tracking-tight">Status do Atendimento</h1>
                      <p className="text-sm text-gray-400">Clique para alternar a disponibilidade no site.</p>
                    </div>
                    <button 
                      onClick={handleToggleStatus}
                      className={`flex items-center gap-4 px-8 py-4 rounded-3xl transition-all duration-500 ${businessInfo.status === 'online' ? 'bg-brand-green text-white shadow-xl shadow-brand-green/20' : 'bg-gray-200 text-gray-500'}`}
                    >
                      <div className={`w-4 h-4 rounded-full ${businessInfo.status === 'online' ? 'bg-white animate-pulse' : 'bg-gray-400'}`}></div>
                      <span className="font-black text-sm uppercase tracking-widest">{businessInfo.status === 'online' ? 'ONLINE' : 'OFFLINE'}</span>
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                       <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Total de Orçamentos</p>
                       <div className="flex items-end justify-between">
                        <span className="text-5xl font-black text-brand-blue">{leads.length}</span>
                        <TrendingUp className="text-brand-green" size={24} />
                       </div>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-2 text-gray-900">
                       <Clock size={20} className="text-brand-green" /> Atividades Recentes
                    </h3>
                    <div className="space-y-4">
                      {leads.length > 0 ? leads.slice(0, 5).map(lead => (
                        <div key={lead.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-gray-100">
                          <div>
                            <p className="font-black text-gray-900">{lead.nome}</p>
                            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">{lead.praga} • {new Date(lead.created_at).toLocaleDateString()}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${lead.status === 'atendido' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                            {lead.status || 'pendente'}
                          </span>
                        </div>
                      )) : <p className="text-gray-400 text-sm italic">Nenhum dado disponível.</p>}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'leads' && (
                <div className="animate-fade-in space-y-6">
                  <h1 className="text-3xl font-black text-gray-900">Orçamentos Recebidos</h1>
                  <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full text-left">
                      <thead className="bg-gray-50 border-b border-gray-100">
                        <tr className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">
                          <th className="px-8 py-6">Cliente</th>
                          <th className="px-8 py-6">Problema</th>
                          <th className="px-8 py-6">Status</th>
                          <th className="px-8 py-6">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {leads.map(lead => (
                          <tr key={lead.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-8 py-6">
                              <div className="font-black text-gray-900">{lead.nome}</div>
                              <div className="text-xs text-gray-400 font-bold">{lead.telefone}</div>
                            </td>
                            <td className="px-8 py-6">
                               <span className="px-3 py-1 bg-brand-blue/5 text-brand-blue text-[10px] font-black rounded-full uppercase">
                                {lead.praga}
                              </span>
                            </td>
                            <td className="px-8 py-6">
                               <button 
                                onClick={() => updateLeadStatus(lead.id, lead.status === 'atendido' ? 'pendente' : 'atendido').then(loadAllData)}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-black uppercase transition-all ${lead.status === 'atendido' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}
                              >
                                {lead.status === 'atendido' ? <Check size={12}/> : <Clock size={12}/>}
                                {lead.status || 'Pendente'}
                              </button>
                            </td>
                            <td className="px-8 py-6">
                               <button onClick={() => deleteLead(lead.id).then(loadAllData)} className="p-2 text-gray-300 hover:text-red-500 transition-colors">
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

              {activeTab === 'services' && (
                <div className="animate-fade-in space-y-8">
                  <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-black text-gray-900">Serviços Oferecidos</h1>
                    <button 
                      onClick={() => setEditingService({ title: '', description: '', iconName: 'Bug' })}
                      className="flex items-center gap-2 px-6 py-3 bg-brand-green text-white font-black rounded-xl shadow-lg hover:bg-brand-dark transition-all"
                    >
                      <Plus size={18} /> NOVO SERVIÇO
                    </button>
                  </div>

                  {editingService && (
                    <div className="bg-white p-8 rounded-[2rem] border-2 border-brand-green shadow-xl mb-8">
                      <form onSubmit={handleSaveService} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Título do Serviço</label>
                          <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" value={editingService.title} onChange={e => setEditingService({...editingService, title: e.target.value})} required />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Ícone</label>
                          <select className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" value={editingService.iconName} onChange={e => setEditingService({...editingService, iconName: e.target.value})}>
                            <option value="Bug">Cupins</option>
                            <option value="Rat">Roedores</option>
                            <option value="SprayCan">Baratas/Insetos</option>
                            <option value="Droplets">Limpeza</option>
                            <option value="Briefcase">Empresas</option>
                          </select>
                        </div>
                        <div className="md:col-span-2 space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Descrição</label>
                          <textarea className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" rows={3} value={editingService.description} onChange={e => setEditingService({...editingService, description: e.target.value})} required />
                        </div>
                        <div className="flex gap-4">
                          <button type="submit" className="px-8 py-3 bg-brand-green text-white font-black rounded-xl">SALVAR SERVIÇO</button>
                          <button type="button" onClick={() => setEditingService(null)} className="px-8 py-3 bg-gray-100 text-gray-500 font-black rounded-xl">CANCELAR</button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {services.map(service => (
                      <div key={service.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-start justify-between">
                         <div className="flex gap-4">
                           <div className="w-12 h-12 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green">
                             <Briefcase size={24} />
                           </div>
                           <div>
                             <h4 className="font-black text-gray-900">{service.title}</h4>
                             <p className="text-xs text-gray-500 leading-relaxed">{service.description}</p>
                           </div>
                         </div>
                         <button onClick={() => setEditingService(service)} className="p-2 text-brand-blue hover:bg-slate-50 rounded-lg">
                           <Edit2 size={16}/>
                         </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'testimonials' && (
                <div className="animate-fade-in space-y-8">
                  <h1 className="text-3xl font-black text-gray-900">Depoimentos Google</h1>
                  
                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <form onSubmit={handleSaveTestimonial} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input className="px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" placeholder="Nome do Cliente" value={newTestimonial.name} onChange={e => setNewTestimonial({...newTestimonial, name: e.target.value})} required />
                        <input className="px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" placeholder="Cidade/Estado" value={newTestimonial.role} onChange={e => setNewTestimonial({...newTestimonial, role: e.target.value})} required />
                        <select className="px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" value={newTestimonial.rating} onChange={e => setNewTestimonial({...newTestimonial, rating: parseInt(e.target.value)})}>
                          <option value="5">5 Estrelas</option>
                          <option value="4">4 Estrelas</option>
                        </select>
                      </div>
                      <textarea className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" placeholder="O que o cliente disse?" rows={3} value={newTestimonial.content} onChange={e => setNewTestimonial({...newTestimonial, content: e.target.value})} required />
                      <button type="submit" className="w-full py-4 bg-brand-green text-white font-black rounded-xl shadow-lg">ADICIONAR AVALIAÇÃO</button>
                    </form>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {testimonials.map(t => (
                      <div key={t.id} className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-brand-blue/5 rounded-full flex items-center justify-center font-black text-brand-blue">{t.name.charAt(0)}</div>
                          <div>
                            <p className="font-black text-gray-900">{t.name} <span className="text-[10px] text-yellow-500 ml-2">★★★★★</span></p>
                            <p className="text-xs text-gray-400 italic">"{t.content}"</p>
                          </div>
                        </div>
                        <button onClick={() => deleteTestimonial(t.id).then(loadAllData)} className="p-2 opacity-0 group-hover:opacity-100 text-red-400 hover:bg-red-50 rounded-lg">
                           <Trash2 size={16}/>
                         </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="animate-fade-in max-w-2xl space-y-8">
                  <h1 className="text-3xl font-black text-gray-900">Canais de Contato</h1>
                  <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <form onSubmit={handleSaveBusinessInfo} className="space-y-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><Phone size={12}/> WhatsApp</label>
                        <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" value={businessInfo.whatsapp} onChange={e => setBusinessInfo({...businessInfo, whatsapp: e.target.value})} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><Mail size={12}/> E-mail</label>
                        <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" value={businessInfo.email} onChange={e => setBusinessInfo({...businessInfo, email: e.target.value})} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><MapPin size={12}/> Endereço/Cidade</label>
                        <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" value={businessInfo.address} onChange={e => setBusinessInfo({...businessInfo, address: e.target.value})} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest flex items-center gap-2"><Instagram size={12}/> Instagram</label>
                        <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" value={businessInfo.instagram} onChange={e => setBusinessInfo({...businessInfo, instagram: e.target.value})} />
                      </div>
                      <button type="submit" className="w-full py-5 bg-brand-blue text-white font-black rounded-2xl shadow-lg hover:bg-brand-dark transition-all">ATUALIZAR CONTATOS</button>
                    </form>
                  </div>
                </div>
              )}

              {activeTab === 'banner' && (
                <div className="animate-fade-in max-w-2xl space-y-8 pb-20">
                  <h1 className="text-3xl font-black text-gray-900">Banner Principal</h1>
                  
                  <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-8">
                    {/* Preview Area */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Pré-visualização da Capa</label>
                      <div className="rounded-3xl overflow-hidden h-64 bg-slate-100 border border-slate-200 relative group">
                        <img src={bannerUrl} alt="Preview" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                           <ImageIcon size={48} className="text-white drop-shadow-lg" />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-8">
                      {/* Upload Option */}
                      <div className="space-y-4">
                         <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block">Upload de Arquivo</label>
                         <div 
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-gray-200 rounded-3xl p-12 flex flex-col items-center justify-center cursor-pointer hover:border-brand-green hover:bg-brand-green/5 transition-all group"
                         >
                            <div className="w-16 h-16 bg-brand-green/10 rounded-full flex items-center justify-center text-brand-green mb-4 group-hover:scale-110 transition-transform">
                              <CloudUpload size={32} />
                            </div>
                            <p className="font-black text-gray-700 uppercase text-xs tracking-widest">Clique para selecionar</p>
                            <p className="text-[10px] text-gray-400 mt-1 uppercase">JPEG, PNG ou WEBP (Max 2MB)</p>
                            <input 
                              ref={fileInputRef}
                              type="file" 
                              className="hidden" 
                              accept="image/*" 
                              onChange={handleFileChange}
                            />
                         </div>
                      </div>

                      {/* URL Option */}
                      <div className="space-y-4">
                        <div className="flex items-center gap-4 text-gray-300">
                          <div className="flex-1 h-px bg-gray-100"></div>
                          <span className="text-[10px] font-black uppercase tracking-widest">Ou via Link</span>
                          <div className="flex-1 h-px bg-gray-100"></div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">URL da Imagem</label>
                          <input 
                            className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none font-mono text-xs focus:ring-2 focus:ring-brand-green transition-all" 
                            placeholder="https://exemplo.com/imagem.jpg"
                            value={bannerUrl.startsWith('data:') ? '' : bannerUrl} 
                            onChange={e => setBannerUrl(e.target.value)} 
                          />
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={handleSaveBanner}
                      disabled={loading}
                      className="w-full py-5 bg-brand-green text-white font-black rounded-2xl shadow-xl shadow-brand-green/20 hover:bg-brand-dark transition-all flex items-center justify-center gap-3"
                    >
                      {loading ? <Clock className="animate-spin" /> : <Save size={20} />}
                      {loading ? 'SALVANDO...' : 'SALVAR ALTERAÇÕES'}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="animate-fade-in max-w-3xl space-y-8">
                  <h1 className="text-3xl font-black text-gray-900 tracking-tight">Configurações de Sistema</h1>
                  {isUsingFixedConfig() && (
                    <div className="bg-brand-green/10 border border-brand-green/20 p-8 rounded-[2.5rem] flex items-center gap-6">
                      <div className="w-16 h-16 bg-brand-green rounded-full flex items-center justify-center text-white shadow-lg">
                        <ShieldCheck size={32} />
                      </div>
                      <div>
                        <h4 className="font-black text-brand-dark uppercase text-xs tracking-widest">Configuração Protegida</h4>
                        <p className="text-sm text-brand-dark/70">O Firebase está configurado permanentemente via código. Não é necessário preencher o formulário manualmente.</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
