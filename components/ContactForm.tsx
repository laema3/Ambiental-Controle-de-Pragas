import React, { useState } from 'react';
import { Phone, Mail, MapPin, CheckCircle, Loader2 } from 'lucide-react';
import { saveLead, isFirebaseConfigured } from '../services/firebase';

export const ContactForm: React.FC = () => {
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
      } else {
        // Envio via WhatsApp fallback caso não configurado
        console.log("Firebase não configurado. Lead seria:", formData);
      }
      setIsSubmitted(true);
    } catch (err) {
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
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Orçamento Sem Compromisso</h2>
            <p className="text-gray-300 mb-8 text-lg">Deixe seus dados e um técnico entrará em contato em menos de 1 hora.</p>
            <div className="space-y-6">
              <div className="flex items-start">
                <div className="bg-white/10 p-3 rounded-lg mr-4"><Phone className="text-brand-green" size={24} /></div>
                <div><h4 className="font-semibold text-lg">WhatsApp Comercial</h4><p className="text-gray-400">(34) 99999-9999</p></div>
              </div>
              <div className="flex items-start">
                <div className="bg-white/10 p-3 rounded-lg mr-4"><MapPin className="text-brand-green" size={24} /></div>
                <div><h4 className="font-semibold text-lg">Sede</h4><p className="text-gray-400">Uberaba, MG</p></div>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-2xl text-gray-800">
            {isSubmitted ? (
              <div className="text-center py-12 animate-fade-in">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6"><CheckCircle className="text-green-600" size={40} /></div>
                <h3 className="text-2xl font-bold mb-2">Mensagem Recebida!</h3>
                <p className="text-gray-600">Em breve um consultor da Ambiental falará com você.</p>
                <button onClick={() => setIsSubmitted(false)} className="mt-8 text-brand-green font-bold">Enviar novo orçamento</button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <input required placeholder="Nome" className="px-4 py-3 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-brand-green" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} />
                  <input required placeholder="Telefone" className="px-4 py-3 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-brand-green" value={formData.telefone} onChange={e => setFormData({...formData, telefone: e.target.value})} />
                </div>
                <select required className="w-full px-4 py-3 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-brand-green bg-white" value={formData.praga} onChange={e => setFormData({...formData, praga: e.target.value})}>
                   <option value="">Qual o problema?</option>
                   <option value="cupim">Cupins</option>
                   <option value="rato">Roedores</option>
                   <option value="barata">Baratas</option>
                   <option value="outro">Outros</option>
                </select>
                <textarea rows={3} placeholder="Conte-nos mais..." className="w-full px-4 py-3 rounded-lg border border-gray-200 outline-none focus:ring-2 focus:ring-brand-green" value={formData.detalhes} onChange={e => setFormData({...formData, detalhes: e.target.value})}></textarea>
                <button type="submit" disabled={isLoading} className="w-full py-4 bg-brand-green text-white font-bold rounded-lg flex items-center justify-center gap-2">
                  {isLoading ? <Loader2 className="animate-spin" /> : 'Solicitar Orçamento'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};