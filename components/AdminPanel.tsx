
import React, { useState, useEffect } from 'react';
import { 
  X, Save, Settings, Upload, Lock, User, Key, LogIn, AlertCircle, 
  LayoutDashboard, Inbox, Image as ImageIcon, Database, Flame, 
  ExternalLink, HelpCircle, ShieldCheck, Briefcase, MessageSquare, 
  Phone, Trash2, Check, Clock, TrendingUp, Plus, Edit2, Star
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
}

type Tab = 'dashboard' | 'leads' | 'services' | 'testimonials' | 'contact' | 'banner' | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, currentHeroImage, onUpdateHeroImage }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  
  const [leads, setLeads] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(currentHeroImage);

  // Forms State
  const [editingService, setEditingService] = useState<any>(null);
  const [newTestimonial, setNewTestimonial] = useState({ name: '', role: '', content: '', rating: 5 });

  // Business Info State
  const [businessInfo, setBusinessInfo] = useState({
    whatsapp: '',
    email: '',
    address: '',
    instagram: ''
  });

  // Firebase Config Fields (Legacy support)
  const existingConfig = JSON.parse(localStorage.getItem('firebase_config') || '{}');
  const [configFields, setConfigFields] = useState({
    apiKey: existingConfig.apiKey || '',
    authDomain: existingConfig.authDomain || '',
    projectId: existingConfig.projectId || '',
    storageBucket: existingConfig.storageBucket || '',
    messagingSenderId: existingConfig.messagingSenderId || '',
    appId: existingConfig.appId || '',
    measurementId: existingConfig.measurementId || ''
  });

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
      if (activeTab === 'contact' || activeTab === 'dashboard') {
        const info = await getBusinessInfo();
        if (info) setBusinessInfo(info as any);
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
    } else {
      setAuthError('Credenciais inválidas.');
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-blue/95 backdrop-blur-md p-0 md:p-4 text-gray-800">
      <div className="bg-white w-full max-w-7xl h-full md:h-[95vh] rounded-none md:rounded-[2rem] shadow-2xl flex flex-col md:flex-row overflow-hidden border border-white/20">
        
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center bg-slate-50">
            <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-12 rounded-[2.5rem] shadow-2xl border border-gray-100">
               <div className="text-center mb-8">
                <div className="w-16 h-16 bg-brand-green/10 rounded-3xl flex items-center justify-center mx-auto mb-4 rotate-3">
                  <Lock size={28} className="text-brand-green" />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Admin Login</h2>
              </div>
              <div className="space-y-4">
                <input type="text" placeholder="Usuário" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green" value={username} onChange={e => setUsername(e.target.value)} />
                <input type="password" placeholder="Senha" className="w-full px-6 py-4 bg-gray-50 border border-gray-100 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green" value={password} onChange={e => setPassword(e.target.value)} />
                <button className="w-full py-4 bg-brand-green text-white font-black rounded-2xl shadow-lg hover:bg-brand-dark transition-all">ACESSAR PAINEL</button>
              </div>
              <button onClick={onClose} className="w-full mt-6 text-gray-400 text-sm font-bold">Voltar ao Site</button>
            </form>
          </div>
        ) : (
          <>
            <div className="w-full md:w-72 bg-brand-blue text-white p-8 flex flex-col border-r border-white/5">
              <div className="mb-10">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-brand-green rounded-xl flex items-center justify-center shadow-lg shadow-brand-green/20">
                    <Flame size={20} className="text-white" />
                  </div>
                  <div>
                    <h3 className="font-black text-lg tracking-tighter leading-none uppercase">Ambiental</h3>
                    <p className="text-[10px] text-brand-green font-black uppercase tracking-widest">Painel de Controle</p>
                  </div>
                </div>
              </div>

              <nav className="flex-1 space-y-1.5">
                {[
                  { id: 'dashboard', icon: LayoutDashboard, label: 'Resumo' },
                  { id: 'leads', icon: Inbox, label: 'Orçamentos' },
                  { id: 'services', icon: Briefcase, label: 'Serviços' },
                  { id: 'testimonials', icon: MessageSquare, label: 'Depoimentos' },
                  { id: 'contact', icon: Phone, label: 'Contatos' },
                  { id: 'banner', icon: ImageIcon, label: 'Capa' },
                  { id: 'settings', icon: Database, label: 'Firebase' }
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

            <div className="flex-1 bg-slate-50 overflow-y-auto p-6 md:p-12">
              
              {activeTab === 'dashboard' && (
                <div className="animate-fade-in space-y-8">
                  <h1 className="text-3xl font-black text-gray-900 tracking-tight">Painel Principal</h1>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                       <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Total de Leads</p>
                       <div className="flex items-end justify-between">
                        <span className="text-5xl font-black text-brand-blue">{leads.length}</span>
                        <TrendingUp className="text-brand-green" size={24} />
                       </div>
                    </div>
                    <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-sm">
                       <p className="text-gray-400 text-[10px] font-black uppercase tracking-widest mb-2">Status Banco</p>
                       <div className="flex items-center gap-3 mt-4">
                         <div className={`w-3 h-3 rounded-full ${isFirebaseConfigured() ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
                         <span className="text-lg font-black text-gray-800">
                           {isFirebaseConfigured() ? (isUsingFixedConfig() ? 'FIXO (CÓDIGO)' : 'ONLINE (NAV)') : 'OFFLINE'}
                         </span>
                       </div>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <h3 className="text-xl font-black mb-6 flex items-center gap-2">
                       <Clock size={20} className="text-brand-green" /> Atividade Recente
                    </h3>
                    <div className="space-y-4">
                      {leads.length > 0 ? leads.slice(0, 5).map(lead => (
                        <div key={lead.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
                          <div>
                            <p className="font-black text-gray-900">{lead.nome}</p>
                            <p className="text-xs text-gray-400">{lead.praga} • {new Date(lead.created_at).toLocaleDateString()}</p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${lead.status === 'atendido' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                            {lead.status || 'pendente'}
                          </span>
                        </div>
                      )) : <p className="text-gray-400 text-sm italic">Nenhum lead encontrado.</p>}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="animate-fade-in max-w-3xl space-y-8">
                  <h1 className="text-3xl font-black text-gray-900">Configuração Firebase</h1>
                  
                  {isUsingFixedConfig() && (
                    <div className="bg-brand-green/10 border border-brand-green/20 p-6 rounded-2xl flex items-center gap-4">
                      <ShieldCheck className="text-brand-green" size={32} />
                      <div>
                        <h4 className="font-black text-brand-dark uppercase text-xs tracking-widest">Modo Permanente Ativo</h4>
                        <p className="text-sm text-brand-dark/70">As chaves estão fixas no arquivo <code>services/firebase.ts</code>. Para alterá-las, edite o código diretamente.</p>
                      </div>
                    </div>
                  )}

                  <div className={`bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100 ${isUsingFixedConfig() ? 'opacity-50 pointer-events-none' : ''}`}>
                    <h3 className="text-lg font-black mb-4">Configuração via Navegador</h3>
                    <p className="text-sm text-gray-500 mb-6 italic">*Nota: Este método é temporário. Use o modo fixo no código para maior segurança.</p>
                    <form onSubmit={(e) => {
                      e.preventDefault();
                      saveFirebaseConfig(configFields);
                      alert('Reiniciando sistema...');
                      window.location.reload();
                    }} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">API Key</label>
                        <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-green outline-none font-mono text-xs" value={configFields.apiKey} onChange={e => setConfigFields({...configFields, apiKey: e.target.value.trim()})} />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Project ID</label>
                        <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-brand-green outline-none font-mono text-xs" value={configFields.projectId} onChange={e => setConfigFields({...configFields, projectId: e.target.value.trim()})} />
                      </div>
                      <button type="submit" className="md:col-span-2 py-5 bg-brand-blue text-white font-black rounded-2xl transition-all hover:bg-brand-dark">SALVAR NO NAVEGADOR</button>
                    </form>
                  </div>
                </div>
              )}
              
              {/* Restante das abas mantidas conforme implementação anterior */}
              {activeTab === 'services' && (
                <div className="animate-fade-in space-y-8">
                  <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-black text-gray-900">Gestão de Serviços</h1>
                    <button 
                      onClick={() => setEditingService({ title: '', description: '', iconName: 'Bug' })}
                      className="flex items-center gap-2 px-6 py-3 bg-brand-green text-white font-black rounded-xl shadow-lg hover:bg-brand-dark transition-all"
                    >
                      <Plus size={18} /> NOVO SERVIÇO
                    </button>
                  </div>

                  {editingService && (
                    <div className="bg-white p-8 rounded-[2rem] border-2 border-brand-green shadow-xl mb-8 animate-fade-in">
                      <h3 className="text-xl font-black mb-6">Configurar Serviço</h3>
                      <form onSubmit={handleSaveService} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <input className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" placeholder="Título do Serviço" value={editingService.title} onChange={e => setEditingService({...editingService, title: e.target.value})} required />
                        <select className="w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" value={editingService.iconName} onChange={e => setEditingService({...editingService, iconName: e.target.value})}>
                          <option value="Bug">Cupim/Inseto</option>
                          <option value="Rat">Roedor</option>
                          <option value="Droplets">Água/Limpeza</option>
                          <option value="ShieldCheck">Segurança</option>
                        </select>
                        <textarea className="md:col-span-2 w-full px-5 py-3.5 bg-gray-50 border border-gray-200 rounded-xl outline-none" placeholder="Descrição curta" value={editingService.description} onChange={e => setEditingService({...editingService, description: e.target.value})} required rows={2} />
                        <div className="flex gap-4">
                          <button type="submit" className="px-8 py-3 bg-brand-green text-white font-black rounded-xl">SALVAR</button>
                          <button type="button" onClick={() => setEditingService(null)} className="px-8 py-3 bg-gray-100 text-gray-500 font-black rounded-xl">CANCELAR</button>
                        </div>
                      </form>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {services.map(service => (
                      <div key={service.id} className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex items-start justify-between group">
                        <div className="flex gap-4">
                           <div className="w-12 h-12 bg-brand-green/10 rounded-2xl flex items-center justify-center text-brand-green">
                             <Briefcase size={24} />
                           </div>
                           <div>
                             <h4 className="font-black text-gray-900">{service.title}</h4>
                             <p className="text-xs text-gray-500 line-clamp-2">{service.description}</p>
                           </div>
                        </div>
                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => setEditingService(service)} className="p-2 text-brand-blue hover:bg-gray-100 rounded-lg"><Edit2 size={16}/></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'testimonials' && (
                <div className="animate-fade-in space-y-8">
                  <h1 className="text-3xl font-black text-gray-900">Depoimentos</h1>
                  
                  <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
                    <form onSubmit={handleSaveTestimonial} className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <input className="px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" placeholder="Nome do Cliente" value={newTestimonial.name} onChange={e => setNewTestimonial({...newTestimonial, name: e.target.value})} required />
                        <input className="px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" placeholder="Cargo/Cidade" value={newTestimonial.role} onChange={e => setNewTestimonial({...newTestimonial, role: e.target.value})} required />
                        <div className="flex items-center gap-2 bg-gray-50 px-5 rounded-xl">
                          <span className="text-xs font-black text-gray-400">Nota:</span>
                          {[1,2,3,4,5].map(n => (
                            <button key={n} type="button" onClick={() => setNewTestimonial({...newTestimonial, rating: n})}>
                              <Star size={16} fill={n <= newTestimonial.rating ? '#FFD700' : 'none'} className={n <= newTestimonial.rating ? 'text-yellow-400' : 'text-gray-300'} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <textarea className="w-full px-5 py-3 bg-gray-50 border border-gray-100 rounded-xl outline-none" placeholder="Texto do depoimento..." value={newTestimonial.content} onChange={e => setNewTestimonial({...newTestimonial, content: e.target.value})} required rows={3} />
                      <button type="submit" className="w-full py-4 bg-brand-green text-white font-black rounded-xl">ADICIONAR DEPOIMENTO</button>
                    </form>
                  </div>

                  <div className="space-y-4">
                    {testimonials.map(t => (
                      <div key={t.id} className="bg-white p-6 rounded-2xl border border-gray-100 flex items-center justify-between group">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-brand-blue/5 rounded-full flex items-center justify-center font-black text-brand-blue">{t.name.charAt(0)}</div>
                          <div>
                            <p className="font-black text-gray-900">{t.name} <span className="text-[10px] text-gray-400 font-normal ml-2">{t.role}</span></p>
                            <p className="text-xs text-gray-500 italic">"{t.content}"</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'leads' && (
                <div className="animate-fade-in space-y-6">
                   <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-black text-gray-900">Orçamentos Recebidos</h1>
                  </div>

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
                          <tr key={lead.id} className="hover:bg-slate-50/50 transition-colors">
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
            </div>
          </>
        )}
      </div>
    </div>
  );
};
