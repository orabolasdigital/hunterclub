import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useWhatsApp } from '../../hooks/useWhatsApp';
import { BRAND_LOGOS, LINKS, resolveHorizontalWhiteLogo } from '../../data/assets';
import { HUNTER_CLUB_COMPANY_INFO } from '../../data/companyInfo';
import { 
  ShieldCheck, 
  Spiral, 
  Shield, 
  WhatsappLogo, 
  InstagramLogo,
  XLogo,
  Ticket,
  EnvelopeSimple, 
  MapPin, 
  Star 
} from '@phosphor-icons/react';

export function Footer() {
  const [config, setConfig] = useState<any>(null);
  const { config: wppConfig } = useWhatsApp();
  const centralNumber = (wppConfig?.centralNumber && !String(wppConfig.centralNumber).includes('92659') && !String(wppConfig.centralNumber).includes('96351') && !String(wppConfig.centralNumber).includes('98163'))
    ? wppConfig.centralNumber
    : HUNTER_CLUB_COMPANY_INFO.whatsappDigits;

  useEffect(() => {
    async function loadConfig() {
      try {
        const snap = await getDoc(doc(db, 'settings', 'home_config'));
        if (snap.exists()) {
          setConfig(snap.data());
        }
      } catch (e) {
        console.error("Erro ao carregar footer:", e);
      }
    }
    loadConfig();
  }, []);

  const logoUrl = resolveHorizontalWhiteLogo(config?.footerLogo);

  const hasLegacyDesc =
    !config?.footerText ||
    config.footerText.includes('Clube Soho') ||
    config.footerText.includes('Brasília') ||
    config.footerText.includes('Referência internacional em São Paulo como bar naturista') ||
    config.footerText.includes('Cruising Bar de São Paulo');

  const descText = hasLegacyDesc
    ? 'Hunter Club São Paulo — clube de entretenimento adulto, música, festas, cruising masculino e eventos especiais. Dois ambientes independentes em Santa Cecília, no coração da capital paulista.'
    : config.footerText;

  const email = (config?.footerEmail && !String(config.footerEmail).includes('upgradeclub') && !String(config.footerEmail).includes('soho'))
    ? config.footerEmail
    : HUNTER_CLUB_COMPANY_INFO.email;
  const whatsappFormatted = HUNTER_CLUB_COMPANY_INFO.whatsapp;
  const googleReviewUrl = LINKS.googleReviews;

  const handleOpenCookiePreferences = (e: React.MouseEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('openCookiePreferences'));
  };

  const handleOpenWhatsAppWidget = (e: React.MouseEvent) => {
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('openWhatsAppWidget'));
  };

  const schemaOrg = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "name": "Hunter Club",
    "legalName": HUNTER_CLUB_COMPANY_INFO.razaoSocial,
    "image": BRAND_LOGOS.squareColor,
    "telephone": "+5511921858990",
    "email": HUNTER_CLUB_COMPANY_INFO.email,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Avenida São João, 1570 — Loja 05",
      "addressLocality": "São Paulo",
      "addressRegion": "SP",
      "postalCode": "01211-000",
      "addressCountry": "BR"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Thursday", "Friday", "Saturday", "Sunday"],
        "opens": "17:00",
        "closes": "22:00"
      }
    ],
    "sameAs": [
      LINKS.instagram,
      LINKS.x,
      LINKS.shotgun
    ]
  };

  return (
    <footer className="rg-footer relative text-gray-300 font-barlow border-t border-white/10 pb-20 md:pb-0 overflow-hidden" data-wpp={centralNumber}>
      <script type="application/ld+json">
        {JSON.stringify(schemaOrg)}
      </script>

      {/* Linha de brilho neon superior */}
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-[#4934A6] via-[#A855F7] to-[#F50080] opacity-95 shadow-[0_0_18px_rgba(245, 0, 128,0.65)]" />

      {/* Container Principal dos Módulos */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-8 items-stretch">
          
          {/* ================= MÓDULO 1: MARCA, DESCRIÇÃO, CNPJ E PRIVACIDADE (COL 1-4) ================= */}
          <div className="lg:col-span-4 flex flex-col justify-between h-full">
            <div className="space-y-4">
              <Link to="/" aria-label="Página Inicial Hunter Club" className="inline-flex items-center gap-3">
                <img
                  src={resolveHorizontalWhiteLogo(config?.logoFooter || config?.logo)}
                  alt="Hunter Club"
                  className="h-10 md:h-12 w-auto object-contain"
                />
              </Link>

              <p className="font-oswald text-[11px] uppercase tracking-[0.22em] text-[#C084FC]">
                DOIS AMBIENTES. INFINITAS CONEXÕES.
              </p>

              <p className="text-gray-400 text-xs md:text-sm leading-relaxed pr-2">
                {descText}
              </p>
            </div>

            {/* Box Privacidade & LGPD */}
            <div className="mt-auto pt-4">
              <div className="p-3.5 rounded-lg bg-white/[0.02] border border-white/10 w-full">
                <div className="flex items-center gap-2 text-[#F50080] text-xs font-semibold mb-1">
                  <Shield size={16} weight="regular" className="shrink-0 text-[#F50080]" />
                  <span>Privacidade &amp; LGPD • Exclusivo +18</span>
                </div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Seus dados cadastrais e de acesso são tratados exclusivamente sob sigilo comercial e discrição.
                </p>
              </div>
            </div>
          </div>

          {/* ================= MÓDULO CENTRAL: NAVEGAÇÃO + SERVIÇOS + REDES SOCIAIS (COL 5-9) ================= */}
          <div className="lg:col-span-5 flex flex-col justify-between h-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              
              {/* Sub-coluna NAVEGAÇÃO */}
              <div className="flex flex-col">
                <h4 className="font-oswald text-xs md:text-sm uppercase font-bold text-white tracking-widest mb-4">
                  NAVEGAÇÃO
                </h4>
                <ul className="space-y-2 text-xs md:text-sm">
                  <li>
                    <Link to="/sobre" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Sobre o Clube</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/agenda" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Agenda</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/galeria" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Galeria</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/regras" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Regras</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/promocoes" className="flex items-center text-[#F50080] font-bold hover:brightness-125 transition-colors group">
                      <span className="text-[#F50080] mr-1.5 font-mono">&gt;</span>
                      <span>Promoções</span>
                    </Link>
                  </li>
                </ul>
              </div>

              {/* Sub-coluna SERVIÇOS */}
              <div className="flex flex-col">
                <h4 className="font-oswald text-xs md:text-sm uppercase font-bold text-white tracking-widest mb-4">
                  SERVIÇOS
                </h4>
                <ul className="space-y-2 text-xs md:text-sm">
                  <li>
                    <Link to="/cardapio" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Cardápio</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/locacao" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Traga seu Evento</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/interativos" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Interativos</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/loja" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Loja</span>
                    </Link>
                  </li>
                  <li>
                    <Link to="/membros" className="flex items-center text-gray-400 hover:text-[#F50080] transition-colors group">
                      <span className="text-gray-500 mr-1.5 group-hover:text-[#F50080] transition-colors font-mono">&gt;</span>
                      <span>Área de Membros</span>
                    </Link>
                  </li>
                </ul>
              </div>

            </div>

            {/* Badges de Redes Sociais: Instagram, Twitter/X, Shotgun e Grupo WhatsApp */}
            <div className="flex flex-wrap gap-2 pt-4 mt-auto border-t border-white/10">
              <a 
                href={LINKS.instagram} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="neon-btn-outline flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-white font-medium"
                aria-label="Instagram do Hunter Club (@hunterclubsp)"
              >
                <InstagramLogo size={15} weight="regular" className="text-[#F50080] shrink-0" />
                <span>@hunterclubsp</span>
              </a>
              <a 
                href={LINKS.x} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="neon-btn-outline flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-white font-medium"
                aria-label="Twitter / X do Hunter Club (@HunterbarSP)"
              >
                <XLogo size={15} weight="regular" className="text-[#F50080] shrink-0" />
                <span>@HunterbarSP</span>
              </a>
              <a 
                href={LINKS.shotgun} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="neon-btn-outline flex items-center gap-1.5 px-3.5 py-1.5 text-xs text-white font-medium"
                aria-label="Shotgun Hunter Club"
              >
                <Ticket size={15} weight="regular" className="text-[#F50080] shrink-0" />
                <span>Shotgun</span>
              </a>
            </div>
          </div>

          {/* ================= MÓDULO 3: CANAIS DE ATENDIMENTO (COL 10-12) ================= */}
          <div className="lg:col-span-3 flex flex-col justify-between h-full space-y-3.5">
            <h4 className="font-oswald text-xs md:text-sm uppercase font-bold text-white tracking-widest mb-1">
              CANAIS DE ATENDIMENTO
            </h4>

            {/* 1. Número de WhatsApp */}
            <button
              type="button"
              onClick={handleOpenWhatsAppWidget}
              className="flex items-start gap-3 text-left group cursor-pointer focus:outline-none"
              title="Abrir atendimento no WhatsApp"
              aria-label="Abrir formulário de atendimento no WhatsApp"
            >
              <div className="w-8 h-8 rounded-full bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5 group-hover:border-[#A855F7]/70 transition-colors">
                <WhatsappLogo size={18} weight="regular" className="text-[#F50080] group-hover:scale-110 transition-transform" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight group-hover:text-gray-400 transition-colors">
                  WHATSAPP
                </span>
                <span className="text-white text-xs md:text-sm font-semibold group-hover:text-[#F50080] transition-colors">
                  {whatsappFormatted}
                </span>
              </div>
            </button>

            {/* 2. E-mail */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <EnvelopeSimple size={18} weight="regular" className="text-[#F50080]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight">
                  E-MAIL
                </span>
                <a 
                  href={`mailto:${email}`} 
                  className="text-white text-xs md:text-sm font-semibold hover:text-[#F50080] transition-colors lowercase"
                >
                  {email}
                </a>
              </div>
            </div>

            {/* 3. Endereço */}
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <MapPin size={18} weight="regular" className="text-[#F50080]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight">
                  ENDEREÇO
                </span>
                <span className="text-gray-300 text-xs leading-relaxed">
                  Avenida São João, 1570 — Loja 05
                  <br />
                  Santa Cecília, São Paulo – SP • CEP 01211-000
                  <br />
                  <span className="text-gray-400 text-[11px]">Próximo ao metrô Santa Cecília</span>
                </span>
              </div>
            </div>

            {/* 4. Avaliação */}
            <div className="flex items-start gap-3 pt-0.5">
              <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                <Star size={18} weight="regular" className="text-[#F50080]" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider leading-tight">
                  AVALIAÇÃO
                </span>
                <a 
                  href={googleReviewUrl} 
                  target="_blank" 
                  rel="noreferrer" 
                  className="text-white text-xs md:text-sm font-semibold hover:text-[#F50080] transition-colors"
                >
                  Deixe sua avaliação
                </a>
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* ================= BARRA DE COPYRIGHT E TERMOS (INTERMEDIÁRIA) ================= */}
      <div className="border-t border-white/10 py-4 px-4 bg-[#0D0D0D]/80">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-gray-400 font-barlow text-center md:text-left">
          <div>
            <span>© {new Date().getFullYear()} Hunter Club — {HUNTER_CLUB_COMPANY_INFO.razaoSocial} | CNPJ: {HUNTER_CLUB_COMPANY_INFO.cnpj}. Todos os direitos reservados. Atendimento exclusivo para maiores de 18 anos.</span>
          </div>
          <div className="flex items-center gap-3 text-gray-400 text-xs flex-wrap justify-center">
            <button 
              type="button"
              onClick={handleOpenCookiePreferences}
              className="hover:text-white transition-colors cursor-pointer underline underline-offset-2"
            >
              Preferências de cookies
            </button>
            <span className="text-gray-600">•</span>
            <Link to="/privacidade" className="hover:text-white transition-colors">
              Privacidade &amp; LGPD
            </Link>
            <span className="text-gray-600">•</span>
            <Link to="/politicas" className="hover:text-white transition-colors">
              Políticas do Clube
            </Link>
          </div>
        </div>
      </div>

      {/* ================= BARRA FINAL: PROTEÇÃO ANTICÓPIA E DESENVOLVEDOR ================= */}
      <div className="border-t border-white/5 py-3 px-4 bg-[#020309]/85">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-2 lg:gap-4 text-gray-400 text-[10px] sm:text-[11px] font-barlow tracking-normal">
          <div className="flex items-center gap-1.5 min-w-0 whitespace-nowrap">
            <ShieldCheck size={14} weight="bold" className="text-emerald-400 shrink-0" />
            <span className="whitespace-nowrap">Site protegido contra cópia e uso indevido (Lei Federal nº 9.610/98).</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0 whitespace-nowrap">
            <Spiral size={14} weight="bold" className="text-sky-400 shrink-0" />
            <span className="whitespace-nowrap">
              Desenvolvido por{' '}
              <a 
                href="https://www.orabolasdigital.com" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-gray-300 hover:text-[#F50080] underline underline-offset-2 transition-colors inline font-medium"
              >
                Orabolas Digital
              </a>{' '}
              • Propriedade intelectual protegida.
            </span>
          </div>
        </div>
      </div>

    </footer>
  );
}
