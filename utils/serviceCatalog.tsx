import React from 'react';
import { ServiceItem } from '../types';
import dedetizacaoImg from '../src/assets/images/hero_dedetizacao_1798121773760.jpg';
import descupinizacaoImg from '../src/assets/images/hero_descupinizacao_1798121772189.jpg';
import desinsetizacaoImg from '../src/assets/images/hero_desinsetizacao_1798121774754.jpg';
import caixaDaguaImg from '../src/assets/images/service_caixa_dagua_1796594639668.jpg';
import sanitizacaoImg from '../src/assets/images/hero_sanitizacao_1798121776422.jpg';
import desentupimentoImg from '../src/assets/images/hero_desentupimento_1798121774780.jpg';
import dengueImg from '../src/assets/images/hero_dengue_1798121775008.jpg';
import pestDengueImg from '../src/assets/images/pest_dengue_1798115604289.jpg';
import pestCupimImg from '../src/assets/images/pest_cupim_1798115605014.jpg';
import pestEscorpiaoImg from '../src/assets/images/pest_escorpiao_1798115604859.jpg';
import pestRatoImg from '../src/assets/images/pest_rato_1798115604966.jpg';
import pestBarataImg from '../src/assets/images/pest_barata_1798115605346.jpg';
import pestFormigaImg from '../src/assets/images/pest_formiga_1798115607770.jpg';

export interface ServiceProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceEmergencyAlert {
  title: string;
  lead: string;
  points: string[];
}

export interface ServiceInspectionCta {
  title: string;
  summary: string;
  hours: string;
  buttonLabel: string;
}

export interface ResolvedServicePage {
  id: string;
  title: string;
  pageHeading?: string;
  slug: string;
  kicker: string;
  subtitle: string;
  heroWhatsappPrimary?: boolean;
  description: string;
  overviewHeading?: string;
  longDescription: string[];
  heroImage: string;
  thumbnailImage: string;
  iconName: string;
  iconCustomUrl?: string;
  targetsHeading?: string;
  targets: string[];
  methodologyHeading?: string;
  methodologyNote?: string;
  benefitsHeading?: string;
  benefits: string[];
  processSteps: ServiceProcessStep[];
  emergencyAlert?: ServiceEmergencyAlert;
  inspectionCta?: ServiceInspectionCta;
  faqsHeading?: string;
  faqs: ServiceFaqItem[];
  contactPreset: string;
  warrantyLabel: string;
  environments: string[];
}

export const slugifyService = (text: string): string => {
  return (text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

export const getServiceSlug = (service: { slug?: string; title?: string; name?: string }): string => {
  if (service.slug && service.slug.trim()) {
    return slugifyService(service.slug);
  }
  return slugifyService(service.title || service.name || 'servico');
};

export const getServiceRoutePath = (slug: string): string => `/servico/${slug}`;

/** @deprecated Alias kept for compatibility; returns clean indexable path `/servico/<slug>` */
export const getServiceRouteHash = (slug: string): string => getServiceRoutePath(slug);

export const getFullServiceShareUrl = (slug: string): string => {
  if (typeof window === 'undefined') return getServiceRoutePath(slug);
  return `${window.location.origin}${getServiceRoutePath(slug)}`;
};

export const parseServiceSlugFromLocation = (): string | null => {
  if (typeof window === 'undefined') return null;

  const pathname = window.location.pathname || '';
  if (pathname.startsWith('/servico/')) {
    const raw = pathname.slice('/servico/'.length).split('?')[0].split('#')[0];
    return raw ? decodeURIComponent(raw).replace(/\/+$/, '') : null;
  }

  // Legacy hash fallback so previously shared links keep working
  const hash = window.location.hash || '';
  if (hash.startsWith('#/servico/')) {
    const raw = hash.slice('#/servico/'.length).split('?')[0].split('#')[0];
    return raw ? decodeURIComponent(raw).replace(/\/+$/, '') : null;
  }

  return null;
};

export const renderFormattedText = (text: string): React.ReactNode => {
  if (!text) return null;
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={idx} className="font-semibold text-current">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

export const stripMarkdownBold = (text: string): string => {
  return (text || '').replace(/\*\*([^*]+)\*\*/g, '$1');
};

interface CuratedProfile {
  matchKeywords: string[];
  pageHeading?: string;
  kicker: string;
  subtitle: string;
  heroWhatsappPrimary?: boolean;
  overviewHeading?: string;
  longDescription: string[];
  heroImage: string;
  thumbnailImage: string;
  targetsHeading?: string;
  targets: string[];
  methodologyHeading?: string;
  methodologyNote?: string;
  benefitsHeading?: string;
  benefits: string[];
  processSteps: ServiceProcessStep[];
  emergencyAlert?: ServiceEmergencyAlert;
  inspectionCta?: ServiceInspectionCta;
  faqsHeading?: string;
  faqs: ServiceFaqItem[];
  contactPreset: string;
  warrantyLabel: string;
  environments: string[];
}

const CURATED_PROFILES: Record<string, CuratedProfile> = {
  dedetizacao: {
    matchKeywords: ['dedetiz'],
    kicker: 'Controle Integrado de Pragas',
    subtitle: 'Proteção completa com aplicação direcionada, produtos domissanitários registrados na ANVISA e total segurança para sua família, colaboradores e pets.',
    longDescription: [
      'A dedetização técnica da Ambiental Controle de Pragas é executada com diagnóstico prévio do imóvel, identificando pontos críticos de proliferação, rotas de acesso e o grau de infestação antes de definir a formulação ideal.',
      'Combinamos técnicas modernas como aplicação de gel inodoro, pulverização residual localizada e polvilhamento em conduítes e frestas, garantindo eliminação eficaz sem manchar superfícies e com rápido retorno ao ambiente.'
    ],
    heroImage: dedetizacaoImg,
    thumbnailImage: pestBarataImg,
    targets: [
      'Baratas francesinhas e de esgoto',
      'Formigas doceiras e cortadeiras',
      'Escorpiões e aranhas',
      'Traças, pulgas e percevejos',
      'Moscas e insetos rasteiros em geral'
    ],
    benefits: [
      'Produtos registrados na ANVISA, sem cheiro forte e biodegradáveis',
      'Aplicação segura para residências com crianças, idosos e animais domésticos',
      'Emissão de Certificado e Laudo Técnico válido para fiscalização sanitária',
      'Garantia técnica documentada com acompanhamento pós-serviço'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Inspeção Técnica no Local',
        description: 'Mapeamento de ralos, rodapés, caixas de gordura, frestas estruturais e áreas externas para localizar os focos reais.'
      },
      {
        number: '02',
        title: 'Aplicação Personalizada',
        description: 'Combinação de gel de alta atratividade, microencapsulados e barreira protetora conforme o perfil do imóvel.'
      },
      {
        number: '03',
        title: 'Orientação e Laudo ANVISA',
        description: 'Entrega das recomendações preventivas e do certificado oficial com validade e garantia assegurada.'
      }
    ],
    faqs: [
      {
        question: 'Preciso sair de casa durante a dedetização?',
        answer: 'Na aplicação em gel não há necessidade de evacuação. Quando há pulverização líquida, o afastamento recomendado é curto (em média de 2 a 4 horas), conforme orientação do técnico responsável.'
      },
      {
        question: 'O serviço oferece risco para cães, gatos ou crianças?',
        answer: 'Trabalhamos exclusivamente com produtos domissanitários certificados pela ANVISA, aplicados em pontos estratégicos fora do alcance direto, garantindo máxima segurança após o tempo de secagem.'
      },
      {
        question: 'Vocês emitem laudo para comércios, restaurantes e clínicas?',
        answer: 'Sim. Emitimos certificado de execução e laudo técnico completo atendendo integralmente às exigências da Vigilância Sanitária.'
      }
    ],
    contactPreset: 'Dedetização',
    warrantyLabel: 'Garantia Técnica e Laudo ANVISA',
    environments: ['Residências e Apartamentos', 'Condomínios', 'Restaurantes e Padarias', 'Clínicas, Escolas e Indústrias']
  },
  descupinizacao: {
    matchKeywords: ['cupim', 'descupiniz'],
    kicker: 'Preservação Estrutural e Patrimonial',
    subtitle: 'Barreira química de precisão e tratamento localizado para eliminar cupins de madeira seca e cupins subterrâneos preservando móveis, telhados e estruturas.',
    longDescription: [
      'Cupins agem de forma silenciosa no interior de vigas, batentes, armários planejados e conduítes elétricos. Quando os sinais externos aparecem — como pó granulado ou asas próximas a luminárias — a colônia já pode estar estabelecida.',
      'Nossa equipe identifica a espécie exata (cupim de madeira seca, cupim subterrâneo ou brocas) e aplica barreiras químicas no solo, injeção sob pressão em peças de madeira e bloqueio em eletrodutos, eliminando a colônia na origem.'
    ],
    heroImage: descupinizacaoImg,
    thumbnailImage: pestCupimImg,
    targets: [
      'Cupim de madeira seca em móveis e armários',
      'Cupim subterrâneo (de solo) em alvenaria e conduítes',
      'Brocas de madeira em telhados, pergolados e pisos',
      'Prevenção pré-obra e pós-obra em imóveis novos'
    ],
    benefits: [
      'Eliminação da colônia sem danificar móveis ou acabamentos',
      'Formação de barreira química protetora de longa duração',
      'Preservação de madeiramento estrutural, portas e marcenaria planejada',
      'Garantia estendida documentada com revisões programadas'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Diagnóstico da Espécie e Focos',
        description: 'Identificação se a infestação é de madeira seca ou subterrânea, avaliando alcance em forros, pisos e conduítes.'
      },
      {
        number: '02',
        title: 'Injeção e Barreira Química',
        description: 'Aplicação controlada por microfuros imperceptíveis na madeira e tratamento perimetral no solo quando necessário.'
      },
      {
        number: '03',
        title: 'Blindagem e Garantia',
        description: 'Proteção residual de longo prazo com entrega do certificado técnico e orientações de conservação.'
      }
    ],
    faqs: [
      {
        question: 'A descupinização estraga móveis planejados ou pisos?',
        answer: 'Não. As aplicações são feitas com ponteiras de precisão em pontos discretos e imperceptíveis, preservando o acabamento original da marcenaria e do piso.'
      },
      {
        question: 'Qual a diferença entre cupim de madeira seca e subterrâneo?',
        answer: 'O cupim de madeira seca forma colônias dentro da própria peça de madeira (soltando pequenos grãos parecidos com areia), enquanto o subterrâneo vem do solo através de galerias na parede e exige barreira química estrutural.'
      },
      {
        question: 'O tratamento tem garantia?',
        answer: 'Sim, oferecemos garantia formal em contrato com cobertura técnica e suporte rápido caso surja qualquer foco residual.'
      }
    ],
    contactPreset: 'Descupinização',
    warrantyLabel: 'Proteção Estrutural com Garantia',
    environments: ['Casas e Sobrados', 'Apartamentos com Marcenaria', 'Igrejas e Patrimônios', 'Escritórios e Galpões']
  },
  desinsetizacao: {
    matchKeywords: ['desinsetiz'],
    kicker: 'Controle Técnico de Insetos Urbanos',
    subtitle: 'Eliminação direcionada de insetos rasteiros e voadores com metodologia de baixo impacto ambiental, alta residualidade e aplicação limpa.',
    longDescription: [
      'A desinsetização geral atua de forma preventiva e corretiva contra os principais insetos urbanos que comprometem a higiene, transmitem doenças e causam desconforto em residências e empresas.',
      'Utilizamos formulações modernas microencapsuladas e iscas em gel que agem por efeito dominó diretamente nos abrigos, interrompendo o ciclo reprodutivo das pragas com odor reduzido e máxima eficiência.'
    ],
    heroImage: desinsetizacaoImg,
    thumbnailImage: pestFormigaImg,
    targets: [
      'Baratas (Blattella germanica e Periplaneta americana)',
      'Formigas urbanas em cozinhas e áreas de produção',
      'Escorpiões, aranhas e lacraias',
      'Traças de livros e roupas, pulgas e carrapatos'
    ],
    benefits: [
      'Ação prolongada que interrompe o ciclo reprodutivo dos insetos',
      'Aplicação limpa sem necessidade de lavar móveis ou utensílios após o uso de gel',
      'Protocolo específico para áreas de manipulação de alimentos',
      'Atendimento programado com acompanhamento periódico'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Mapeamento de Abrigos',
        description: 'Verificação minuciosa de áreas quentes, úmidas, motores, ralos, caixas de passagem e perímetros externos.'
      },
      {
        number: '02',
        title: 'Tratamento Multitécnica',
        description: 'Uso coordenado de gel inseticida, pulverização residual em frestas e bloqueio externo perimetral.'
      },
      {
        number: '03',
        title: 'Certificação e Prevenção',
        description: 'Entrega do laudo técnico de desinsetização e definição da periodicidade ideal de reforço.'
      }
    ],
    faqs: [
      {
        question: 'De quanto em quanto tempo devo fazer desinsetização?',
        answer: 'Para residências, recomenda-se a manutenção preventiva a cada 6 meses. Para restaurantes, indústrias alimentícias e condomínios, o ciclo costuma ser mensal ou trimestral.'
      },
      {
        question: 'Preciso esvaziar todos os armários da cozinha?',
        answer: 'Na maioria dos atendimentos com gel profissional não é necessário esvaziar armários. Se houver indicação de pulverização interna, nossa equipe avisa com antecedência.'
      },
      {
        question: 'Os produtos deixam cheiro forte no ambiente?',
        answer: 'Não. Priorizamos ativos modernos de baixíssimo odor e rápida secagem para manter o conforto do ambiente.'
      }
    ],
    contactPreset: 'Desinsetização Geral',
    warrantyLabel: 'Certificado Sanitário ANVISA',
    environments: ['Residências', 'Condomínios Residenciais', 'Bares e Restaurantes', 'Comércios e Indústrias']
  },
  'limpeza-de-caixas-dagua': {
    matchKeywords: ['caixa', 'reservat', 'agua'],
    kicker: 'Higienização e Potabilidade da Água',
    subtitle: 'Limpeza mecânica, esgotamento total e desinfecção bacteriológica de caixas d’água e cisternas seguindo rigorosamente as normas sanitárias.',
    longDescription: [
      'A caixa d’água acumula sedimentos, lodo, ferrugem e biofilme ao longo dos meses, criando um ambiente propício para bactérias e comprometendo a qualidade da água utilizada para beber, cozinhar e tomar banho.',
      'A Ambiental realiza a higienização completa sem uso de escovas de aço que arranham o reservatório, fazendo esgotamento controlado, escovação sanitária, desinfecção com hipoclorito na concentração técnica correta e verificação de vedação da tampa.'
    ],
    heroImage: caixaDaguaImg,
    thumbnailImage: caixaDaguaImg,
    targets: [
      'Caixas d’água residenciais de polietileno, fibra ou concreto',
      'Cisternas e reservatórios subterrâneos',
      'Reservatórios elevados de condomínios e prédios',
      'Tanques de água de escolas, clínicas, restaurantes e indústrias'
    ],
    benefits: [
      'Eliminação completa de lodo, algas, sedimentos e micro-organismos patogênicos',
      'Desinfecção controlada preservando a integridade estrutural do reservatório',
      'Vistoria de boias, registros e vedação contra entrada de insetos e roedores',
      'Certificado de Higienização de Reservatório com data da próxima limpeza'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Bloqueio e Esgotamento',
        description: 'Fechamento do registro, drenagem segura do reservatório e proteção da tubulação de saída para não entupir canos.'
      },
      {
        number: '02',
        title: 'Escovação e Desinfecção',
        description: 'Remoção de resíduos com equipamentos dedicados e sanitização das paredes e fundo com solução clorada dosada.'
      },
      {
        number: '03',
        title: 'Enxágue, Vedação e Laudo',
        description: 'Enxágue técnico, reabastecimento, checagem da tampa e emissão do Certificado de Higienização.'
      }
    ],
    faqs: [
      {
        question: 'Com qual frequência a caixa d’água deve ser limpa?',
        answer: 'A recomendação da Vigilância Sanitária é realizar a limpeza e desinfecção a cada 6 meses, tanto em residências quanto em empresas e condomínios.'
      },
      {
        question: 'Quanto tempo o imóvel fica sem água?',
        answer: 'O procedimento residencial leva em média de 1h30 a 2h30, com rápida liberação do abastecimento logo após o enxágue final.'
      },
      {
        question: 'Vocês atendem condomínios e reservatórios grandes?',
        answer: 'Sim. Contamos com bombas de sucção de alta vazão, equipamentos de espaço confinado e equipe treinada para reservatórios de pequeno a grande porte.'
      }
    ],
    contactPreset: "Limpeza de Caixas d'água",
    warrantyLabel: 'Certificado Semestral de Potabilidade',
    environments: ['Residências', 'Condomínios e Edifícios', 'Escolas e Hospitais', 'Restaurantes e Indústrias']
  },
  sanitizacao: {
    matchKeywords: ['sanitiz', 'desinfecc'],
    kicker: 'Biossegurança e Qualidade do Ar',
    subtitle: 'Desinfecção de ambientes de alta eficácia contra vírus, bactérias, fungos e ácaros com névoa fina biodegradável que não mancha superfícies.',
    longDescription: [
      'A sanitização profissional vai além da limpeza convencional, atingindo superfícies, tecidos, frestas e áreas de contato frequente com micropartículas sanitizantes que formam uma película protetora antimicrobiana.',
      'É a solução ideal para ambientes com circulação de pessoas, clínicas, academias, escritórios, escolas e residências com pessoas alérgicas, idosos ou recém-nascidos.'
    ],
    heroImage: sanitizacaoImg,
    thumbnailImage: sanitizacaoImg,
    targets: [
      'Vírus e bactérias em superfícies de alto contato',
      'Fungos, mofo e odores orgânicos persistentes',
      'Ácaros e agentes desencadeadores de alergias respiratórias',
      'Ambientes climatizados, estofados, cortinas e áreas comuns'
    ],
    benefits: [
      'Nebulização a frio (UBV) que alcança áreas inacessíveis à limpeza comum',
      'Produto biodegradável, não corrosivo e seguro para equipamentos eletrônicos',
      'Redução drástica de agentes causadores de rinite, alergias e contaminações',
      'Rápida liberação do ambiente e emissão de certificado de sanitização'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Avaliação de Biossegurança',
        description: 'Mapeamento da metragem, circulação de pessoas e superfícies críticas do imóvel.'
      },
      {
        number: '02',
        title: 'Nebulização de Micropartículas',
        description: 'Aplicação uniforme com equipamento UBV profissional utilizando sanitizante de amplo espectro aprovado pela ANVISA.'
      },
      {
        number: '03',
        title: 'Liberação Rápida e Selo',
        description: 'Secagem rápida sem resíduos oleosos e emissão do certificado técnico de ambiente sanitizado.'
      }
    ],
    faqs: [
      {
        question: 'A sanitização danifica computadores, móveis ou papéis?',
        answer: 'Não. A nebulização UBV gera gotículas ultrafinas que evaporam rapidamente sem encharcar ou manchar móveis, tecidos ou eletrônicos.'
      },
      {
        question: 'Quanto tempo após a aplicação posso usar o espaço?',
        answer: 'Em média, o ambiente pode ser utilizado novamente entre 30 e 60 minutos após a conclusão da sanitização.'
      },
      {
        question: 'Ajuda em ambientes com mofo ou cheiro forte?',
        answer: 'Sim. O sanitizante atua diretamente na eliminação de fungos e bactérias responsáveis por mofo e maus odores.'
      }
    ],
    contactPreset: 'Sanitização',
    warrantyLabel: 'Certificado de Ambiente Sanitizado',
    environments: ['Clínicas e Consultórios', 'Escritórios e Lojas', 'Escolas e Academias', 'Residências e Veículos']
  },
  desentupimento: {
    matchKeywords: ['desentup', 'hidraul', 'esgoto'],
    kicker: 'Desobstrução Técnica sem Quebra-Quebra',
    subtitle: 'Desentupimento rápido e limpo de pias, ralos, vasos sanitários, caixas de gordura e redes de esgoto com equipamentos rotativos modernos.',
    longDescription: [
      'Obstruções na rede hidráulica causam transtornos imediatos, mau cheiro e risco de retorno de esgoto. Nossa equipe atua com agilidade utilizando máquinas desentupidoras rotativas e hidrojateamento técnico para remover gordura solidificada, detritos e raízes sem quebrar pisos ou azulejos.',
      'Além de restabelecer o fluxo total da tubulação, realizamos inspeção preventiva para evitar reincidências e preservar a vida útil do encanamento.'
    ],
    heroImage: desentupimentoImg,
    thumbnailImage: desentupimentoImg,
    targets: [
      'Pias de cozinha, tanques e ralos de banheiro',
      'Vasos sanitários e colunas prediais',
      'Caixas de gordura e redes de esgoto residenciais ou comerciais',
      'Tubulações de águas pluviais e galerias'
    ],
    benefits: [
      'Desobstrução limpa sem necessidade de quebrar pisos ou paredes',
      'Equipamentos de alta potência que removem gordura petrificada e detritos',
      'Atendimento ágil em Uberaba e região para emergências hidráulicas',
      'Preservação completa das tubulações de PVC, ferro ou cerâmica'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Localização do Ponto Obstruído',
        description: 'Avaliação do ramal hidráulico para identificar o local e a natureza exata do entupimento.'
      },
      {
        number: '02',
        title: 'Desobstrução Mecânica Limpa',
        description: 'Uso de cabos flexíveis com ponteiras específicas que raspam e liberam o diâmetro total da tubulação.'
      },
      {
        number: '03',
        title: 'Teste de Vazão e Garantia',
        description: 'Teste completo de escoamento com água corrente e entrega do serviço com garantia.'
      }
    ],
    faqs: [
      {
        question: 'Vocês precisam quebrar o piso ou azulejo para desentupir?',
        answer: 'Não. Nossos equipamentos alcançam o ponto obstruído diretamente pelos acessos existentes da tubulação, evitando obras e sujeira.'
      },
      {
        question: 'Vocês fazem desentupimento em restaurantes e condomínios?',
        answer: 'Sim. Atendemos residências, condomínios, cozinhas industriais e estabelecimentos comerciais com limpeza de ramais e caixas de gordura.'
      },
      {
        question: 'O atendimento é rápido em caso de urgência?',
        answer: 'Sim, priorizamos chamados emergenciais de esgoto e retorno de água para resolver o problema no menor prazo possível.'
      }
    ],
    contactPreset: 'Desentupimento',
    warrantyLabel: 'Desobstrução Limpa com Garantia',
    environments: ['Residências', 'Condomínios', 'Restaurantes e Cozinhas', 'Comércios e Indústrias']
  },
  desratizacao: {
    matchKeywords: ['rat', 'roedor', 'desratiz'],
    kicker: 'Controle Seguro de Roedores',
    subtitle: 'Eliminação definitiva de ratos, ratazanas e camundongos com porta-iscas lacrados de segurança, monitoramento de trilhas e vedação preventiva.',
    longDescription: [
      'Roedores representam grave risco à saúde pública (como leptospirose e hantavirose) além de causarem prejuízos em fiações elétricas, estoques de alimentos e embalagens.',
      'A desratização da Ambiental utiliza estações porta-iscas travadas com chave — impedindo o acesso de crianças e pets — com raticidas anticoagulantes de dose única e amargante de segurança, posicionados estrategicamente nas rotas identificadas pela inspeção técnica.'
    ],
    heroImage: pestRatoImg,
    thumbnailImage: pestRatoImg,
    targets: [
      'Ratazanas (Rattus norvegicus) em redes de esgoto e áreas externas',
      'Ratos de telhado (Rattus rattus) em forros e árvores',
      'Camundongos (Mus musculus) em despensas, estoques e cozinhas',
      'Monitoramento preventivo contínuo para empresas e indústrias'
    ],
    benefits: [
      'Estações porta-iscas lacradas com chave, 100% seguras para pets e crianças',
      'Iscas parafinadas resistentes à umidade com substância amargante de proteção',
      'Mapeamento técnico de acessos físicos (buracos, vãos de portas e ralos)',
      'Relatórios de monitoramento e certificado exigido pela Vigilância Sanitária'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Rastreamento de Trilhas e Acessos',
        description: 'Identificação de fezes, manchas de gordura, roeduras e pontos de entrada no imóvel ou galpão.'
      },
      {
        number: '02',
        title: 'Instalação de Porta-Iscas Seguros',
        description: 'Distribuição estratégica de estações identificadas e travadas com a isca adequada para cada espécie.'
      },
      {
        number: '03',
        title: 'Monitoramento e Bloqueio',
        description: 'Acompanhamento do consumo, reposição controlada e orientações de vedação para impedir novos acessos.'
      }
    ],
    faqs: [
      {
        question: 'Os ratos morrem dentro de casa deixando mau cheiro?',
        answer: 'Os raticidas profissionais utilizados provocam desidratação progressiva e reduzem significativamente o risco de odores, além de fazerem o roedor buscar ambientes externos.'
      },
      {
        question: 'Meu cachorro ou gato pode comer a isca?',
        answer: 'Não. As iscas ficam dentro de caixas porta-iscas resistentes e travadas com chave, contendo ainda agente amargante (Bitrex) que impede a ingestão acidental.'
      },
      {
        question: 'Quanto tempo leva para controlar uma infestação de roedores?',
        answer: 'A redução é percebida logo na primeira semana, com controle completo geralmente consolidado entre 10 e 21 dias conforme o tamanho da colônia.'
      }
    ],
    contactPreset: 'Desratização',
    warrantyLabel: 'Estações Seguras e Monitoramento',
    environments: ['Residências e Quintais', 'Supermercados e Depósitos', 'Restaurantes e Padarias', 'Galpões e Indústrias']
  },
  dengue: {
    matchKeywords: ['dengue', 'aedes', 'mosquit', 'pernilong'],
    kicker: 'Combate ao Aedes aegypti e Mosquitos',
    subtitle: 'Nebulização espacial, tratamento residual em áreas verdes e aplicação de larvicidas biológicos para eliminar focos do mosquito da dengue, zika e chikungunya.',
    longDescription: [
      'O combate eficaz ao Aedes aegypti exige atuação simultânea contra os mosquitos adultos e contra as larvas presentes em ralos, calhas, bromélias e pontos de acúmulo de água.',
      'A Ambiental aplica nebulização técnica em áreas externas, jardins e perímetros de imóveis combinada com larvicidas seguros e inspeção detalhada de criadouros, protegendo residências, condomínios, escolas e áreas de lazer em Uberaba e região.'
    ],
    heroImage: dengueImg,
    thumbnailImage: pestDengueImg,
    targets: [
      'Mosquito Aedes aegypti (transmissor de Dengue, Zika e Chikungunya)',
      'Pernilongos (Culex) em jardins, quintais e varandas',
      'Focos larvais em ralos, bandejas, calhas e áreas externas',
      'Proteção preventiva para eventos, chácaras, escolas e condomínios'
    ],
    benefits: [
      'Ação dupla: eliminação imediata de adultos + bloqueio de larvas',
      'Nebulização direcionada que respeita plantas ornamentais e jardins',
      'Produtos aprovados para saúde pública com alta segurança ambiental',
      'Inspeção ativa de possíveis criadouros no imóvel'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Varredura de Criadouros',
        description: 'Vistoria completa de calhas, ralos externos, áreas de jardim, piscinas e pontos sombreados.'
      },
      {
        number: '02',
        title: 'Nebulização e Larvicida',
        description: 'Aplicação espacial de micropartículas nos pontos de pouso dos mosquitos e tratamento larval em pontos de água.'
      },
      {
        number: '03',
        title: 'Barreira Preventiva',
        description: 'Proteção residual das áreas de convivência e entrega do checklist preventivo para manter o espaço seguro.'
      }
    ],
    faqs: [
      {
        question: 'A aplicação contra dengue prejudica plantas do jardim?',
        answer: 'Não. Utilizamos produtos específicos na diluição técnica adequada para áreas ajardinadas, protegendo a vegetação.'
      },
      {
        question: 'Qual o melhor horário para fazer o controle do Aedes aegypti?',
        answer: 'Os períodos de início da manhã ou final da tarde costumam ter maior atividade do mosquito, potencializando o resultado da nebulização.'
      },
      {
        question: 'Vocês atendem condomínios e escolas inteiras?',
        answer: 'Sim. Realizamos ações periódicas em áreas comuns de condomínios, clubes, escolas, chácaras e empresas.'
      }
    ],
    contactPreset: 'Dengue',
    warrantyLabel: 'Protocolo de Saúde Pública ANVISA',
    environments: ['Residências e Quintais', 'Condomínios e Clubes', 'Escolas e Creches', 'Chácaras e Áreas de Eventos']
  },
  escorpioes: {
    matchKeywords: ['escorp'],
    pageHeading: 'Controle de escorpiões em Uberaba',
    kicker: 'Inspeção Técnica e Prevenção Especializada',
    subtitle: 'Encontrou um escorpião em casa ou na empresa? Não tente pegá-lo com as mãos. Afaste crianças e animais e fale com a nossa equipe.',
    heroWhatsappPrimary: true,
    overviewHeading: 'Por que eles aparecem',
    longDescription: [
      'Escorpiões buscam abrigo, umidade e alimento, principalmente baratas. Entram por ralos, frestas e caixas de passagem e se escondem em entulho, madeira e tijolos empilhados. No verão, a atenção deve ser redobrada.'
    ],
    heroImage: pestEscorpiaoImg,
    thumbnailImage: pestEscorpiaoImg,
    targetsHeading: 'Como prevenir',
    targets: [
      'Use ralos com fechamento e vede as soleiras das portas.',
      'Elimine entulho, folhas e materiais acumulados.',
      'Mantenha o lixo bem fechado.',
      'Sacuda roupas, toalhas e sapatos antes de usar.',
      'Afaste camas e berços da parede.'
    ],
    methodologyHeading: 'Como trabalhamos',
    methodologyNote:
      'Aplicar veneno por conta própria pode espalhar os escorpiões. Por isso, avaliamos o local antes de indicar qualquer produto.',
    benefitsHeading: 'Por que escolher a Ambiental',
    benefits: [
      'Mais de 15 anos de experiência em Uberaba e região',
      'Empresa licenciada pela Vigilância Sanitária',
      'Avaliação técnica do imóvel antes da indicação de qualquer produto',
      'Atendimento em Uberaba, Uberlândia, Araxá, Sacramento, Delta, Conquista e Igarapava'
    ],
    processSteps: [
      {
        number: '01',
        title: 'Inspeção completa de abrigos e acessos',
        description: 'Inspeção de ralos, caixas de gordura, quintal e possíveis esconderijos.'
      },
      {
        number: '02',
        title: 'Redução da fonte de alimento',
        description: 'Controle de baratas, para reduzir o alimento disponível.'
      },
      {
        number: '03',
        title: 'Bloqueio físico de entradas',
        description: 'Orientação de vedação de ralos, portas e frestas.'
      },
      {
        number: '04',
        title: 'Proteção contínua',
        description: 'Plano de prevenção para o seu imóvel.'
      }
    ],
    emergencyAlert: {
      title: 'Fui picado. E agora?',
      lead: 'Procure atendimento médico imediatamente, mesmo que a dor pareça leve. Crianças correm mais risco de piora rápida. Em emergência, ligue para o SAMU: 192.',
      points: [
        'Água e sabão podem ajudar, mas nunca adie o socorro para isso.',
        'Gelo, torniquete, cortes e sucção estão proibidos.'
      ]
    },
    inspectionCta: {
      title: 'Peça sua inspeção',
      summary: 'Ambiental Controle de Pragas: mais de 15 anos de experiência, licenciada pela Vigilância Sanitária.',
      hours: 'Segunda a Sexta: 08h às 18h · Sábado: 08h às 12h',
      buttonLabel: 'Pedir orçamento no WhatsApp'
    },
    faqsHeading: 'Perguntas frequentes',
    faqs: [
      {
        question: 'Dedetização mata escorpião?',
        answer: 'Sozinha, não é a solução. O principal é eliminar abrigo, acesso e alimento.'
      },
      {
        question: 'Apareceu só um. Devo me preocupar?',
        answer: 'Sim, vale inspecionar. Pode haver outros escondidos.'
      },
      {
        question: 'Vocês atendem fora de Uberaba?',
        answer: 'Sim: Uberlândia, Araxá, Sacramento, Delta, Conquista e Igarapava.'
      }
    ],
    contactPreset: 'Escorpiões',
    warrantyLabel: 'Licenciada pela Vigilância Sanitária',
    environments: ['Residências', 'Condomínios', 'Empresas e Comércios', 'Escolas e Indústrias']
  }
};

export const CORE_DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'default-dedetizacao',
    title: 'Dedetização',
    slug: 'dedetizacao',
    description: 'Controle integrado de pragas urbanas com aplicação direcionada, produtos certificados pela ANVISA e total segurança para sua residência ou empresa.',
    iconName: 'Bug',
    isDefaultFallback: true
  },
  {
    id: 'default-descupinizacao',
    title: 'Descupinização',
    slug: 'descupinizacao',
    description: 'Proteção avançada com métodos modernos e barreiras químicas. Eliminamos cupins com máxima segurança para sua família, pets e patrimônio.',
    iconName: 'Bug',
    isDefaultFallback: true
  },
  {
    id: 'default-desinsetizacao-geral',
    title: 'Desinsetização Geral',
    slug: 'desinsetizacao-geral',
    description: 'Controle de pragas com tecnologia avançada e segurança total. Métodos modernos e biodegradáveis para máxima eficácia e proteção do seu ambiente.',
    iconName: 'SprayCan',
    isDefaultFallback: true
  },
  {
    id: 'default-limpeza-de-caixas-dagua',
    title: "Limpeza de Caixas d'água",
    slug: 'limpeza-de-caixas-dagua',
    description: 'Higienização técnica de reservatórios com métodos modernos e produtos seguros. Garantimos a potabilidade da água e eliminação de patógenos.',
    iconName: 'Droplets',
    isDefaultFallback: true
  },
  {
    id: 'default-sanitizacao',
    title: 'Sanitização',
    slug: 'sanitizacao',
    description: 'Sanitização profissional com métodos modernos e produtos biodegradáveis. Eliminamos microrganismos com total segurança para sua família e pets.',
    iconName: 'SprayCan',
    isDefaultFallback: true
  },
  {
    id: 'default-desentupimento',
    title: 'Desentupimento',
    slug: 'desentupimento',
    description: 'Soluções avançadas de desentupimento com métodos modernos e seguros. Garantimos eficácia imediata e preservação da rede hidráulica.',
    iconName: 'Briefcase',
    isDefaultFallback: true
  },
  {
    id: 'default-desratizacao',
    title: 'Desratização',
    slug: 'desratizacao',
    description: 'Controle avançado de roedores com métodos modernos e iscas seguras. Garantimos eficácia na eliminação de focos priorizando a saúde de sua família e pets.',
    iconName: 'Rat',
    isDefaultFallback: true
  },
  {
    id: 'default-dengue',
    title: 'Dengue',
    slug: 'dengue',
    description: 'Controle especializado do Aedes aegypti com nebulização avançada e larvicidas seguros. Tecnologia eficaz que elimina focos e protege sua família.',
    iconName: 'Bug',
    isDefaultFallback: true
  },
  {
    id: 'default-escorpioes',
    title: 'Escorpiões',
    slug: 'escorpioes',
    description: 'Inspeção de ralos, controle de baratas, orientação de vedação e plano de prevenção contra escorpiões para residências e empresas em Uberaba e região.',
    iconName: 'Bug',
    isDefaultFallback: true
  }
];

export const sortServicesAlphabetically = (list: ServiceItem[]): ServiceItem[] => {
  return [...list].sort((a, b) =>
    (a.title || '').localeCompare(b.title || '', 'pt-BR', { sensitivity: 'base' })
  );
};

export const mergeServicesWithDefaults = (firestoreServices: ServiceItem[]): ServiceItem[] => {
  const normalizedFirestore = (firestoreServices || []).map(service => ({
    ...service,
    slug: getServiceSlug(service)
  }));

  if (normalizedFirestore.length === 0) {
    return sortServicesAlphabetically(CORE_DEFAULT_SERVICES);
  }

  let merged: ServiceItem[] = [...normalizedFirestore];

  // Ensure "Dedetização" is immediately available alongside existing categories if not yet in Firestore
  const hasDedetizacao = merged.some(s => getServiceSlug(s).includes('dedetiz'));
  if (!hasDedetizacao) {
    const dedetizacaoDefault = CORE_DEFAULT_SERVICES.find(s => s.slug === 'dedetizacao');
    if (dedetizacaoDefault) {
      merged = [dedetizacaoDefault, ...merged];
    }
  }

  // Ensure "Escorpiões" is immediately available alongside existing categories if not yet in Firestore
  const hasEscorpioes = merged.some(s => getServiceSlug(s).includes('escorp'));
  if (!hasEscorpioes) {
    const escorpioesDefault = CORE_DEFAULT_SERVICES.find(s => s.slug === 'escorpioes');
    if (escorpioesDefault) {
      merged = [...merged, escorpioesDefault];
    }
  }

  return sortServicesAlphabetically(merged);
};

const findCuratedProfile = (slug: string, title: string): CuratedProfile | null => {
  const hay = `${slug} ${slugifyService(title)}`;
  for (const [key, profile] of Object.entries(CURATED_PROFILES)) {
    if (hay === key || profile.matchKeywords.some(kw => hay.includes(kw))) {
      return profile;
    }
  }
  return null;
};

export const getServiceThumbnail = (service: Pick<ServiceItem, 'slug' | 'title' | 'iconCustomUrl' | 'heroImageUrl'>): string => {
  if (service.iconCustomUrl && service.iconCustomUrl.trim()) {
    return service.iconCustomUrl.trim();
  }
  const slug = getServiceSlug(service);
  const profile = findCuratedProfile(slug, service.title);
  if (profile?.thumbnailImage) {
    return profile.thumbnailImage;
  }
  if (service.heroImageUrl && service.heroImageUrl.trim()) {
    return service.heroImageUrl.trim();
  }
  return pestBarataImg;
};

export const buildServiceSubpageData = (service: ServiceItem): ResolvedServicePage => {
  const slug = getServiceSlug(service);
  const profile = findCuratedProfile(slug, service.title);
  const cleanSummary = stripMarkdownBold(service.description || '');

  const customLongParagraphs = service.longDescription
    ? service.longDescription
        .split('\n')
        .map(p => p.trim())
        .filter(Boolean)
    : [];

  const customBenefits = Array.isArray(service.benefits)
    ? service.benefits.filter(Boolean)
    : typeof (service as any).benefits === 'string'
      ? (service as any).benefits.split('\n').map((b: string) => b.trim()).filter(Boolean)
      : [];

  const customTargets = Array.isArray(service.targetPests)
    ? service.targetPests.filter(Boolean)
    : typeof (service as any).targetPests === 'string'
      ? (service as any).targetPests.split(',').map((t: string) => t.trim()).filter(Boolean)
      : [];

  const heroImage =
    (service.heroImageUrl && service.heroImageUrl.trim()) ||
    profile?.heroImage ||
    dedetizacaoImg;

  const thumbnailImage = getServiceThumbnail(service);

  return {
    id: service.id,
    title: service.title,
    pageHeading: profile?.pageHeading,
    slug,
    kicker: profile?.kicker || 'Serviço Técnico Especializado',
    subtitle:
      (service.subtitle && service.subtitle.trim()) ||
      profile?.subtitle ||
      cleanSummary ||
      `Atendimento especializado em ${service.title} em Uberaba e região com produtos certificados pela ANVISA e garantia técnica.`,
    heroWhatsappPrimary: profile?.heroWhatsappPrimary,
    description: service.description || profile?.subtitle || '',
    overviewHeading: profile?.overviewHeading,
    longDescription:
      customLongParagraphs.length > 0
        ? customLongParagraphs
        : profile?.longDescription || [
            cleanSummary || `Nosso serviço de ${service.title} é realizado por técnicos capacitados com diagnóstico completo no local, garantindo máxima eficácia e segurança ambiental.`,
            `Todos os procedimentos da Ambiental Controle de Pragas utilizam produtos regulamentados pela ANVISA, respeitando normas rigorosas de biossegurança para residências, condomínios, comércios e indústrias em Uberaba e região.`
          ],
    heroImage,
    thumbnailImage,
    iconName: service.iconName || 'Briefcase',
    iconCustomUrl: service.iconCustomUrl,
    targetsHeading: profile?.targetsHeading,
    targets:
      customTargets.length > 0
        ? customTargets
        : profile?.targets || [
            `Atendimento preventivo e corretivo em ${service.title}`,
            'Inspeção detalhada de áreas internas e externas',
            'Aplicação com equipamentos de precisão e baixo impacto',
            'Soluções sob medida para residências e empresas'
          ],
    methodologyHeading: profile?.methodologyHeading,
    methodologyNote: profile?.methodologyNote,
    benefitsHeading: profile?.benefitsHeading,
    benefits:
      customBenefits.length > 0
        ? customBenefits
        : profile?.benefits || [
            'Produtos certificados pela ANVISA e ambientalmente responsáveis',
            'Equipe técnica uniformizada, treinada e equipada',
            'Emissão de Certificado e Laudo Técnico oficial',
            'Atendimento ágil em Uberaba e cidades da região'
          ],
    processSteps: profile?.processSteps || [
      {
        number: '01',
        title: 'Diagnóstico Técnico',
        description: `Avaliação completa do ambiente para planejar a execução ideal de ${service.title}.`
      },
      {
        number: '02',
        title: 'Execução Especializada',
        description: 'Aplicação controlada com equipamentos profissionais e produtos registrados na ANVISA.'
      },
      {
        number: '03',
        title: 'Certificação e Garantia',
        description: 'Entrega do laudo técnico oficial e orientações preventivas para proteção contínua.'
      }
    ],
    emergencyAlert: profile?.emergencyAlert,
    inspectionCta: profile?.inspectionCta,
    faqsHeading: profile?.faqsHeading,
    faqs: profile?.faqs || [
      {
        question: `Como funciona o agendamento para ${service.title}?`,
        answer: 'Você pode solicitar seu orçamento gratuito pelo formulário abaixo ou direto pelo WhatsApp. Nossa equipe responde rapidamente para agendar o melhor horário.'
      },
      {
        question: 'Vocês emitem certificado e laudo técnico?',
        answer: 'Sim. Todos os serviços executados pela Ambiental Controle de Pragas acompanham certificado técnico válido para residências, condomínios e fiscalização sanitária.'
      },
      {
        question: 'Os produtos são seguros para crianças e animais de estimação?',
        answer: 'Sim. Trabalhamos com formulações profissionais aprovadas pela ANVISA, com orientações claras de segurança e retorno rápido ao ambiente.'
      }
    ],
    contactPreset: profile?.contactPreset || service.title,
    warrantyLabel: profile?.warrantyLabel || 'Laudo Técnico e Garantia ANVISA',
    environments: profile?.environments || ['Residências', 'Condomínios', 'Comércios', 'Indústrias']
  };
};
