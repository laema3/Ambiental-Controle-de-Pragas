import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Phone,
  ShieldCheck,
  MapPin,
  FileCheck2,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { ServiceItem } from '../types';
import {
  buildServiceSubpageData,
  getServiceSlug,
  getServiceRoutePath,
  getServiceThumbnail,
  renderFormattedText
} from '../utils/serviceCatalog';
import { ContactForm } from './ContactForm';

interface ServiceDetailPageProps {
  service: ServiceItem;
  allServices: ServiceItem[];
  businessInfo: {
    whatsapp: string;
    fixedPhone?: string;
    email: string;
    address: string;
    instagram: string;
    contactTitle?: string;
    contactSubtitle?: string;
    ntfyTopic?: string;
  };
  onNavigateHome: (sectionId?: string) => void;
  onSelectService: (slug: string) => void;
}

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  service,
  allServices,
  businessInfo,
  onNavigateHome,
  onSelectService
}) => {
  const page = buildServiceSubpageData(service);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setOpenFaq(0);
    setImgFailed(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [page.slug]);

  const otherServices = allServices.filter(s => getServiceSlug(s) !== page.slug);

  const whatsappNumber = (businessInfo.whatsapp || '34988551726').replace(/\D/g, '');
  const whatsappDisplay = businessInfo.whatsapp
    ? businessInfo.whatsapp.includes('(')
      ? businessInfo.whatsapp
      : `(34) ${businessInfo.whatsapp.replace(/^34\s*/, '')}`
    : '(34) 98855-1726';
  const whatsappMessage = encodeURIComponent(
    `Olá! Gostaria de solicitar um orçamento para *${page.title}* em Uberaba e região.`
  );
  const whatsappUrl = `https://wa.me/55${whatsappNumber}?text=${whatsappMessage}`;

  const scrollToQuote = () => {
    const el = document.getElementById('service-quote');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <article className="bg-slate-50 text-slate-900">
      {/* Top Breadcrumb Bar */}
      <div className="bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <button
              onClick={() => onNavigateHome()}
              className="hover:text-red-600 transition-colors cursor-pointer"
            >
              Início
            </button>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <button
              onClick={() => onNavigateHome('services')}
              className="hover:text-red-600 transition-colors cursor-pointer"
            >
              Serviços
            </button>
            <span aria-hidden="true" className="text-slate-300">/</span>
            <span className="text-brand-blue font-semibold">{page.title}</span>
          </nav>

          <button
            onClick={() => onNavigateHome('services')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-red-600 transition-colors whitespace-nowrap"
          >
            <ArrowLeft size={15} />
            Voltar para todos os serviços
          </button>
        </div>
      </div>

      {/* Asymmetric Editorial Hero */}
      <section className="bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Content Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold tracking-wider text-brand-green mb-4">
                {page.kicker}
              </p>

              <h1
                className="font-display text-4xl sm:text-5xl font-extrabold text-yellow-500 tracking-tight leading-[1.06] mb-6"
                style={{ textWrap: 'balance' }}
              >
                {page.pageHeading || `${page.title} em Uberaba e Região`}
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
                {renderFormattedText(page.subtitle)}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                {page.heroWhatsappPrimary ? (
                  <>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-7 py-4 bg-brand-green hover:bg-red-600 text-white font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2.5 shadow-sm whitespace-nowrap"
                    >
                      <Phone size={16} />
                      Falar no WhatsApp {whatsappDisplay}
                    </a>

                    <button
                      onClick={scrollToQuote}
                      className="px-7 py-4 bg-white hover:bg-red-600 text-brand-blue hover:text-white border border-slate-300 hover:border-red-600 font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap"
                    >
                      Solicitar Inspeção
                      <ArrowRight size={17} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={scrollToQuote}
                      className="px-7 py-4 bg-brand-green hover:bg-red-600 text-white font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2.5 shadow-sm whitespace-nowrap"
                    >
                      Solicitar Orçamento Grátis
                      <ArrowRight size={17} />
                    </button>

                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-7 py-4 bg-white hover:bg-red-600 text-brand-blue hover:text-white border border-slate-300 hover:border-red-600 font-bold text-sm rounded-xl transition-colors inline-flex items-center justify-center gap-2.5 whitespace-nowrap group"
                    >
                      <Phone size={16} className="text-brand-green group-hover:text-white transition-colors" />
                      Falar pelo WhatsApp
                    </a>
                  </>
                )}
              </div>

              <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500">
                <span>Atendimento para:</span>
                {page.environments.map((env, idx) => (
                  <React.Fragment key={env}>
                    <span className="text-slate-700 font-medium">{env}</span>
                    {idx < page.environments.length - 1 && (
                      <span aria-hidden="true" className="text-slate-300">·</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Right Visual Column */}
            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[300px] sm:min-h-[380px] rounded-3xl overflow-hidden bg-brand-blue border border-slate-200">
                {!imgFailed ? (
                  <img
                    src={page.heroImage}
                    alt={`${page.title} - Ambiental Controle de Pragas`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full min-h-[340px] bg-gradient-to-br from-brand-blue via-slate-800 to-brand-dark flex flex-col items-center justify-center p-10 text-center">
                    <ShieldCheck size={56} className="text-brand-green mb-4" />
                    <p className="text-white font-bold text-xl">{page.title}</p>
                    <p className="text-slate-300 text-sm mt-1">Ambiental Controle de Pragas</p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 sm:p-8">
                  <div className="flex items-center gap-4">
                    {(page.iconCustomUrl || (page.thumbnailImage && page.thumbnailImage !== page.heroImage)) && (
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-white p-0.5 shrink-0 shadow-md border border-white/40">
                        <img
                          src={page.iconCustomUrl || page.thumbnailImage}
                          alt={page.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded-[10px]"
                        />
                      </div>
                    )}
                    <div className="text-white">
                      <p className="text-xs text-emerald-300 font-semibold">{page.warrantyLabel}</p>
                      <p className="text-sm text-white/90 mt-0.5">
                        Execução técnica especializada em Uberaba e Triângulo Mineiro
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Trust & Capabilities Strip below Hero Split */}
          <div className="mt-12 pt-10 border-t border-slate-200/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 text-yellow-600 font-bold text-sm mb-1.5">
                <FileCheck2 size={17} className="text-brand-green shrink-0" />
                Laudo Técnico ANVISA
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Certificado oficial válido para residências, condomínios e fiscalização sanitária.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-yellow-600 font-bold text-sm mb-1.5">
                <ShieldCheck size={17} className="text-brand-green shrink-0" />
                Segurança para Famílias e Pets
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Produtos domissanitários modernos, biodegradáveis e aplicados com precisão.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-yellow-600 font-bold text-sm mb-1.5">
                <Clock size={17} className="text-brand-green shrink-0" />
                Agilidade no Atendimento
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Agendamento flexível com retorno rápido da equipe técnica por WhatsApp.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-yellow-600 font-bold text-sm mb-1.5">
                <MapPin size={17} className="text-brand-green shrink-0" />
                Uberaba e Região
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Equipe local preparada para atendimentos residenciais, comerciais e industriais.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Detailed Explanation + Numbered Methodology */}
      <section className="py-16 lg:py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Left: Technical Overview & Targets */}
            <div className="lg:col-span-7 space-y-8">
              <div>
                <p className="text-xs font-semibold text-brand-green mb-2">
                  Sobre o serviço
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-yellow-500 tracking-tight mb-6">
                  {page.overviewHeading || `Como realizamos ${page.title} com máxima eficácia`}
                </h2>
                <div className="space-y-4 text-slate-600 text-base leading-relaxed">
                  {page.longDescription.map((paragraph, idx) => (
                    <p key={idx}>{renderFormattedText(paragraph)}</p>
                  ))}
                </div>
              </div>

              <div className="pt-8 border-t border-slate-200">
                <h3 className="font-display text-lg font-bold text-yellow-500 mb-5">
                  {page.targetsHeading || 'O que este atendimento abrange'}
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {page.targets.map((target, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed"
                    >
                      <span className="mt-0.5 text-brand-green shrink-0">
                        <Check size={17} />
                      </span>
                      <span>{target}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {page.emergencyAlert && (
                <div className="rounded-3xl bg-red-50 border-2 border-red-200 p-7 sm:p-8">
                  <div className="flex items-start gap-3.5 mb-3">
                    <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center shrink-0">
                      <AlertTriangle size={20} />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-red-700 mb-1">
                        Orientação de Emergência · SAMU 192
                      </p>
                      <h3 className="font-display text-2xl font-extrabold text-yellow-600 tracking-tight">
                        {page.emergencyAlert.title}
                      </h3>
                    </div>
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-red-950 leading-relaxed mb-4">
                    {page.emergencyAlert.lead}
                  </p>
                  <ul className="space-y-2.5 text-sm text-red-900">
                    {page.emergencyAlert.points.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right: Editorial Numbered Protocol */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-10">
                <p className="text-xs font-semibold text-brand-green mb-2">
                  Protocolo Ambiental
                </p>
                <h3 className="font-display text-2xl font-extrabold text-yellow-500 tracking-tight mb-8">
                  {page.methodologyHeading || 'Etapas do atendimento'}
                </h3>

                <div className="divide-y divide-slate-200/80">
                  {page.processSteps.map((step) => (
                    <div key={step.number} className="py-6 first:pt-0 last:pb-0">
                      <div className="flex items-baseline gap-3 mb-2">
                        <span className="text-sm font-bold text-brand-green tabular-nums">
                          {step.number}.
                        </span>
                        <h4 className="font-display text-base font-bold text-yellow-600">
                          {step.title}
                        </h4>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed pl-7">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>

                {page.methodologyNote && (
                  <div className="mt-8 pt-6 border-t border-slate-200">
                    <p className="text-sm text-slate-700 font-medium bg-amber-50 border border-amber-200 rounded-2xl p-4 leading-relaxed">
                      {page.methodologyNote}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits + FAQ Section */}
      <section className="py-16 lg:py-24 bg-white border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            {/* Benefits */}
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-brand-green mb-2">
                Diferenciais técnicos
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-yellow-500 tracking-tight mb-6">
                {page.benefitsHeading || 'Por que contratar a Ambiental'}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed mb-8">
                Mais de 15 anos de experiência protegendo residências, condomínios e empresas com rigor sanitário e atendimento próximo.
              </p>

              <ul className="divide-y divide-slate-200/80 border-t border-slate-200/80">
                {page.benefits.map((benefit, idx) => (
                  <li key={idx} className="py-4 flex items-start gap-3 text-sm text-slate-700 font-medium">
                    <Check size={17} className="text-brand-green shrink-0 mt-0.5" />
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* FAQ Accordion */}
            <div className="lg:col-span-7">
              <p className="text-xs font-semibold text-brand-green mb-2">
                Dúvidas frequentes
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-yellow-500 tracking-tight mb-6">
                {page.faqsHeading || `Perguntas sobre ${page.title}`}
              </h2>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {page.faqs.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={idx} className="py-5">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 text-left group"
                      >
                        <span className="text-base font-bold text-brand-blue group-hover:text-red-600 transition-colors">
                          {faq.question}
                        </span>
                        <ChevronDown
                          size={18}
                          className={`text-slate-400 group-hover:text-red-600 shrink-0 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-brand-green' : ''
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 text-sm text-slate-600 leading-relaxed pr-8">
                          {faq.answer}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Direct Inspection Callout (e.g. Escorpiões) */}
      {page.inspectionCta && (
        <section className="py-14 bg-brand-blue text-white border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-yellow-400 tracking-tight mb-3">
                  {page.inspectionCta.title}
                </h2>
                <p className="text-slate-200 text-base leading-relaxed mb-4">
                  {page.inspectionCta.summary}
                </p>
                <div className="space-y-1.5 text-sm text-slate-300">
                  <p className="font-semibold text-white">
                    {businessInfo.address || 'Rua Ibiá, 159, Fabrício, Uberaba/MG'} | {businessInfo.fixedPhone || '(34) 3321-5329'}
                  </p>
                  <p>
                    <span className="text-yellow-400 font-semibold">Horário:</span> {page.inspectionCta.hours}
                  </p>
                </div>
              </div>

              <div className="shrink-0">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-brand-green hover:bg-red-600 text-white font-bold text-sm rounded-xl transition-colors shadow-lg whitespace-nowrap"
                >
                  <Phone size={17} />
                  {page.inspectionCta.buttonLabel}
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Other Services Directory */}
      {otherServices.length > 0 && (
        <section className="py-16 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold text-brand-green mb-2">
                  Explore outras soluções
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-yellow-500 tracking-tight">
                  Outras especialidades da Ambiental
                </h2>
              </div>
              <button
                onClick={() => onNavigateHome('services')}
                className="text-xs font-bold text-brand-blue hover:text-red-600 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                Ver visão geral na página inicial
                <ArrowRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {otherServices.map((item) => {
                const itemSlug = getServiceSlug(item);
                return (
                  <a
                    key={item.id}
                    href={getServiceRoutePath(itemSlug)}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectService(itemSlug);
                    }}
                    className="group bg-white rounded-2xl p-6 border border-slate-200 hover:border-red-600 transition-colors flex flex-col justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                        <img
                          src={getServiceThumbnail(item)}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-lg font-bold text-yellow-500 group-hover:text-red-600 transition-colors mb-1.5">
                          {item.title}
                        </h3>
                        <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                          {renderFormattedText(item.description)}
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-brand-green group-hover:text-red-600 transition-colors">
                      Acessar página do serviço
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </span>
                  </a>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Pre-filled Quote Form for This Specific Category */}
      <div id="service-quote">
        <ContactForm
          businessInfo={{
            ...businessInfo,
            contactTitle: `Orçamento para ${page.title}`,
            contactSubtitle: `Preencha seus dados abaixo para receber uma avaliação técnica rápida para ${page.title} em Uberaba e região.`
          }}
          initialService={page.contactPreset}
          serviceOptions={allServices}
        />
      </div>
    </article>
  );
};
