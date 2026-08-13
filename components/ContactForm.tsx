
import React, { useState } from 'react';
import { Phone, Mail, MapPin, CheckCircle, Loader2 } from 'lucide-react';
import { saveLead, sendNtfyNotification, isFirebaseConfigured } from '../services/firebase';

interface ContactFormProps {
  businessInfo: {
    whatsapp: string;
    address: string;
    contactTitle?: string;
    contactSubtitle?: string;
    ntfyTopic?: string;
  };
}

export const ContactForm: React.FC<ContactFormProps> = ({ businessInfo }) => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    nome: '',
    telefone: '',
    praga: '',
    detalhes: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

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
          `🪳 *Praga:* ${formData.praga}\n` +
          `📝 *Detalhes:* ${formData.detalhes || 'Nenhum'}`
        );
        
        // Usa api.whatsapp.com que é mais compatível em alguns navegadores
        // O número deve ter o código do país (55) e nenhum espaço ou traço
        const whatsappUrl = `https://api.whatsapp.com/send?phone=55${ownerPhone}&text=${message}`;
        
        // Tenta abrir em nova aba, se falhar (bloqueador de popup), abre na mesma
        const newWindow = window.open(whatsappUrl, '_blank');
        if (!newWindow || newWindow.closed || typeof newWindow.closed === 'undefined') {
          window.location.href = whatsappUrl;
        }
        
        setIsSubmitted(true);
      } else {
        alert("Configuração de banco de dados pendente. Por favor, contate o administrador.");
      }
    } catch (err) {
      console.error(err);
      alert("Houve um erro ao enviar. Tente novamente mais tarde.");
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
            <h2 className="text-3xl md:text-5xl font-black mb-6 tracking-tighter uppercase leading-none">
              {businessInfo.contactTitle || "Orçamento Sem Compromisso"}
            </h2>
            <p className="text-gray-300 mb-10 text-lg leading-relaxed max-w-md">
              {businessInfo.contactSubtitle || "Deixe seus dados e um técnico entrará em contato em menos de 1 hora para avaliar sua situação."}
            </p>
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="bg-white/10 p-3 rounded-xl mr-4"><Phone className="text-brand-green" size={24} /></div>
                <div><h4 className="font-black uppercase tracking-widest text-[10px] text-brand-green mb-1">Canais Diretos</h4><p className="text-gray-200 font-black text-lg">{businessInfo.whatsapp}</p></div>
              </div>
              <div className="flex items-start">
                <div className="bg-white/10 p-3 rounded-xl mr-4"><MapPin className="text-brand-green" size={24} /></div>
                <div><h4 className="font-black uppercase tracking-widest text-[10px] text-brand-green mb-1">Área de Atendimento</h4><p className="text-gray-200 font-black text-lg">{businessInfo.address} e Região</p></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-[3rem] p-8 md:p-12 shadow-2xl text-gray-800">
            {isSubmitted ? (
              <div className="text-center py-12 animate-fade-in">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle className="text-green-600" size={40} /></div>
                <h3 className="text-2xl font-black mb-2 uppercase tracking-tighter">Mensagem Recebida!</h3>
                <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest">Retornaremos em instantes.</p>
                <button onClick={() => setIsSubmitted(false)} className="mt-8 px-10 py-4 bg-brand-blue text-white font-black rounded-xl uppercase tracking-widest text-[10px]">Novo pedido</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Nome Completo</label>
                    <input required placeholder="Ex: João Silva" className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all font-bold" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">WhatsApp</label>
                    <input required placeholder="Ex: (34) 99999-9999" className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all font-bold" value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">O que está acontecendo?</label>
                  <select required className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all appearance-none font-bold cursor-pointer" value={formData.praga} onChange={e => setFormData({...formData, praga: e.target.value})}>
                     <option value="">Selecione uma praga...</option>
                     <option value="cupim">Cupins (Madeira/Solo)</option>
                     <option value="rato">Roedores (Ratos/Camundongos)</option>
                     <option value="barata">Baratas e Insetos</option>
                     <option value="escorpiao">Escorpiões</option>
                     <option value="pombo">Pombos</option>
                     <option value="outro">Outros problemas</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">Detalhes Adicionais</label>
                  <textarea rows={3} placeholder="Descreva brevemente sua situação..." className="w-full px-6 py-4 rounded-2xl border border-gray-100 bg-gray-50 outline-none focus:ring-2 focus:ring-brand-green transition-all font-bold leading-relaxed" value={formData.detalhes} onChange={e => setFormData({...formData, detalhes: e.target.value})}></textarea>
                </div>
                <button type="submit" disabled={isLoading} className="w-full py-6 bg-brand-green text-white font-black rounded-[1.5rem] flex items-center justify-center gap-3 shadow-xl shadow-brand-green/20 hover:bg-brand-dark transition-all transform active:scale-95 uppercase tracking-[0.2em] text-xs">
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
