
import React, { useState, useEffect, useMemo } from 'react';
import { Phone, MapPin, CheckCircle, Loader2 } from 'lucide-react';
import { saveLead, sendNtfyNotification, isFirebaseConfigured } from '../services/firebase';
import { ServiceItem } from '../types';

interface ContactFormProps {
  businessInfo: {
    whatsapp: string;
    address: string;
    contactTitle?: string;
    contactSubtitle?: string;
    ntfyTopic?: string;
  };
  initialService?: string;
  serviceOptions?: ServiceItem[];
}

export const ContactForm: React.FC<ContactFormProps> = ({
  businessInfo,
  initialService = '',
  serviceOptions = []
}) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState('');
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    praga: initialService,
    detalhes: ''
  });

  useEffect(() => {
    if (initialService) {
      setFormData(prev => ({ ...prev, praga: initialService }));
    }
  }, [initialService]);

  const dynamicServiceTitles = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];

    if (initialService && initialService.trim()) {
      const key = initialService.trim().toLowerCase();
      seen.add(key);
      list.push(initialService.trim());
    }

    for (const item of serviceOptions) {
      const title = item.title?.trim();
      if (!title) continue;
      const key = title.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        list.push(title);
      }
    }

    return list;
  }, [serviceOptions, initialService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFormError('');

    try {
      if (isFirebaseConfigured()) {
        await saveLead(formData);
        
        // Envia notificação instantânea push via app ntfy (notifica múltiplos celulares)
        sendNtfyNotification(formData, businessInfo.ntfyTopic);

        // Notificação via WhatsApp para o número solicitado (34 98855-1726)
        const ownerPhone = '34988551726';
        const message = encodeURIComponent(
          `🔔 *Novo Orçamento Recebido!*\n\n` +
          `👤 *Nome:* ${formData.nome}\n` +
          `📞 *Telefone:* ${formData.telefone}\n` +
          `🪳 *Serviço / Praga:* ${formData.praga}\n` +
          `📝 *Detalhes:* ${formData.detalhes || 'Nenhum'}`
        );
        
        const whatsappUrl = `https://api.whatsapp.com/send?phone=55${ownerPhone}&text=${message}`;
        
        const newWindow = window.open(whatsappUrl, '_blank');
        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
          window.location.href = whatsappUrl;
        }
        
        setIsSubmitted(true);
      } else {
        setFormError('Configuração de banco de dados pendente. Entre em contato pelo WhatsApp.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Houve um erro ao enviar. Tente novamente ou fale conosco pelo WhatsApp.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-brand-blue text-white relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-brand-green/20 rounded-full blur-3xl pointer-events-none"></div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h2 className="font-display text-3xl md:text-5xl font-extrabold text-yellow-400 mb-6 tracking-tight uppercase leading-none">
              {businessInfo.contactTitle || "Orçamento Sem Compromisso"}
            </h2>
            <p className="text-gray-300 mb-10 text-lg leading-relaxed max-w-md">
              {businessInfo.contactSubtitle || "Deixe seus dados e um técnico entrará em contato em menos de 1 hora para avaliar sua situação."}
            </p>
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="bg-white/10 p-3 rounded-xl mr-4"><Phone className="text-brand-green" size={24} /></div>
                <div><h4 className="font-bold uppercase tracking-widest text-[10px] text-yellow-400 mb-1">Canais Diretos</h4><p className="text-gray-200 font-bold text-lg">{businessInfo.whatsapp}</p></div>
              </div>
              <div className="flex items-start">
                <div className="bg-white/10 p-3 rounded-xl mr-4"><MapPin className="text-brand-green" size={24} /></div>
                <div><h4 className="font-bold uppercase tracking-widest text-[10px] text-yellow-400 mb-1">Área de Atendimento</h4><p className="text-gray-200 font-bold text-lg">{businessInfo.address} e Região</p></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl text-gray-800">
            {isSubmitted ? (
              <div className="text-center py-12 animate-fade-in">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle className="text-green-600" size={40} /></div>
                <h3 className="font-display text-2xl font-extrabold text-yellow-500 mb-2 uppercase tracking-tight">Mensagem Recebida!</h3>
                <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest">Retornaremos em instantes.</p>
                <button
                  onClick={() => {
                    setIsSubmitted(false);
                    setFormData({ nome: '', telefone: '', praga: initialService || '', detalhes: '' });
                  }}
                  className="mt-8 px-10 py-4 bg-brand-blue hover:bg-red-600 text-white font-bold rounded-xl uppercase tracking-wider text-xs transition-colors"
                >
                  Novo pedido
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {formError && (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                    {formError}
                  </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Nome Completo</label>
                    <input required placeholder="Ex: João Silva" className="w-full px-5 py-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all font-medium" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">WhatsApp</label>
                    <input required placeholder="Ex: (34) 99999-9999" className="w-full px-5 py-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all font-medium" value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Serviço ou Praga</label>
                  <select required className="w-full px-5 py-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all appearance-none font-medium cursor-pointer" value={formData.praga} onChange={e => setFormData({...formData, praga: e.target.value})}>
                     <option value="">Selecione um serviço ou praga...</option>
                     {dynamicServiceTitles.length > 0 && (
                       <optgroup label="Serviços Especializados">
                         {dynamicServiceTitles.map(title => (
                           <option key={title} value={title}>{title}</option>
                         ))}
                       </optgroup>
                     )}
                     <optgroup label="Pragas Específicas">
                       <option value="Cupins (Madeira/Solo)">Cupins (Madeira/Solo)</option>
                       <option value="Roedores (Ratos/Camundongos)">Roedores (Ratos/Camundongos)</option>
                       <option value="Baratas e Insetos">Baratas e Insetos</option>
                       <option value="Escorpiões">Escorpiões</option>
                       <option value="Pombos">Pombos</option>
                       <option value="Outros problemas">Outros problemas</option>
                     </optgroup>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Detalhes Adicionais</label>
                  <textarea rows={3} placeholder="Descreva brevemente sua situação..." className="w-full px-5 py-4 rounded-xl border border-gray-200 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all font-medium leading-relaxed" value={formData.detalhes} onChange={e => setFormData({...formData, detalhes: e.target.value})}></textarea>
                </div>
                <button type="submit" disabled={isLoading} className="w-full py-5 bg-brand-green hover:bg-red-600 text-white font-bold rounded-xl flex items-center justify-center gap-3 shadow-xl shadow-brand-green/20 hover:shadow-red-600/25 transition-all transform active:scale-95 uppercase tracking-wider text-xs">
                  {isLoading ? <Loader2 className="animate-spin" /> : 'Enviar Solicitação Técnica'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
