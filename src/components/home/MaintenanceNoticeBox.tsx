import React from 'react';
import { Link } from 'react-router-dom';

export interface MaintenanceNoticeBoxProps {
  theme?: 'amber' | 'red' | 'hunter';
  badgeDate?: string;
  badgeStatus?: string;
  title?: string;
  subtitle?: string;
  highlightWord?: string;
  showStarOutline?: boolean;
  message?: string;
  bgImage?: string;
  returnBadge?: string;
  showAgendaButton?: boolean;
  agendaButtonText?: string;
  showWhatsappButton?: boolean;
  whatsappButtonText?: string;
  whatsappNumber?: string;
  whatsappUrl?: string;
  agendaUrl?: string;
  footerLine1?: string;
  footerLine2?: string;
}

export function MaintenanceNoticeBox({
  theme = 'amber',
  badgeDate = 'COMUNICADO • AVISO',
  badgeStatus = 'COMUNICADO OFICIAL',
  title = 'CLUBE EM',
  subtitle,
  highlightWord,
  showStarOutline = false,
  message = 'Confira nossas atualizações e acompanhe a programação pelos canais oficiais do Hunter Club.',
  bgImage,
  showAgendaButton = true,
  agendaButtonText = 'VER PRÓXIMA AGENDA →',
  showWhatsappButton = true,
  whatsappButtonText = 'CANAL / WHATSAPP OFICIAL',
  whatsappNumber = '+5511921858990',
  whatsappUrl,
  agendaUrl = '/agenda',
  footerLine1 = 'HUNTER CLUB — SANTA CECÍLIA, SÃO PAULO',
  footerLine2 = 'ACOMPANHE A RETOMADA NOS CANAIS OFICIAIS DE WHATSAPP',
}: MaintenanceNoticeBoxProps) {
  const cleanWhatsappNumber = (whatsappNumber || '+5511921858990').replace(/\D/g, '');
  const resolvedWhatsappHref =
    whatsappUrl && /^https?:\/\//i.test(whatsappUrl.trim())
      ? whatsappUrl.trim()
      : `https://wa.me/${cleanWhatsappNumber}`;

  const isRed = theme === 'red';
  const isHunter = theme === 'hunter';

  const isExternalAgenda = Boolean(agendaUrl && /^https?:\/\//i.test(agendaUrl.trim()));

  const topLineClass = isRed
    ? 'bg-gradient-to-r from-red-700 via-red-500 to-red-700 shadow-[0_0_15px_rgba(239,68,68,0.5)]'
    : isHunter
      ? 'bg-gradient-to-r from-[#4934A6] via-[#A855F7] to-[#F50080] shadow-[0_0_15px_rgba(245,0,128,0.45)]'
      : 'bg-gradient-to-r from-amber-600 via-amber-400 to-amber-600 shadow-[0_0_15px_rgba(245,158,11,0.5)]';

  const iconCircleClass = isRed
    ? 'bg-red-600/15 border-2 border-red-500 text-red-500 shadow-[0_0_20px_rgba(220,38,38,0.35)]'
    : isHunter
      ? 'bg-[#F50080]/15 border-2 border-[#F50080] text-[#F50080] shadow-[0_0_20px_rgba(245,0,128,0.35)]'
      : 'bg-amber-500/10 border-2 border-amber-500 text-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.35)]';

  const badge1Class = isRed
    ? 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.35)]'
    : isHunter
      ? 'bg-[#F50080] text-white shadow-[0_0_15px_rgba(245,0,128,0.35)]'
      : 'bg-amber-500 text-black';

  const badge2Class = isRed
    ? 'text-red-400 border-red-500/40 bg-red-500/10'
    : isHunter
      ? 'text-[#C084FC] border-[#A855F7]/40 bg-[#A855F7]/10'
      : 'text-amber-400 border-amber-500/40 bg-amber-500/10';

  const accentTextClass = isRed
    ? 'text-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.5)]'
    : isHunter
      ? 'text-[#F50080] drop-shadow-[0_0_20px_rgba(245,0,128,0.45)]'
      : 'text-amber-400';

  const primaryBtnClass = isRed
    ? 'bg-red-600 hover:bg-red-500 text-white shadow-[0_0_25px_rgba(220,38,38,0.4)]'
    : isHunter
      ? 'bg-[#F50080] hover:bg-[#d60070] text-white shadow-[0_0_25px_rgba(245,0,128,0.35)]'
      : 'bg-amber-500 hover:bg-amber-400 text-black shadow-[0_0_25px_rgba(245,158,11,0.35)]';

  const secondaryBtnHoverClass = isRed
    ? 'hover:border-red-500'
    : isHunter
      ? 'hover:border-[#F50080]'
      : 'hover:border-amber-400';

  return (
    <div className="w-full max-w-3xl flex flex-col items-center justify-center my-auto relative z-10 py-4 sm:py-6">
      {/* Imagem de Fundo do Box Opcional com Filtro */}
      {bgImage && (
        <div className="absolute -inset-10 sm:-inset-16 md:-inset-24 z-0 overflow-hidden pointer-events-none rounded-none">
          <img
            src={bgImage}
            alt=""
            className="w-full h-full object-cover opacity-25 filter contrast-125 brightness-90"
          />
          <div
            className={`absolute inset-0 ${
              isRed
                ? 'bg-gradient-to-b from-red-950/85 via-black/85 to-[#080808]/95'
                : isHunter
                  ? 'bg-gradient-to-b from-[#2a0a24]/85 via-black/85 to-[#080808]/95'
                  : 'bg-gradient-to-b from-amber-950/85 via-black/85 to-[#080808]/95'
            }`}
          />
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[0.5px]" />
        </div>
      )}

      {/* Linha decorativa no topo */}
      <div
        className={`absolute -top-8 sm:-top-12 md:-top-16 left-1/2 -translate-x-1/2 w-[55%] h-1.5 z-10 rounded-b ${topLineClass}`}
        style={{ animation: 'none' }}
      />

      {/* Ícone de Atenção/Alerta */}
      <div
        className={`w-16 h-16 md:w-20 md:h-20 rounded-full flex items-center justify-center text-3xl md:text-4xl mb-6 relative z-10 ${iconCircleClass}`}
        style={{ animation: 'none' }}
      >
        <i className="ph ph-warning" style={{ animation: 'none' }}></i>
      </div>

      {/* Tags / Badges */}
      {(badgeDate || badgeStatus) && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-4 relative z-10">
          {badgeDate && (
            <span className={`font-oswald text-xs md:text-sm uppercase font-bold px-3.5 py-1 tracking-wider rounded-[3px] ${badge1Class}`}>
              {badgeDate}
            </span>
          )}
          {badgeStatus && (
            <span className={`font-oswald text-xs md:text-sm uppercase tracking-widest font-semibold border px-3 py-1 rounded-[3px] ${badge2Class}`}>
              {badgeStatus}
            </span>
          )}
        </div>
      )}

      {/* Título Principal + Palavra em Destaque + Subtítulo */}
      <div className="flex flex-col items-center justify-center gap-2 mb-2 text-center relative z-10">
        {(title || highlightWord) && (
          <h2 className="font-alfa text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-white uppercase leading-[0.95] tracking-tight drop-shadow-md">
            {title}{' '}
            {highlightWord && (
              <span className={accentTextClass}>{highlightWord}</span>
            )}
          </h2>
        )}

        {subtitle && (
          <h3 className={`font-alfa text-2xl sm:text-3xl md:text-4xl lg:text-5xl uppercase leading-[0.98] tracking-tight drop-shadow-md ${accentTextClass}`}>
            {subtitle}
          </h3>
        )}
      </div>

      {/* Estrela opcional */}
      {showStarOutline && (
        <div className="flex items-center justify-center my-3 sm:my-4 relative z-10">
          <svg
            className="w-12 h-12 md:w-16 md:h-16 text-red-500 drop-shadow-[0_0_25px_rgba(239,68,68,0.85)] animate-pulse"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        </div>
      )}

      {/* Mensagem Secundária */}
      {message && (
        <p className="font-barlow text-gray-200 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl mb-8 mt-3 text-center relative z-10 whitespace-pre-line">
          {message}
        </p>
      )}

      {/* Botões de Ação */}
      {(showAgendaButton || showWhatsappButton) && (
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto relative z-10">
          {showAgendaButton && agendaButtonText && (
            isExternalAgenda ? (
              <a
                href={agendaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full sm:w-auto font-oswald font-bold text-base md:text-lg uppercase tracking-widest px-8 py-4 rounded-[4px] transition-all flex items-center justify-center gap-2 cursor-pointer ${primaryBtnClass}`}
              >
                {agendaButtonText}
              </a>
            ) : (
              <Link
                to={agendaUrl || '/agenda'}
                className={`w-full sm:w-auto font-oswald font-bold text-base md:text-lg uppercase tracking-widest px-8 py-4 rounded-[4px] transition-all flex items-center justify-center gap-2 cursor-pointer ${primaryBtnClass}`}
              >
                {agendaButtonText}
              </Link>
            )
          )}
          {showWhatsappButton && whatsappButtonText && (
            <a
              href={resolvedWhatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`w-full sm:w-auto font-oswald text-sm md:text-base uppercase tracking-widest px-6 py-4 rounded-[4px] border border-white/20 text-gray-200 hover:text-white transition-all bg-white/5 hover:bg-white/10 flex items-center justify-center gap-2 cursor-pointer ${secondaryBtnHoverClass}`}
            >
              <i className="ph ph-whatsapp-logo text-lg text-green-400"></i> {whatsappButtonText}
            </a>
          )}
        </div>
      )}

      {/* Rodapé do Banner */}
      {(footerLine1 || footerLine2) && (
        <div className="mt-8 pt-6 border-t border-white/10 w-full flex flex-col sm:flex-row items-center justify-center gap-3 font-oswald text-[10px] md:text-xs text-gray-400 uppercase tracking-widest relative z-10">
          {footerLine1 && <span>{footerLine1}</span>}
          {footerLine1 && footerLine2 && <span className="hidden sm:inline">•</span>}
          {footerLine2 && <span>{footerLine2}</span>}
        </div>
      )}
    </div>
  );
}
