import React, { useState, useEffect } from 'react';
import { 
  Shield, Calendar, Clock, CheckCircle2, AlertTriangle, 
  PlusCircle, Star, Instagram, Phone, MessageSquare, 
  FileText, LogOut, Check, ChevronRight, Sparkles, 
  Bell, Building2, User, HelpCircle, ArrowRight, Loader2, Send
} from 'lucide-react';
import { 
  saveClientTicket, 
  fetchClientTickets, 
  updateClientTicketStatus,
  saveClientReview,
  fetchClientReviews,
  isFirebaseConfigured
} from '../services/firebase';

interface ClientPortalProps {
  isOpen: boolean;
  onClose: () => void;
  businessInfo: any;
}

export const ClientPortal: React.FC<ClientPortalProps> = ({ isOpen, onClose, businessInfo }) => {
  const [clientEmail, setClientEmail] = useState(() => localStorage.getItem('ambiental_client_email') || '');
  const [clientName, setClientName] = useState(() => localStorage.getItem('ambiental_client_name') || '');
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('ambiental_client_email'));
  
  const [activeTab, setActiveTab] = useState<'dashboard' | 'tickets' | 'history' | 'social' | 'notifications'>('dashboard');
  
  // New ticket state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketDescription, setTicketDescription] = useState('');
  const [ticketPriority, setTicketPriority] = useState('Normal');
  const [ticketServiceType, setTicketServiceType] = useState('Desinsetização');
  const [submittingTicket, setSubmittingTicket] = useState(false);
  const [ticketSuccess, setTicketSuccess] = useState(false);
  
  const [tickets, setTickets] = useState<any[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  
  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedServiceForReview, setSelectedServiceForReview] = useState<any>(null);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  
  const [loadingData, setLoadingData] = useState(false);

  // Mock service history for client
  const [serviceHistory, setServiceHistory] = useState([
    {
      id: 'srv-1',
      title: 'Desinsetização Preventiva Geral',
      date: '2026-03-10',
      technician: 'Carlos Eduardo',
      status: 'Concluído',
      certificateNumber: 'AMB-2026-8941',
      nextVisitDate: '2026-06-10',
      productsUsed: 'K-othrine Pro / Deltamax (Certificado ANVISA)',
      reviewed: false
    },
    {
      id: 'srv-2',
      title: 'Desratização e Controle de Roedores',
      date: '2026-01-15',
      technician: 'Marcos Silva',
      status: 'Concluído',
      certificateNumber: 'AMB-2026-7230',
      nextVisitDate: '2026-04-15',
      productsUsed: 'Blocos Parafinados Brodifacoum',
      reviewed: true
    }
  ]);

  // Social media mock posts
  const socialPosts = [
    {
      id: 'p1',
      image: 'https://images.unsplash.com/photo-1584467735871-8e8536136d93?q=80&w=800&auto=format&fit=crop',
      caption: 'Proteção contra cupins em estruturas de madeira exige tecnologia e imunização preventiva. Conte com a Ambiental para garantir 5 anos de tranquilidade! 🛡️🪵 #ControleDePragas #Uberaba',
      likes: 142,
      comments: 18,
      date: 'Há 2 dias',
      url: 'https://instagram.com'
    },
    {
      id: 'p2',
      image: 'https://images.unsplash.com/photo-1558449028-b53a39d100fc?q=80&w=800&auto=format&fit=crop',
      caption: 'Você sabia que a limpeza de caixa d’água deve ser feita a cada 6 meses? Água pura e livre de bactérias para sua família ou empresa. Agende sua higienização! 💧✨',
      likes: 210,
      comments: 24,
      date: 'Há 5 dias',
      url: 'https://instagram.com'
    },
    {
      id: 'p3',
      image: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=800&auto=format&fit=crop',
      caption: 'Equipe Ambiental treinada e equipada com EPIs de última geração para desinsetização em condomínios comerciais e residenciais. Segurança total e laudo técnico ANVISA! 🏢🔍',
      likes: 98,
      comments: 9,
      date: 'Há 1 semana',
      url: 'https://instagram.com'
    }
  ];

  useEffect(() => {
    if (isLoggedIn && clientEmail) {
      loadClientData();
    }
  }, [isLoggedIn, clientEmail]);

  const loadClientData = async () => {
    setLoadingData(true);
    try {
      const fetchedTickets = await fetchClientTickets(clientEmail);
      setTickets(fetchedTickets);
      const fetchedReviews = await fetchClientReviews();
      setReviews(fetchedReviews);
    } catch (e) {
      console.error("Erro ao carregar dados do cliente:", e);
    } finally {
      setLoadingData(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientEmail.trim() || !clientName.trim()) {
      alert("Por favor, preencha seu nome e e-mail.");
      return;
    }
    localStorage.setItem('ambiental_client_email', clientEmail);
    localStorage.setItem('ambiental_client_name', clientName);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('ambiental_client_email');
    localStorage.removeItem('ambiental_client_name');
    setIsLoggedIn(false);
    setClientEmail('');
    setClientName('');
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketDescription.trim()) {
      alert("Por favor, preencha o assunto e a descrição da solicitação.");
      return;
    }

    setSubmittingTicket(true);
    const newTicket = {
      name: clientName,
      email: clientEmail,
      phone: businessInfo.whatsapp,
      serviceType: ticketServiceType,
      subject: ticketSubject,
      description: ticketDescription,
      priority: ticketPriority
    };

    const ticketId = await saveClientTicket(newTicket);
    if (ticketId) {
      setTicketSuccess(true);
      setTicketSubject('');
      setTicketDescription('');
      setTimeout(() => setTicketSuccess(false), 4000);
      loadClientData();
    } else {
      alert("Erro ao enviar chamado. Tente novamente.");
    }
    setSubmittingTicket(false);
  };

  const handleOpenReview = (service: any) => {
    setSelectedServiceForReview(service);
    setRating(5);
    setReviewComment('');
    setReviewModalOpen(true);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedServiceForReview) return;

    setSubmittingReview(true);
    const reviewData = {
      clientName,
      clientEmail,
      serviceTitle: selectedServiceForReview.title,
      rating,
      comment: reviewComment,
      date: new Date().toISOString()
    };

    const id = await saveClientReview(reviewData);
    if (id) {
      // Mark as reviewed locally
      setServiceHistory(prev => prev.map(s => s.id === selectedServiceForReview.id ? { ...s, reviewed: true } : s));
      alert("Avaliação enviada com sucesso! Muito obrigado pelo feedback.");
      setReviewModalOpen(false);
    } else {
      alert("Erro ao salvar avaliação.");
    }
    setSubmittingReview(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[99999] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-5xl h-[92vh] sm:rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-fade-in border border-white/20 relative">
        
        {/* Top Header */}
        <div className="bg-brand-blue text-white px-6 py-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-green/20 flex items-center justify-center text-brand-green">
              <Shield size={24} />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-yellow-400 text-lg uppercase tracking-tight flex items-center gap-2">
                Portal do Cliente <span className="text-[10px] bg-brand-green text-white px-2 py-0.5 rounded-full font-bold">App Exclusivo</span>
              </h2>
              <p className="text-xs text-slate-300 font-medium">Ambiental Controle de Pragas • Uberaba e Região</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isLoggedIn && (
              <button 
                onClick={handleLogout}
                className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white bg-white/5 px-3 py-2 rounded-xl transition-colors"
                title="Sair da conta"
              >
                <LogOut size={16} /> Sair
              </button>
            )}
            <button 
              onClick={onClose}
              className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content Body */}
        {!isLoggedIn ? (
          <div className="flex-1 flex items-center justify-center p-6 bg-slate-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-brand-green/5 rounded-full blur-3xl -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-blue/5 rounded-full blur-3xl -ml-32 -mb-32"></div>

            <div className="bg-white p-8 sm:p-12 rounded-[2.5rem] shadow-xl border border-slate-100 max-w-md w-full relative z-10">
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-brand-green/10 text-brand-green rounded-3xl flex items-center justify-center mx-auto mb-4">
                  <User size={32} />
                </div>
                <h3 className="font-display text-2xl font-extrabold text-yellow-500 uppercase tracking-tight">Área do Cliente</h3>
                <p className="text-xs text-slate-500 font-medium mt-1">Acesse seu aplicativo exclusivo para acompanhar chamados, laudos, avaliações e datas de visitas.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Seu Nome / Empresa</label>
                  <input 
                    type="text"
                    required
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="Ex: João da Silva / Supermercado"
                    className="w-full mt-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-sm outline-none focus:border-brand-green focus:bg-white transition-all"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Seu E-mail ou Telefone (WhatsApp)</label>
                  <input 
                    type="text"
                    required
                    value={clientEmail}
                    onChange={e => setClientEmail(e.target.value)}
                    placeholder="seuemail@exemplo.com"
                    className="w-full mt-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-sm outline-none focus:border-brand-green focus:bg-white transition-all"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-4 bg-brand-green hover:bg-brand-dark text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-brand-green/20 transition-all transform hover:scale-[1.02] flex items-center justify-center gap-2 mt-2"
                >
                  Entrar no Meu App <ArrowRight size={16} />
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                <button 
                  onClick={() => {
                    setClientName('Cliente Demonstração');
                    setClientEmail('cliente@ambiental.com');
                    setIsLoggedIn(true);
                  }}
                  className="text-[11px] font-bold text-brand-green hover:underline uppercase tracking-wider"
                >
                  ⚡ Testar Acesso com Conta Demonstração
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row overflow-hidden bg-slate-50">
            
            {/* Sidebar Navigation */}
            <div className="w-full md:w-64 bg-white border-r border-slate-200 p-4 flex md:flex-col gap-2 shrink-0 overflow-x-auto">
              <div className="hidden md:block p-4 mb-2 bg-brand-green/10 rounded-2xl">
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-green">Bem-vindo(a),</p>
                <p className="font-black text-slate-900 text-sm truncate">{clientName}</p>
                <p className="text-[10px] text-slate-500 truncate">{clientEmail}</p>
              </div>

              {[
                { id: 'dashboard', label: 'Início / Resumo', icon: <Shield size={18} /> },
                { id: 'tickets', label: 'Abrir Chamados', icon: <PlusCircle size={18} /> },
                { id: 'history', label: 'Histórico & Laudos', icon: <FileText size={18} /> },
                { id: 'social', label: 'Redes Sociais & Dicas', icon: <Instagram size={18} /> },
                { id: 'notifications', label: 'Notificações & Visitas', icon: <Bell size={18} /> }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-3 px-5 py-3.5 rounded-2xl font-black text-xs uppercase tracking-wider transition-all text-left whitespace-nowrap ${
                    activeTab === tab.id 
                    ? 'bg-brand-green text-white shadow-lg shadow-brand-green/20' 
                    : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab.icon} {tab.label}
                </button>
              ))}

              <div className="mt-auto hidden md:block pt-4 border-t border-slate-100">
                <a 
                  href={`https://wa.me/55${businessInfo.whatsapp.replace(/\D/g, '')}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-3 bg-emerald-50 text-emerald-700 rounded-2xl font-bold text-xs hover:bg-emerald-100 transition-colors"
                >
                  <Phone size={16} /> Suporte WhatsApp
                </a>
              </div>
            </div>

            {/* Main Content Area */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8">
              
              {/* TAB: DASHBOARD */}
              {activeTab === 'dashboard' && (
                <div className="space-y-6 animate-fade-in">
                  
                  {/* Banner Countdown Next Visit */}
                  <div className="bg-gradient-to-r from-brand-blue to-emerald-900 text-white p-6 sm:p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-brand-green/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
                    <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                      <div>
                        <span className="bg-brand-green text-white px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                          🛡️ Garantia Ativa
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-yellow-400 uppercase tracking-tight mt-3">Próxima Visita Preventiva</h3>
                        <p className="text-slate-300 text-xs sm:text-sm mt-1 max-w-lg">
                          Sua última desinsetização foi realizada em 10/03/2026. Nossa equipe entrará em contato para o reforço trimestral.
                        </p>
                      </div>
                      <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-3xl border border-white/20 text-center shrink-0">
                        <span className="block text-3xl sm:text-4xl font-black text-brand-green">23</span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-300">Dias Restantes</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Stats Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                      <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-brand-green">
                        <CheckCircle2 size={28} />
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Serviços Executados</span>
                        <h4 className="font-display text-2xl font-extrabold text-yellow-500">2</h4>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                      <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                        <MessageSquare size={28} />
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Chamados Abertos</span>
                        <h4 className="font-display text-2xl font-extrabold text-yellow-500">{tickets.length}</h4>
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-4">
                      <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
                        <Star size={28} />
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Avaliações Feitas</span>
                        <h4 className="font-display text-2xl font-extrabold text-yellow-500">1 / 2</h4>
                      </div>
                    </div>
                  </div>

                  {/* Quick Action Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="bg-white p-6 sm:p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="w-12 h-12 bg-brand-green/10 text-brand-green rounded-2xl flex items-center justify-center mb-4">
                          <PlusCircle size={24} />
                        </div>
                        <h4 className="font-display text-lg font-extrabold text-yellow-500 uppercase tracking-tight">Precisa de Atendimento Urgente?</h4>
                        <p className="text-xs text-slate-500 mt-2">Abra um chamado técnico para dedetização corretiva, controle de roedores ou vistoria.</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('tickets')}
                        className="mt-6 flex items-center justify-between w-full px-5 py-3.5 bg-slate-50 hover:bg-red-600 hover:text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all text-slate-700 group"
                      >
                        Abrir Novo Chamado <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>

                    <div className="bg-white p-6 sm:p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col justify-between">
                      <div>
                        <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                          <Instagram size={24} />
                        </div>
                        <h4 className="font-display text-lg font-extrabold text-yellow-500 uppercase tracking-tight">Acompanhe as Redes Sociais</h4>
                        <p className="text-xs text-slate-500 mt-2">Fique por dentro das últimas postagens, dicas de prevenção e novidades da Ambiental no Instagram.</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('social')}
                        className="mt-6 flex items-center justify-between w-full px-5 py-3.5 bg-slate-50 hover:bg-blue-600 hover:text-white rounded-2xl text-xs font-black uppercase tracking-wider transition-all text-slate-700 group"
                      >
                        Ver Feed da Ambiental <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                </div>
              )}

              {/* TAB: TICKETS */}
              {activeTab === 'tickets' && (
                <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
                  <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h3 className="font-display text-xl font-extrabold text-yellow-500 uppercase tracking-tight mb-2">Abrir Chamado / Solicitação</h3>
                    <p className="text-xs text-slate-500 mb-6">Nossa equipe técnica receberá seu chamado instantaneamente e entrará em contato para agendamento.</p>

                    {ticketSuccess && (
                      <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold flex items-center gap-3">
                        <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
                        <span>Chamado aberto com sucesso! Nossa equipe já foi notificada.</span>
                      </div>
                    )}

                    <form onSubmit={handleCreateTicket} className="space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Tipo de Serviço</label>
                          <select 
                            value={ticketServiceType}
                            onChange={e => setTicketServiceType(e.target.value)}
                            className="w-full mt-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-xs outline-none focus:border-brand-green"
                          >
                            <option value="Desinsetização">Desinsetização (Baratas, Formigas, etc.)</option>
                            <option value="Desratização">Desratização (Roedores)</option>
                            <option value="Descupinização">Descupinização (Cupins)</option>
                            <option value="Limpeza de Caixa d'Água">Limpeza de Caixa d'Água</option>
                            <option value="Outros / Vistoria">Outros / Vistoria Técnica</option>
                          </select>
                        </div>

                        <div>
                          <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Urgência / Prioridade</label>
                          <select 
                            value={ticketPriority}
                            onChange={e => setTicketPriority(e.target.value)}
                            className="w-full mt-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-xs outline-none focus:border-brand-green"
                          >
                            <option value="Normal">Normal (Agendamento padrão)</option>
                            <option value="Urgente">Urgente (Atendimento prioritário)</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Assunto do Chamado</label>
                        <input 
                          type="text" 
                          required
                          value={ticketSubject}
                          onChange={e => setTicketSubject(e.target.value)}
                          placeholder="Ex: Reforço de dedetização na cozinha"
                          className="w-full mt-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-xs outline-none focus:border-brand-green"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Detalhes e Observações</label>
                        <textarea 
                          rows={4}
                          required
                          value={ticketDescription}
                          onChange={e => setTicketDescription(e.target.value)}
                          placeholder="Descreva o problema encontrado ou o que você precisa..."
                          className="w-full mt-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-xs outline-none focus:border-brand-green"
                        />
                      </div>

                      <button 
                        type="submit"
                        disabled={submittingTicket}
                        className="w-full py-4 bg-brand-green hover:bg-brand-dark text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-brand-green/20 transition-all flex items-center justify-center gap-2"
                      >
                        {submittingTicket ? <Loader2 size={18} className="animate-spin" /> : <Send size={16} />}
                        Enviar Chamado para a Ambiental
                      </button>
                    </form>
                  </div>

                  {/* Existing Tickets list */}
                  <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h4 className="font-display text-lg font-extrabold text-yellow-500 uppercase tracking-tight mb-4">Meus Chamados Abertos</h4>
                    {tickets.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">Nenhum chamado aberto recentemente.</p>
                    ) : (
                      <div className="space-y-4">
                        {tickets.map(t => (
                          <div key={t.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                  t.status === 'Aberto' ? 'bg-amber-100 text-amber-800' :
                                  t.status === 'Em Andamento' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                                }`}>
                                  {t.status || 'Aberto'}
                                </span>
                                <span className="text-[10px] text-slate-400 font-bold">{new Date(t.created_at).toLocaleDateString()}</span>
                              </div>
                              <h5 className="font-bold text-yellow-600 text-sm">{t.subject}</h5>
                              <p className="text-xs text-slate-600 mt-1">{t.description}</p>
                            </div>
                            <span className="text-xs font-bold text-brand-green bg-emerald-50 px-3 py-1.5 rounded-xl">
                              {t.serviceType}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB: HISTORY & LAUDOS */}
              {activeTab === 'history' && (
                <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
                  <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h3 className="font-display text-xl font-extrabold text-yellow-500 uppercase tracking-tight mb-2">Histórico de Atendimentos & Laudos</h3>
                    <p className="text-xs text-slate-500 mb-6">Consulte seus certificados digitais ANVISA, produtos aplicados, técnico responsável e avalie cada serviço executado.</p>

                    <div className="space-y-6">
                      {serviceHistory.map(service => (
                        <div key={service.id} className="p-6 rounded-[2rem] bg-slate-50 border border-slate-200/60 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3">
                              <span className="bg-emerald-100 text-emerald-800 px-3 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider">
                                {service.status}
                              </span>
                              <span className="text-xs font-bold text-slate-400">Data: {service.date}</span>
                            </div>
                            <h4 className="font-display text-lg font-extrabold text-yellow-500">{service.title}</h4>
                            <p className="text-xs text-slate-600"><strong>Técnico:</strong> {service.technician} | <strong>Certificado:</strong> <span className="text-brand-green font-mono font-bold">{service.certificateNumber}</span></p>
                            <p className="text-[11px] text-slate-500 bg-white p-3 rounded-xl border border-slate-200">
                              <strong>Produtos:</strong> {service.productsUsed}
                            </p>
                          </div>

                          <div className="flex flex-col gap-2 w-full md:w-auto shrink-0">
                            <button 
                              onClick={() => alert(`Certificado digital ${service.certificateNumber} baixado com sucesso!`)}
                              className="px-5 py-3 bg-white border border-slate-200 hover:border-brand-green text-slate-700 hover:text-brand-green rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-sm"
                            >
                              <FileText size={16} /> Baixar Laudo / Certificado
                            </button>

                            {!service.reviewed ? (
                              <button 
                                onClick={() => handleOpenReview(service)}
                                className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-md shadow-amber-500/20"
                              >
                                <Star size={16} /> Avaliar Serviço
                              </button>
                            ) : (
                              <div className="px-5 py-3 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-[10px] uppercase tracking-widest text-center flex items-center justify-center gap-1">
                                <Check size={14} /> Avaliado com Sucesso
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: SOCIAL MEDIA FEED */}
              {activeTab === 'social' && (
                <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
                  <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm text-center mb-6">
                    <div className="w-14 h-14 bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-lg">
                      <Instagram size={28} />
                    </div>
                    <h3 className="font-display text-xl font-extrabold text-yellow-500 uppercase tracking-tight">Redes Sociais & Dicas da Ambiental</h3>
                    <p className="text-xs text-slate-500 mt-1">Acompanhe nossas postagens oficiais, dicas de prevenção contra pragas urbanas e novidades no Instagram.</p>
                  </div>

                  <div className="space-y-6">
                    {socialPosts.map(post => (
                      <div key={post.id} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                        <div className="p-4 flex items-center gap-3 border-b border-slate-50">
                          <div className="w-10 h-10 rounded-full bg-brand-green/20 text-brand-green flex items-center font-black justify-center">
                            AM
                          </div>
                          <div>
                            <h5 className="font-bold text-yellow-600 text-xs uppercase tracking-tight">Ambiental Controle de Pragas</h5>
                            <p className="text-[10px] text-slate-400">Uberaba e Região • {post.date}</p>
                          </div>
                        </div>

                        <div className="relative aspect-video sm:aspect-[16/9] overflow-hidden bg-slate-100">
                          <img src={post.image} alt="Post" className="w-full h-full object-cover" />
                        </div>

                        <div className="p-6">
                          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{post.caption}</p>
                          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-50 text-xs text-slate-500 font-bold">
                            <span className="flex items-center gap-1.5 text-rose-500">❤️ {post.likes} curtidas</span>
                            <span className="flex items-center gap-1.5">💬 {post.comments} comentários</span>
                            <a 
                              href="https://instagram.com" 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-brand-green hover:underline uppercase tracking-wider text-[10px]"
                            >
                              Ver no Instagram ↗
                            </a>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB: NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
                  <div className="bg-white p-6 sm:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
                    <h3 className="font-display text-xl font-extrabold text-yellow-500 uppercase tracking-tight mb-2">Central de Notificações & Visitas</h3>
                    <p className="text-xs text-slate-500 mb-6">Alertas automáticos sobre o vencimento de garantias e lembretes de visitas preventivas.</p>

                    <div className="space-y-4">
                      <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-start gap-4">
                        <div className="bg-emerald-500 text-white p-2.5 rounded-xl shrink-0 mt-0.5">
                          <Bell size={20} />
                        </div>
                        <div>
                          <h5 className="font-bold text-yellow-600 text-xs uppercase tracking-tight">Lembrete de Visita Preventiva</h5>
                          <p className="text-xs text-emerald-700 mt-1">Sua próxima visita preventiva trimestral está agendada para daqui a 23 dias (10/06/2026). Nossa equipe entrará em contato para confirmar o horário.</p>
                          <span className="text-[10px] text-emerald-600 font-bold block mt-2">Hoje, 09:00</span>
                        </div>
                      </div>

                      <div className="p-5 rounded-2xl bg-blue-50 border border-blue-100 flex items-start gap-4">
                        <div className="bg-blue-600 text-white p-2.5 rounded-xl shrink-0 mt-0.5">
                          <CheckCircle2 size={20} />
                        </div>
                        <div>
                          <h5 className="font-bold text-yellow-600 text-xs uppercase tracking-tight">Serviço Concluído & Laudo Disponível</h5>
                          <p className="text-xs text-blue-700 mt-1">O certificado digital ANVISA do serviço de Desinsetização de 10/03/2026 já está disponível para download na aba Histórico.</p>
                          <span className="text-[10px] text-blue-600 font-bold block mt-2">12 de Março, 14:30</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>

      {/* Review Modal */}
      {reviewModalOpen && selectedServiceForReview && (
        <div className="fixed inset-0 z-[999999] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl max-w-md w-full animate-fade-in relative">
            <button 
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-6 right-6 text-slate-400 hover:text-red-600"
            >
              ✕
            </button>
            <h3 className="font-display text-xl font-extrabold text-yellow-500 uppercase tracking-tight mb-1">Avaliar Serviço</h3>
            <p className="text-xs text-slate-500 mb-6">{selectedServiceForReview.title}</p>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Sua Nota (Estrelas)</label>
                <div className="flex gap-2 mt-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      className={`p-2 rounded-xl transition-colors ${rating >= star ? 'text-amber-500 bg-amber-50' : 'text-slate-300 bg-slate-50'}`}
                    >
                      <Star size={24} fill={rating >= star ? 'currentColor' : 'none'} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Comentário / Depoimento</label>
                <textarea 
                  rows={4}
                  required
                  value={reviewComment}
                  onChange={e => setReviewComment(e.target.value)}
                  placeholder="O que achou do atendimento do técnico e da eficácia do serviço?"
                  className="w-full mt-1 px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl text-slate-900 font-bold text-xs outline-none focus:border-brand-green"
                />
              </div>

              <button 
                type="submit"
                disabled={submittingReview}
                className="w-full py-4 bg-brand-green hover:bg-brand-dark text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-lg shadow-brand-green/20 transition-all flex items-center justify-center gap-2"
              >
                {submittingReview ? <Loader2 size={18} className="animate-spin" /> : <Star size={16} />}
                Enviar Avaliação
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
