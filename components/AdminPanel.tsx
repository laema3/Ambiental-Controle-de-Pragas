import React, { useState, useEffect } from 'react';
import { X, Save, Settings, Upload, Lock, User, Key, LogIn, AlertCircle, LayoutDashboard, Inbox, Image as ImageIcon, Trash2, Database, Globe, Flame, ExternalLink, HelpCircle } from 'lucide-react';
import { isFirebaseConfigured, saveFirebaseConfig, fetchLeads, saveBannerSettings } from '../services/firebase';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  currentHeroImage: string;
  onUpdateHeroImage: (url: string) => void;
}

type Tab = 'dashboard' | 'leads' | 'banner' | 'settings';

export const AdminPanel: React.FC<AdminPanelProps> = ({ isOpen, onClose, currentHeroImage, onUpdateHeroImage }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  
  const [fbConfig, setFbConfig] = useState(localStorage.getItem('firebase_config_raw') || '');
  const [leads, setLeads] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(currentHeroImage);

  useEffect(() => {
    if (activeTab === 'leads' && isFirebaseConfigured()) {
      loadLeads();
    }
  }, [activeTab]);

  const loadLeads = async () => {
    setLoading(true);
    try {
      const data = await fetchLeads();
      setLeads(data);
    } catch (error) {
      console.error("Erro ao carregar leads:", error);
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
      setAuthError('Use usuário: admin e senha: admin');
    }
  };

  const handleSaveConfig = () => {
    try {
      const input = fbConfig.trim();
      if (!input) return;

      // Extrator Inteligente: Busca o objeto {...} dentro da string colada
      const match = input.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Objeto de configuração não encontrado.");

      const objectStr = match[0];
      
      // Converte Objeto JS em JSON válido de forma segura para o navegador
      // Remove comentários e aspas simples
      const sanitized = objectStr
        .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1') // Remove comentários // e /* */
        .replace(/([{,])\s*([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')  // Adiciona aspas nas chaves
        .replace(/'/g, '"')                                  // Troca aspas simples por duplas
        .replace(/,(\s*[}\]])/g, '$1');                     // Remove vírgulas extras no final

      const parsed = JSON.parse(sanitized);
      
      if (!parsed.apiKey || !parsed.projectId) {
        throw new Error("O código colado não parece conter as chaves 'apiKey' ou 'projectId'.");
      }

      saveFirebaseConfig(parsed);
      localStorage.setItem('firebase_config_raw', input); // Salva o original para exibição
      
      alert('Firebase conectado com sucesso! Recarregando para ativar...');
      window.location.reload();
    } catch (e: any) {
      alert(`Erro na Configuração: ${e.message}\n\nCertifique-se de colar o bloco que começa com '{' e termina com '}'.`);
      console.error(e);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setImageUrl(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const saveBanner = async () => {
    setLoading(true);
    try {
      onUpdateHeroImage(imageUrl);
      if (isFirebaseConfigured()) {
        await saveBannerSettings(imageUrl);
        alert('Site atualizado com sucesso!');
      } else {
        alert('Imagem atualizada localmente. Conecte o Firebase para salvar no banco.');
      }
    } catch (error) {
      alert('Erro ao salvar. Verifique se as Regras do Firestore permitem escrita.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-blue/95 backdrop-blur-md p-0 md:p-6 text-gray-800">
      <div className="bg-white w-full max-w-6xl h-full md:h-[90vh] rounded-none md:rounded-3xl shadow-2xl flex flex-col md:flex-row overflow-hidden border border-white/20">
        
        {!isAuthenticated ? (
          <div className="flex-1 flex items-center justify-center p-6 bg-slate-50">
            <form onSubmit={handleLogin} className="w-full max-w-sm bg-white p-10 rounded-3xl shadow-xl border border-gray-100">
               <div className="text-center mb-10">
                <div className="w-20 h-20 bg-brand-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Lock size={32} className="text-brand-green" />
                </div>
                <h2 className="text-2xl font-black text-gray-900">Acesso Restrito</h2>
                <p className="text-sm text-gray-500">Painel Administrativo Ambiental</p>
              </div>

              {authError && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-100 flex items-center gap-2">
                  <AlertCircle size={14} /> {authError}
                </div>
              )}

              <div className="space-y-4">
                <input 
                  type="text" placeholder="Usuário" 
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green"
                  value={username} onChange={e => setUsername(e.target.value)}
                />
                <input 
                  type="password" placeholder="Senha" 
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:ring-2 focus:ring-brand-green"
                  value={password} onChange={e => setPassword(e.target.value)}
                />
                <button className="w-full py-4 bg-brand-green text-white font-black rounded-2xl shadow-lg hover:bg-brand-dark transition-all">
                  ENTRAR AGORA
                </button>
              </div>
              <button onClick={onClose} className="w-full mt-6 text-gray-400 text-sm font-bold hover:text-gray-600">Voltar ao site</button>
            </form>
          </div>
        ) : (
          <>
            {/* Sidebar */}
            <div className="w-full md:w-72 bg-brand-blue text-white p-8 flex flex-col">
              <div className="flex items-center gap-3 mb-12">
                <div className="bg-brand-green p-2 rounded-xl shadow-lg shadow-brand-green/30">
                  <Settings size={24} className="text-white" />
                </div>
                <span className="font-black text-xl tracking-tighter uppercase">Ambiental <span className="text-brand-green">Pro</span></span>
              </div>

              <nav className="flex-1 space-y-2">
                {[
                  { id: 'dashboard', icon: LayoutDashboard, label: 'Visão Geral' },
                  { id: 'leads', icon: Inbox, label: 'Orçamentos' },
                  { id: 'banner', icon: ImageIcon, label: 'Design Site' },
                  { id: 'settings', icon: Database, label: 'Config. Firebase' }
                ].map((item) => (
                  <button 
                    key={item.id}
                    onClick={() => setActiveTab(item.id as Tab)}
                    className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-bold text-sm ${activeTab === item.id ? 'bg-brand-green text-white shadow-lg shadow-brand-green/20' : 'hover:bg-white/5 text-gray-400'}`}
                  >
                    <item.icon size={20} /> {item.label}
                  </button>
                ))}
              </nav>

              <button onClick={() => setIsAuthenticated(false)} className="mt-auto flex items-center gap-3 px-5 py-4 text-gray-500 hover:text-white font-bold text-sm transition-colors">
                <X size={20} /> Sair do Painel
              </button>
            </div>

            {/* Main Content */}
            <div className="flex-1 bg-slate-50 overflow-y-auto p-10">
              {activeTab === 'dashboard' && (
                <div className="animate-fade-in">
                  <h1 className="text-3xl font-black text-gray-900 mb-10">Visão Geral</h1>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                      <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-2">Conexão Banco</p>
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${isFirebaseConfigured() ? 'bg-green-500 shadow-lg shadow-green-500/50' : 'bg-red-500'}`}></div>
                        <span className="font-black text-lg text-gray-800 uppercase tracking-tight">{isFirebaseConfigured() ? 'Online' : 'Desconectado'}</span>
                      </div>
                    </div>
                    <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
                      <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-2">Total de Orçamentos</p>
                      <span className="font-black text-3xl text-brand-blue">{leads.length}</span>
                    </div>
                  </div>

                  {!isFirebaseConfigured() && (
                    <div className="bg-orange-500 p-10 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between shadow-2xl shadow-orange-500/20">
                      <div>
                        <h3 className="text-2xl font-black mb-2">Conectar ao Firebase</h3>
                        <p className="text-orange-50 text-sm font-medium">Ative o recebimento de leads configurando seu projeto.</p>
                      </div>
                      <button onClick={() => setActiveTab('settings')} className="mt-6 md:mt-0 px-8 py-4 bg-white text-orange-600 font-black rounded-2xl shadow-xl hover:scale-105 transition-transform">Configurar Agora</button>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="animate-fade-in max-w-3xl">
                   <div className="flex items-center gap-4 mb-10">
                      <h1 className="text-3xl font-black text-gray-900">Configuração Firebase</h1>
                      <a href="https://console.firebase.google.com" target="_blank" className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors">
                        <ExternalLink size={18} />
                      </a>
                   </div>

                   <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
                      <div className="mb-8 p-6 bg-blue-50 rounded-2xl border border-blue-100 flex items-start gap-4">
                        <HelpCircle className="text-blue-500 flex-shrink-0" size={24} />
                        <div>
                          <h4 className="font-black text-blue-900 text-sm mb-2 uppercase">Como obter o código?</h4>
                          <p className="text-xs text-blue-700 leading-relaxed font-medium">
                            No Console do Firebase, vá em <b>Configurações do Projeto > Seus Apps</b>. 
                            Copie todo o bloco que contém <code>apiKey</code>, <code>projectId</code>, etc. 
                            Pode colar o código completo, o sistema extrai o que precisa automaticamente!
                          </p>
                        </div>
                      </div>

                      <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">Cole o objeto firebaseConfig aqui:</label>
                      <textarea 
                        rows={10}
                        className="w-full p-6 bg-gray-50 border-2 border-gray-100 rounded-3xl font-mono text-xs outline-none focus:ring-4 focus:ring-brand-green/10 focus:border-brand-green/30 transition-all resize-none shadow-inner"
                        placeholder='const firebaseConfig = { ... };'
                        value={fbConfig}
                        onChange={e => setFbConfig(e.target.value)}
                      ></textarea>
                      
                      <button 
                        onClick={handleSaveConfig} 
                        className="w-full mt-8 py-5 bg-brand-blue text-white font-black rounded-2xl flex items-center justify-center gap-3 shadow-2xl shadow-brand-blue/20 hover:bg-brand-dark active:scale-[0.98] transition-all"
                      >
                        <Save size={20} /> ATIVAR CONEXÃO REAL
                      </button>
                   </div>
                </div>
              )}

              {activeTab === 'leads' && (
                <div className="animate-fade-in">
                  <div className="flex justify-between items-center mb-10">
                    <h1 className="text-3xl font-black text-gray-900">Mensagens Recebidas</h1>
                    <button onClick={loadLeads} className="flex items-center gap-2 px-6 py-3 bg-brand-green/10 text-brand-green font-black rounded-xl hover:bg-brand-green hover:text-white transition-all">
                      <Database size={18} /> ATUALIZAR
                    </button>
                  </div>

                  {!isFirebaseConfigured() ? (
                    <div className="text-center py-24 bg-white rounded-[2.5rem] border-4 border-dashed border-gray-100">
                      <Inbox size={80} className="mx-auto text-gray-200 mb-6" />
                      <p className="text-gray-400 font-bold max-w-xs mx-auto">Conecte o Firebase nas configurações para visualizar leads reais.</p>
                    </div>
                  ) : (
                    <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
                      <table className="w-full text-left">
                        <thead className="bg-gray-50 text-gray-400 text-[10px] font-black uppercase tracking-[0.2em]">
                          <tr>
                            <th className="px-8 py-6">Data</th>
                            <th className="px-8 py-6">Cliente</th>
                            <th className="px-8 py-6">Tipo</th>
                            <th className="px-8 py-6">Contato</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50 font-medium">
                          {leads.length === 0 && (
                            <tr><td colSpan={4} className="px-8 py-20 text-center text-gray-300">Nenhum orçamento solicitado ainda.</td></tr>
                          )}
                          {leads.map(lead => (
                            <tr key={lead.id} className="group hover:bg-slate-50 transition-colors">
                              <td className="px-8 py-6">
                                <div className="text-xs text-gray-400 font-bold">{new Date(lead.created_at).toLocaleDateString('pt-BR')}</div>
                                <div className="text-[10px] text-gray-300 font-bold">{new Date(lead.created_at).toLocaleTimeString('pt-BR')}</div>
                              </td>
                              <td className="px-8 py-6 font-black text-gray-900">{lead.nome}</td>
                              <td className="px-8 py-6">
                                <span className="px-3 py-1 bg-orange-100 text-orange-700 text-[10px] font-black rounded-full uppercase tracking-tighter">
                                  {lead.praga || 'Geral'}
                                </span>
                              </td>
                              <td className="px-8 py-6 font-bold text-gray-600">{lead.telefone}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'banner' && (
                <div className="animate-fade-in max-w-3xl">
                  <h1 className="text-3xl font-black text-gray-900 mb-10">Design da Capa</h1>
                  <div className="bg-white p-10 rounded-[2.5rem] border border-gray-100 space-y-8">
                    <div>
                      <label className="block text-xs font-black text-gray-400 uppercase tracking-widest mb-6">Imagem Principal (Hero)</label>
                      <div className="aspect-video bg-gray-50 rounded-[2rem] overflow-hidden relative group border-4 border-dashed border-gray-100 flex items-center justify-center transition-all hover:border-brand-green/30">
                        {imageUrl ? (
                          <img src={imageUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                        ) : (
                          <ImageIcon size={60} className="text-gray-200" />
                        )}
                        <label className="absolute inset-0 bg-brand-blue/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center cursor-pointer text-white backdrop-blur-sm">
                          <input type="file" className="hidden" onChange={handleFileUpload} />
                          <Upload size={32} className="mb-2" />
                          <span className="font-black text-xs tracking-widest uppercase">Alterar Foto</span>
                        </label>
                      </div>
                    </div>
                    
                    <button 
                      onClick={saveBanner} 
                      disabled={loading}
                      className="w-full py-5 bg-brand-green text-white font-black rounded-2xl flex items-center justify-center gap-3 shadow-2xl shadow-brand-green/20 hover:bg-brand-dark transition-all disabled:opacity-50"
                    >
                      <Save size={20} /> {loading ? 'PROCESSANDO...' : 'PUBLICAR NO SITE'}
                    </button>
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