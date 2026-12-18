import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SEO } from '../components/seo/SEO';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { HUNTER_CLUB_COMPANY_INFO, resolveOfficialOpeningDate } from '../data/companyInfo';
import { IMAGES, STOCK_NIGHTCLUB_MEN_IMAGES } from '../data/assets';

interface Space {
  name: string;
  subtitle?: string;
  description: string;
  image: string;
}

interface TeamMember {
  name: string;
  role: string;
  description: string;
  image: string;
}

export interface SobreConfig {
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  seoImage?: string;
  ogTitle?: string;
  ogDescription?: string;
  seoNoindex?: boolean;
  introText1: string;
  introText2: string;
  historyTitle: string;
  historyText: string;
  historyImage: string;
  discreteTitle: string;
  discreteText: string;
  discreteImage: string | string[];
  legacyTitle: string;
  legacyText: string;
  beyondPartiesTitle?: string;
  beyondPartiesText?: string;
  missionText?: string;
  visionText?: string;
  valuesList?: string[];
  impactPhrase: string;
  impactSubtitle?: string;
  impactBgImage?: string;
  impactAnimate?: boolean;
  openingDate: string;
  spacesTitle: string;
  spaces: Space[];
  teamTitle: string;
  teamSubtitle: string;
  team: TeamMember[];
}

export const DEFAULT_SOBRE_CONFIG: SobreConfig = {
  seoTitle: 'Sobre o Clube | Hunter Club São Paulo',
  seoDescription:
    'Conheça o Hunter Club em Santa Cecília, Centro de São Paulo: dois ambientes independentes (Hangar e Subsolo), nossa história, estrutura, comunidade, missão, visão e valores.',
  seoKeywords:
    'hunter club, hunter club são paulo, santa cecília, hangar, subsolo, cruising masculino sp, casa noturna lgbtqia+ sp, adino cardoso',
  introText1:
    'O HUNTER CLUB É UM CLUBE DE ENTRETENIMENTO ADULTO LOCALIZADO EM SANTA CECÍLIA, NO CENTRO DE SÃO PAULO, QUE UNE MÚSICA, DIVERSIDADE, LIBERDADE DE EXPRESSÃO E A CULTURA DO CRUISING MASCULINO EM DOIS AMBIENTES DISTINTOS.',
  introText2:
    'Mais do que uma casa noturna, somos um ponto de encontro para quem busca novas experiências, conexões reais e liberdade para ser quem é, sempre com respeito à individualidade e aos limites de cada pessoa.',
  historyTitle: 'NOSSA HISTÓRIA',
  historyText:
    'Idealizado por Adino Cardoso, professor de literatura e apaixonado pela música e pela cultura noturna, o Hunter Club nasceu com a proposta de reunir diferentes públicos, estilos e expressões em um espaço plural e acolhedor.\n\nCom uma programação que transita entre música eletrônica, pop, funk e diferentes manifestações da cultura urbana, o Hunter vem construindo sua identidade na noite paulistana, recebendo artistas, DJs, produtores independentes e festas de diferentes segmentos da comunidade LGBTQIA+.\n\nEm uma nova etapa de sua trajetória, o clube amplia sua atuação com uma programação dedicada ao público masculino, incorporando a cultura cruising à sua estrutura de entretenimento e consolidando uma nova experiência no Centro de São Paulo.',
  historyImage: STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner,
  discreteTitle: 'NOSSA ESTRUTURA',
  discreteText:
    'Localizado na Avenida São João, próximo à estação Santa Cecília do metrô, o Hunter Club possui dois pavimentos independentes, que podem funcionar separadamente ou de maneira integrada, conforme a programação de cada evento.\n\n• Dois pavimentos independentes\n• Pistas de dança\n• Bares\n• Áreas de convivência\n• Espaços cruising\n• Darkroom\n• Áreas reservadas\n• Chapelaria\n• Banheiros\n• Estrutura de som e iluminação\n• Espaços para festas e produções independentes',
  discreteImage: [
    STOCK_NIGHTCLUB_MEN_IMAGES.hangarDancefloor,
    STOCK_NIGHTCLUB_MEN_IMAGES.subsoloCruising,
    STOCK_NIGHTCLUB_MEN_IMAGES.clubBarMen,
  ],
  legacyTitle: 'NOSSA COMUNIDADE',
  legacyText:
    'O Hunter Club nasceu da diversidade e da liberdade de expressão. Acreditamos que diferentes corpos, estilos, identidades e personalidades fazem parte da riqueza da vida noturna paulistana.\n\nNossa programação reúne frequentadores de diferentes gerações, tribos e interesses, respeitando a proposta e o público de cada evento.\n\nSeja para dançar, encontrar amigos, conhecer novas pessoas ou simplesmente aproveitar a noite, o Hunter é um espaço para viver suas próprias escolhas.',
  beyondPartiesTitle: 'ALÉM DAS FESTAS',
  beyondPartiesText:
    'O Hunter Club também disponibiliza sua estrutura para produtores, artistas, coletivos e empresas interessados na realização de eventos personalizados.\n\n• Festas independentes\n• Eventos temáticos\n• Aniversários e confraternizações\n• Apresentações artísticas\n• Lançamentos\n• Eventos corporativos\n• Ativações de marcas\n• Produções audiovisuais\n\nUma estrutura versátil para projetos que buscam personalidade, liberdade criativa e uma localização estratégica em São Paulo.',
  missionText:
    'Proporcionar experiências de entretenimento que valorizem a diversidade, a liberdade de expressão, a música e as conexões humanas, promovendo uma convivência pautada pelo respeito e pela responsabilidade.',
  visionText:
    'Consolidar o Hunter Club como uma referência em entretenimento adulto e cultura noturna em São Paulo, aproximando comunidades, artistas, produtores e diferentes públicos.',
  valuesList: [
    'Liberdade com responsabilidade',
    'Consentimento acima de tudo',
    'Respeito à diversidade',
    'Privacidade e discrição',
    'Autenticidade e expressão pessoal',
    'Valorização da cultura LGBTQIA+',
    'Acolhimento e convivência respeitosa',
  ],
  impactPhrase: 'DOIS AMBIENTES.\nINFINITAS CONEXÕES.',
  impactSubtitle: 'HUNTER CLUB • MÚSICA, LIBERDADE E CONEXÃO • SÃO PAULO - SP',
  impactBgImage: STOCK_NIGHTCLUB_MEN_IMAGES.neonCrowdMen,
  impactAnimate: false,
  openingDate: HUNTER_CLUB_COMPANY_INFO.openingDateISO,
  spacesTitle: 'DOIS AMBIENTES, DIFERENTES POSSIBILIDADES',
  spaces: [
    {
      name: 'HANGAR',
      subtitle: 'ANDAR SUPERIOR',
      description:
        'O espaço dedicado à música, à convivência e à energia da noite paulistana. Localizado no andar superior, o Hangar reúne pista de dança, iluminação especial, bar e áreas de socialização. Um ambiente versátil que recebe festas temáticas, apresentações de DJs, eventos próprios e produções de parceiros.',
      image: STOCK_NIGHTCLUB_MEN_IMAGES.hangarDancefloor,
    },
    {
      name: 'SUBSOLO',
      subtitle: 'ANDAR INFERIOR',
      description:
        'Uma nova experiência de cruising masculino no coração de São Paulo. O Subsolo reúne uma ampla pista, bar, ambientes reservados e espaços de convivência, com programação direcionada a homens adultos que buscam liberdade, autenticidade e novas conexões, em uma atmosfera intimista, descontraída e livre de julgamentos.',
      image: STOCK_NIGHTCLUB_MEN_IMAGES.subsoloCruising,
    },
  ],
  teamTitle: 'IDEALIZAÇÃO & ATENDIMENTO',
  teamSubtitle:
    'Conheça quem idealizou o Hunter Club e nossa equipe pronta para receber você em Santa Cecília, no coração de São Paulo.',
  team: [
    {
      name: 'ADINO CARDOSO',
      role: 'IDEALIZADOR & DIREÇÃO',
      description:
        'Professor de literatura e apaixonado pela música e pela cultura noturna, idealizou o Hunter Club para unir diversidade, música, liberdade de expressão e a cultura cruising em um espaço plural no Centro de São Paulo.',
      image: IMAGES.team.adino,
    },
    {
      name: 'ATENDIMENTO HUNTER',
      role: 'SUPORTE & EVENTOS',
      description:
        'Atendimento rápido pelo WhatsApp (11) 92185-8990 para dúvidas sobre a programação HOTBAR, festas parceiras, ingressos, chapelaria e locação dos ambientes Hangar e Subsolo.',
      image: IMAGES.team.atendimento,
    },
  ],
};

function isLegacySobreData(data: Partial<SobreConfig> | null | undefined): boolean {
  if (!data) return true;
  const blob = `${data.seoTitle || ''} ${data.introText1 || ''} ${data.historyText || ''} ${data.teamTitle || ''}`.toLowerCase();
  return (
    blob.includes('upgrade club') ||
    blob.includes('hunter club') ||
    blob.includes('brasília') ||
    blob.includes('evaldo amorim') ||
    blob.includes('rodrigo camilo') ||
    blob.includes('vila buarque')
  );
}

const ImpactPhrase = ({
  text,
  subtitle,
  bgImage,
}: {
  text: string;
  subtitle?: string;
  bgImage?: string;
  animate?: boolean;
}) => {
  const clean = (text || '').replace(/^["'“”«»]+|["'“”«»]+$/g, '').trim();
  const rawLines = clean.includes('\n')
    ? clean.split('\n').map((l) => l.trim()).filter(Boolean)
    : clean.split(/\.\s+/).map((l) => l.replace(/\.$/, '').trim()).filter(Boolean);
  const line1 = rawLines[0] || 'DOIS AMBIENTES.';
  const line2 = rawLines.slice(1).join(' ') || 'INFINITAS CONEXÕES.';

  return (
    <div
      className="relative w-full py-14 md:py-20 border-y border-[#A855F7]/40 flex items-center justify-center px-4 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #4934A6 0%, #4934A6 36%, #A855F7 68%, #F50080 100%)',
      }}
    >
      {bgImage && (
        <div className="absolute inset-0 z-0 pointer-events-none opacity-20 mix-blend-overlay">
          <img src={bgImage} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="text-center w-full max-w-7xl mx-auto relative z-20 flex flex-col items-center justify-center">
        <h2 className="font-alfa font-normal text-3xl sm:text-5xl md:text-6xl lg:text-7xl text-white tracking-wider leading-[1.08] uppercase flex flex-col items-center gap-2 md:gap-3 drop-shadow-[0_4px_18px_rgba(0,0,0,0.45)]">
          <span className="font-alfa font-normal text-white">{line1}</span>
          <span className="font-alfa font-normal text-white">{line2}</span>
        </h2>

        {subtitle && (
          <p className="font-oswald text-white/95 text-xs sm:text-sm md:text-base uppercase tracking-[0.28em] mt-5 max-w-2xl text-center">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
};

export function Sobre() {
  const [config, setConfig] = useState<SobreConfig>(DEFAULT_SOBRE_CONFIG);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchData = async () => {
      try {
        const docRef = doc(db, 'settings', 'sobre_config');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data() as SobreConfig;
          if (!isLegacySobreData(data)) {
            setConfig({
              ...DEFAULT_SOBRE_CONFIG,
              ...data,
              openingDate: resolveOfficialOpeningDate(data.openingDate),
            });
          }
        }
      } catch (error) {
        console.error('Erro ao carregar configurações da página sobre:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center text-[#F50080] font-oswald uppercase tracking-widest animate-pulse">
        Carregando...
      </div>
    );
  }

  const formatParagraphs = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, key) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={key} className="h-3" />;
      if (trimmed.startsWith('•') || trimmed.startsWith('- ')) {
        const cleanItem = trimmed.replace(/^[•\-]\s*/, '');
        return (
          <div key={key} className="flex items-start gap-3 py-1 text-gray-200">
            <span
              className="w-2 h-2 rounded-full mt-2.5 shrink-0"
              style={{ background: 'linear-gradient(135deg, #F50080 0%, #A855F7 100%)' }}
            />
            <span>{cleanItem}</span>
          </div>
        );
      }
      return (
        <p key={key} className="mb-3 last:mb-0">
          {trimmed}
        </p>
      );
    });
  };

  const discreteImages = Array.isArray(config.discreteImage)
    ? config.discreteImage.filter(Boolean)
    : config.discreteImage
    ? [config.discreteImage]
    : [];

  return (
    <>
      <SEO
        title={config.seoTitle || 'Sobre o Clube | Hunter Club São Paulo'}
        description={config.seoDescription}
        keywords={config.seoKeywords}
        image={config.seoImage}
        ogTitle={config.ogTitle}
        noindex={config?.seoNoindex || false}
        ogDescription={config.ogDescription}
      />

      <div className="w-full bg-[#050505] min-h-screen text-white overflow-hidden">
        <div className="pt-10 md:pt-20"></div>

        {/* TÍTULO PRINCIPAL */}
        <div className="w-full flex flex-col items-center justify-center mb-10 mt-10 md:mt-0 px-4">
          <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#141414] border border-[#A855F7]/50 font-oswald text-xs uppercase tracking-[0.25em] text-[#C084FC] mb-4">
            <i className="ph-fill ph-flame text-[#F50080]"></i>
            SOBRE O CLUBE
          </span>
          <h1 className="font-alfa text-4xl md:text-6xl lg:text-7xl bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-tight text-center max-w-4xl drop-shadow-[0_0_24px_rgba(245, 0, 128,0.3)] flex flex-col items-center">
            HUNTER CLUB
            <span className="mt-3 inline-flex items-center gap-2.5 px-5 py-1.5 rounded-full bg-[#141414] border border-[#A855F7]/55 shadow-[0_0_24px_rgba(245, 0, 128,0.22)]">
              <span className="w-2 h-2 rounded-full bg-[#F50080] animate-pulse shrink-0" />
              <span className="font-oswald text-white text-xs sm:text-sm md:text-base tracking-[0.2em] font-bold uppercase">
                LIBERDADE, MÚSICA E CONEXÕES NO CORAÇÃO DE SÃO PAULO
              </span>
            </span>
          </h1>
        </div>

        {/* INTRO TEXTS */}
        <div className="w-full max-w-[920px] mx-auto px-4 md:px-8 mb-20 md:mb-24 text-center flex flex-col gap-5">
          <p className="font-oswald text-gray-100 text-lg md:text-xl font-light tracking-wide uppercase leading-relaxed">
            {config.introText1}
          </p>
          <p className="font-barlow text-gray-400 text-base md:text-lg italic">
            {config.introText2}
          </p>
        </div>

        {/* NOSSA HISTÓRIA */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 mb-20 md:mb-28">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-12 items-stretch">
            <div className="w-full lg:w-[46%] neon-box p-2 overflow-hidden flex">
              <div className="relative w-full aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[380px] overflow-hidden rounded-[10px] group bg-gradient-to-br from-[#4934A6]/45 via-[#141414] to-[#4934A6]/40 flex items-center justify-center">
                <img
                  src={config.historyImage || STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner}
                  alt="Atmosfera noturna do Hunter Club em Santa Cecília, São Paulo"
                  className="w-full h-full object-cover scale-100 group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>

            <div className="w-full lg:w-[54%] flex flex-col justify-center text-left">
              <div className="flex items-center gap-3 mb-5">
                <i className="ph ph-clock-counter-clockwise text-2xl text-[#F50080] shrink-0"></i>
                <h2 className="font-alfa font-normal text-xl md:text-2xl lg:text-3xl bg-gradient-to-r from-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.historyTitle}
                </h2>
              </div>
              <div className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed text-left">
                {formatParagraphs(config.historyText)}
              </div>
            </div>
          </div>
        </div>

        {/* DOIS AMBIENTES: HANGAR & SUBSOLO */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 mb-20 md:mb-28">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#141414] border border-[#A855F7]/40 font-oswald text-[11px] uppercase tracking-[0.22em] text-[#C084FC] mb-3">
              AV. SÃO JOÃO, 1570 • PRÓXIMO AO METRÔ SANTA CECÍLIA
            </span>
            <h2 className="font-alfa font-normal text-2xl md:text-4xl bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-wide mb-3">
              {config.spacesTitle}
            </h2>
            <p className="font-barlow text-gray-400 text-base md:text-lg">
              Da pista de dança aos ambientes mais reservados, cada espaço possui sua própria atmosfera e identidade.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
            {config.spaces.map((space, idx) => (
              <div
                key={idx}
                className="neon-box overflow-hidden rounded-2xl bg-[#141414] border border-[#A855F7]/40 flex flex-col group"
              >
                <div className="relative h-60 md:h-72 w-full overflow-hidden">
                  <img
                    src={space.image}
                    alt={`${space.name} — ${space.subtitle || 'Hunter Club'}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-[#141414]/40 to-transparent" />
                  <div className="absolute bottom-4 left-6 right-6 flex flex-col items-start">
                    {space.subtitle && (
                      <span className="px-3 py-0.5 rounded-full bg-[#F50080]/25 border border-[#F50080]/60 font-oswald text-[11px] font-bold uppercase tracking-[0.22em] text-[#C084FC] mb-2">
                        {space.subtitle}
                      </span>
                    )}
                    <h3 className="font-alfa text-2xl md:text-3xl text-white uppercase tracking-wider">
                      {space.name}
                    </h3>
                  </div>
                </div>
                <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
                  <p className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed">
                    {space.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* NOSSA ESTRUTURA */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 mb-20 md:mb-28">
          <div className="flex flex-col-reverse lg:flex-row gap-10 lg:gap-12 items-center">
            <div className="w-full lg:w-[56%] flex flex-col text-left">
              <div className="flex items-center gap-3 mb-5">
                <i className="ph ph-sparkle text-2xl text-[#F50080] shrink-0"></i>
                <h2 className="font-alfa font-normal text-xl md:text-2xl lg:text-3xl bg-gradient-to-r from-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.discreteTitle}
                </h2>
              </div>
              <div className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed text-left">
                {formatParagraphs(config.discreteText)}
              </div>
            </div>

            <div className="w-full lg:w-[44%] flex flex-col gap-4">
              {discreteImages.length >= 3 && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="col-span-2 relative aspect-[2/1] overflow-hidden group p-1 rounded-xl border border-[#A855F7]/40 bg-[#141414]">
                    <img
                      src={discreteImages[0]}
                      alt="Hangar — Pista de dança e iluminação no Hunter Club"
                      className="w-full h-full object-cover rounded-lg scale-100 group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden group p-1 rounded-xl border border-[#A855F7]/40 bg-[#141414]">
                    <img
                      src={discreteImages[1]}
                      alt="Subsolo — Cruising masculino no Hunter Club"
                      className="w-full h-full object-cover rounded-lg scale-100 group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="relative aspect-[4/3] overflow-hidden group p-1 rounded-xl border border-[#A855F7]/40 bg-[#141414]">
                    <img
                      src={discreteImages[2]}
                      alt="Bar e convivência no Hunter Club"
                      className="w-full h-full object-cover rounded-lg scale-100 group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* NOSSA COMUNIDADE & ALÉM DAS FESTAS */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 mb-20 md:mb-28 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="neon-box p-8 md:p-10 bg-gradient-to-b from-[#141414] to-[#050505] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <i className="ph ph-users-three text-2xl text-[#F50080] shrink-0"></i>
                <h2 className="font-alfa font-normal text-xl md:text-2xl bg-gradient-to-r from-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.legacyTitle || 'NOSSA COMUNIDADE'}
                </h2>
              </div>
              <div className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed">
                {formatParagraphs(config.legacyText)}
              </div>
            </div>
          </div>

          <div className="neon-box p-8 md:p-10 bg-gradient-to-b from-[#141414] to-[#050505] flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <i className="ph ph-confetti text-2xl text-[#F50080] shrink-0"></i>
                <h2 className="font-alfa font-normal text-xl md:text-2xl bg-gradient-to-r from-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.beyondPartiesTitle || 'ALÉM DAS FESTAS'}
                </h2>
              </div>
              <div className="font-barlow text-gray-300 text-base md:text-lg leading-relaxed">
                {formatParagraphs(config.beyondPartiesText || DEFAULT_SOBRE_CONFIG.beyondPartiesText || '')}
              </div>
            </div>
            <div className="mt-6 pt-5 border-t border-white/10">
              <Link
                to="/locacao"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#F50080] to-[#A855F7] text-white font-oswald text-sm font-bold uppercase tracking-widest hover:brightness-110 transition-all"
              >
                <span>Traga seu Evento para a Hunter</span>
                <i className="ph ph-arrow-right"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* MISSÃO, VISÃO E VALORES */}
        <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 mb-20 md:mb-28">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="neon-box p-7 md:p-8 bg-[#141414] flex flex-col">
              <div className="flex items-center gap-2.5 mb-4">
                <i className="ph-fill ph-target text-2xl text-[#F50080]"></i>
                <h3 className="font-alfa text-xl text-white uppercase tracking-wide">NOSSA MISSÃO</h3>
              </div>
              <p className="font-barlow text-gray-300 text-base leading-relaxed">
                {config.missionText || DEFAULT_SOBRE_CONFIG.missionText}
              </p>
            </div>

            <div className="neon-box p-7 md:p-8 bg-[#141414] flex flex-col">
              <div className="flex items-center gap-2.5 mb-4">
                <i className="ph-fill ph-eye text-2xl text-[#F50080]"></i>
                <h3 className="font-alfa text-xl text-white uppercase tracking-wide">NOSSA VISÃO</h3>
              </div>
              <p className="font-barlow text-gray-300 text-base leading-relaxed">
                {config.visionText || DEFAULT_SOBRE_CONFIG.visionText}
              </p>
            </div>

            <div className="neon-box p-7 md:p-8 bg-[#141414] flex flex-col">
              <div className="flex items-center gap-2.5 mb-4">
                <i className="ph-fill ph-heart text-2xl text-[#F50080]"></i>
                <h3 className="font-alfa text-xl text-white uppercase tracking-wide">NOSSOS VALORES</h3>
              </div>
              <ul className="space-y-2 font-barlow text-gray-300 text-sm md:text-base">
                {(config.valuesList || DEFAULT_SOBRE_CONFIG.valuesList || []).map((val, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F50080] mt-2 shrink-0" />
                    <span>{val}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* FRASE DE IMPACTO */}
        {config.impactPhrase && (
          <ImpactPhrase
            text={config.impactPhrase}
            subtitle={config.impactSubtitle}
            bgImage={config.impactBgImage}
            animate={false}
          />
        )}

        {/* IDEALIZAÇÃO & ATENDIMENTO */}
        {config.team && config.team.length > 0 && (
          <div className="w-full bg-[#0D0D0D] border-t border-white/5 py-20 md:py-28">
            <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 text-center">
              <div className="flex justify-center items-center gap-3 mb-5">
                <i className="ph ph-crown text-2xl text-[#F50080] shrink-0"></i>
                <h2 className="font-alfa font-normal text-2xl md:text-3xl bg-gradient-to-r from-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-wide">
                  {config.teamTitle || 'IDEALIZAÇÃO & ATENDIMENTO'}
                </h2>
              </div>
              {config.teamSubtitle && (
                <p className="font-barlow text-gray-400 text-lg max-w-3xl mx-auto mb-14 italic">
                  {config.teamSubtitle}
                </p>
              )}

              <div className="w-full flex justify-center">
                <div
                  className="grid grid-cols-1 md:grid-cols-2 justify-items-center items-start gap-10 lg:gap-12 max-w-3xl mx-auto w-full"
                  id="teamScroll"
                >
                  {config.team.map((member, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-center w-full max-w-[330px] pb-4"
                    >
                      <div className="w-56 aspect-[3/4] md:w-60 md:aspect-[3/4] rounded-2xl overflow-hidden mb-6 border-2 border-[#A855F7]/40 group relative bg-gradient-to-br from-[#4934A6]/35 via-[#141414] to-[#4934A6]/35">
                        <img
                          src={member.image}
                          alt={member.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top transition-all duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 ring-2 ring-[#F50080] rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
                      </div>

                      <h3 className="font-oswald font-bold text-2xl text-white uppercase tracking-wider mb-1">
                        {member.name}
                      </h3>
                      <span className="font-oswald text-[#F50080] text-xs tracking-[0.2em] uppercase mb-3">
                        {member.role}
                      </span>
                      <p className="font-barlow text-gray-300 text-sm leading-relaxed text-center">
                        {member.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
