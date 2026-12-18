import React, { useState, useEffect, useRef } from 'react';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { CaretLeft, CaretRight, CalendarBlank } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { collection, query, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { SEO } from '../components/seo/SEO';
import { useTranslation } from '../contexts/LanguageContext';
import { sanitizeImageUrl } from '../utils/imageUtils';
import {
  resolveEventsWithOfficialFallback,
  OFFICIAL_EVENT_GRADIENT,
  OFFICIAL_EVENT_TINT_GRADIENT,
  resolveOfficialEventImage,
  isLegacyOrNonClubEventImage,
  isOfficialClosedHolidayDate,
} from '../data/officialSchedule';
import { BRAND_LOGOS } from '../data/assets';
import { isPartnerEventRecord, resolveEventLotStatus } from '../utils/eventLots';

const MONTH_NAMES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function Agenda() {
  const navigate = useNavigate();
  const dragRef = useRef(false);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [chunks, setChunks] = useState<any[][]>([]);
  const [currentChunk, setCurrentChunk] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [rawFirebaseEvents, setRawFirebaseEvents] = useState<any[]>([]);
  const { translateList, t } = useTranslation();
  const firebaseEvents = translateList(rawFirebaseEvents, ['title', 'description', 'highlight', 'infoFrequencia', 'dressCode']);
  const [loading, setLoading] = useState(true);
  const [errorObj, setErrorObj] = useState<string | null>(null);
  const [config, setConfig] = useState<any>({});

  useEffect(() => {
    async function fetchEvents() {
      try {
        const docRef = doc(db, 'settings', 'event_details');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setConfig(docSnap.data());
        }

        const q = query(collection(db, 'events'));
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        }));

        setRawFirebaseEvents(resolveEventsWithOfficialFallback(fetched));
        setErrorObj(null);
      } catch (e: any) {
        console.error("Eventos não carregados do Firestore:", e);
        setErrorObj(null);
        setRawFirebaseEvents(resolveEventsWithOfficialFallback([]));
      } finally {
        setLoading(false);
      }
    }
    fetchEvents();
  }, []);

  useEffect(() => {
    const now = new Date();
    setCurrentDate(new Date(now.getFullYear(), now.getMonth(), 1));

    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const currentMonth = currentDate.getMonth();
  const currentYear = currentDate.getFullYear();

  const enrichEventForDate = (match: any, date: Date) => {
    const enriched = { ...match };
    const year = date.getFullYear();
    const month = date.getMonth();
    const day = date.getDate();

    const pad = (n: number) => n.toString().padStart(2, '0');
    const mStr = pad(month + 1);
    const dStrPad = pad(day);
    const dateStrPadded = `${year}-${mStr}-${dStrPad}`;
    const dateStrNoPad = `${year}-${month + 1}-${day}`;
    const mdPadded = `${mStr}-${dStrPad}`;
    const mdNoPad = `${month + 1}-${day}`;

    let dateSpecificImg = undefined;
    if (enriched.dateImages && typeof enriched.dateImages === 'object') {
      dateSpecificImg =
        enriched.dateImages[dateStrPadded] ||
        enriched.dateImages[dateStrNoPad] ||
        enriched.dateImages[mdPadded] ||
        enriched.dateImages[mdNoPad];
    }

    if (dateSpecificImg && typeof dateSpecificImg === 'string' && dateSpecificImg.trim() && !isLegacyOrNonClubEventImage(dateSpecificImg)) {
      enriched.imageUrl = sanitizeImageUrl(dateSpecificImg.trim());
      enriched.img = enriched.imageUrl;
      enriched.image = enriched.imageUrl;
    } else {
      const baseImg = resolveOfficialEventImage(
        enriched.imageUrl || enriched.socialShareImage || enriched.img || enriched.image,
        enriched.dayOfWeek ?? date.getDay()
      );
      enriched.imageUrl = sanitizeImageUrl(baseImg);
      enriched.img = enriched.imageUrl;
      enriched.image = enriched.imageUrl;
    }

    return enriched;
  };

  /**
   * Retorna TODOS os eventos de uma data (ex.: HOTBAR fixo 17h–22h + Festa Parceira 22h–05h),
   * ordenados cronologicamente para exibição simultânea no calendário.
   */
  const getEventsForDate = (date: Date): any[] => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dStr = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    if (isOfficialClosedHolidayDate(dStr)) return [];
    const dayOfWeek = date.getDay().toString();
    const weekOfMonth = Math.ceil(date.getDate() / 7).toString();

    const matches = firebaseEvents.filter((e) => {
      if (e.frequencyType === 'especial' && e.specificDate === dStr) return true;
      if (Array.isArray(e.selectedDates) && e.selectedDates.length > 0) {
        return e.selectedDates.includes(dStr);
      }
      if (e.date === dStr) return true;
      if (e.frequencyType === 'mensal') {
        const weekArr = Array.isArray(e.weekOfMonth) ? e.weekOfMonth.map(String) : [String(e.weekOfMonth)];
        return String(e.dayOfWeek) === String(dayOfWeek) && weekArr.includes(String(weekOfMonth));
      }
      if (e.frequencyType === 'semanal') {
        return String(e.dayOfWeek) === String(dayOfWeek);
      }
      return false;
    });

    // Deduplica por id e ordena: HOTBAR (fixo 17h–22h) primeiro, Festas Parceiras (22h–05h) depois
    const seen = new Set<string>();
    const unique = matches.filter((e) => {
      const key = String(e.id || e.title);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    unique.sort((a, b) => {
      const aPartner = isPartnerEventRecord(a) ? 1 : 0;
      const bPartner = isPartnerEventRecord(b) ? 1 : 0;
      if (aPartner !== bPartner) return aPartner - bPartner;
      return String(a.startTime || '17:00').localeCompare(String(b.startTime || '17:00'));
    });

    return unique.map((m) => enrichEventForDate(m, date));
  };

  useEffect(() => {
    if (isMobile) {
      if (loading) return;
      const evs: any[] = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      for (let m = currentMonth; m <= currentMonth + 2; m++) {
        const actualM = m % 12;
        const actualY = currentYear + Math.floor(m / 12);
        const daysInM = new Date(actualY, actualM + 1, 0).getDate();
        for (let d = 1; d <= daysInM; d++) {
          const dt = new Date(actualY, actualM, d, 12, 0, 0);
          if (dt >= today) {
            const dayEvents = getEventsForDate(dt);
            dayEvents.forEach((ev) => evs.push({ ...ev, _date: dt }));
          }
        }
      }

      const ch = [];
      for (let i = 0; i < evs.length; i += 6) {
        ch.push(evs.slice(i, i + 6));
      }

      setChunks(ch);
      setCurrentChunk(0);
    }
  }, [isMobile, currentMonth, currentYear, firebaseEvents, loading]);

  const changeMonth = (dir: number) => {
    if (isMobile) {
      const next = currentChunk + dir;
      if (next >= 0 && next < chunks.length) {
        setCurrentChunk(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } else {
      const newD = new Date(currentDate);
      newD.setMonth(newD.getMonth() + dir);
      setCurrentDate(newD);
    }
  };

  const navigateToEvent = (ev: any, dateObj: Date) => {
    if (dragRef.current) return;
    const pad = (n: number) => n.toString().padStart(2, '0');
    const weekDays = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
    const dow = weekDays[dateObj.getDay()];
    const yearStr = dateObj.getFullYear().toString();
    const monthStr = pad(dateObj.getMonth() + 1);
    const dayStr = pad(dateObj.getDate());
    const cleanTitle = String(ev.title || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '');
    const slug = `${cleanTitle}${dow}${yearStr}${monthStr}${dayStr}`;
    navigate(`/agenda/evento/${slug}`);
  };

  const renderSingleEventCard = (ev: any, dt: Date, isPast: boolean, isToday: boolean, compact: boolean = false) => {
    const pad = (n: number) => n.toString().padStart(2, '0');
    const dStr = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
    const isPartner = isPartnerEventRecord(ev);
    const lotSummary = isPartner ? resolveEventLotStatus(ev, dStr) : null;
    const timeBadge = ev.startTime && ev.endTime ? `${ev.startTime.replace(':00', 'h')}–${ev.endTime.replace(':00', 'h')}` : (isPartner ? '22h–05h' : '17h–22h');

    return (
      <div
        key={`${ev.id}-${dStr}`}
        onClick={() => !isPast && navigateToEvent(ev, dt)}
        className={`relative w-full ${compact ? 'flex-1 min-h-[96px]' : 'h-full'} flex flex-col justify-between overflow-hidden rounded-[10px] bg-[#050505] border transition-all group/ev ${
          isPartner ? 'border-[#FF0080]/55 hover:border-[#FF0080]' : 'border-white/15 hover:border-white/40'
        } ${!isPast ? 'cursor-pointer' : ''}`}
      >
        <div className="absolute inset-0 z-0 overflow-hidden">
          <img
            src={sanitizeImageUrl(ev.imageUrl)}
            alt={ev.title}
            onError={(e) => {
              const fallback = ev.socialShareImage || BRAND_LOGOS.squareColor;
              if (e.currentTarget.src !== fallback) {
                e.currentTarget.src = fallback;
              }
            }}
            className="w-full h-full object-cover brightness-[0.72] contrast-[1.06] group-hover/ev:brightness-95 group-hover/ev:scale-105 transition-all duration-500"
          />
          <div
            className="absolute inset-0 opacity-25 mix-blend-color"
            style={{ background: isPartner ? 'linear-gradient(135deg, #FF0080, #4934A6)' : OFFICIAL_EVENT_TINT_GRADIENT }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, rgba(2, 4, 10, 0.35) 0%, rgba(2, 4, 10, 0.55) 50%, rgba(2, 4, 10, 0.94) 100%)' }}
          />
        </div>

        {isPast && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60">
            <span className="text-white/45 px-2 py-0.5 text-[9px] font-barlow uppercase tracking-wider">Encerrado</span>
          </div>
        )}

        <div className="relative z-10 p-2 flex items-start justify-between gap-1">
          <span
            className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[8px] md:text-[9px] font-oswald font-bold uppercase tracking-wider"
            style={{
              backgroundColor: isPartner ? 'rgba(255, 0, 128, 0.25)' : 'rgba(0, 0, 0, 0.72)',
              border: `1px solid ${isPartner ? '#FF0080' : (ev.color || '#F50080')}`,
              color: '#ffffff',
            }}
          >
            {isPartner ? `⚡ PARCERIA • ${timeBadge}` : `SUBSOLO • ${timeBadge}`}
          </span>

          {!compact && (
            isToday ? (
              <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0" style={{ background: OFFICIAL_EVENT_GRADIENT }}>
                <span className="text-[16px] font-bold leading-none text-white">{dt.getDate()}</span>
              </div>
            ) : (
              <span className="text-[22px] font-bold text-white/90 leading-none">{dt.getDate()}</span>
            )
          )}
        </div>

        <div className="relative z-10 p-2 pt-0 flex flex-col items-start text-left mt-auto">
          <h4 className={`font-alfa ${compact ? 'text-[11px] lg:text-[12px]' : 'text-[13px] lg:text-[14px]'} font-black uppercase tracking-tight leading-tight flex items-center gap-1.5 w-full`}>
            <span
              className="inline-block w-2 h-2 rounded-full shrink-0"
              style={{
                backgroundColor: ev.color || '#F50080',
                boxShadow: `0 0 8px ${ev.color || '#F50080'}`,
              }}
              aria-hidden="true"
            />
            <span className="truncate text-white">{ev.title}</span>
          </h4>
          {isPartner && lotSummary?.activeLot ? (
            <span className="font-oswald text-[9px] uppercase tracking-wider text-[#C084FC] mt-0.5">
              {lotSummary.activeLot.name} • R$ {lotSummary.activeLot.price}
            </span>
          ) : !isPartner ? (
            <span className="font-oswald text-[9px] uppercase tracking-wider text-gray-300 mt-0.5">
              R$ {ev.priceAdvance || 25} site • R$ {ev.priceDoor || 35} balcão
            </span>
          ) : null}
        </div>
      </div>
    );
  };

  const renderCell = (dateObj: Date | null, key: string) => {
    if (!dateObj) {
      return <div key={key} className="p-2 md:p-3 md:min-h-[210px] lg:min-h-[225px] bg-[#050505]/40 border border-white/5 rounded-[12px]"></div>;
    }

    const y = dateObj.getFullYear();
    const m = dateObj.getMonth();
    const day = dateObj.getDate();
    const dt = new Date(y, m, day, 12, 0, 0);
    const dayEvents = getEventsForDate(dt);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const dtMidnight = new Date(y, m, day, 0, 0, 0);
    const isPast = dtMidnight < today;
    const isToday = dtMidnight.getTime() === today.getTime();

    const hasEvents = dayEvents.length > 0;
    let wrapperClass = hasEvents
      ? 'calendar-cell p-1.5 flex flex-col gap-1.5 group relative overflow-hidden transition-all agenda-day-card rounded-[12px] bg-[#09060c] border border-white/15'
      : 'calendar-cell p-0 flex flex-col justify-between group relative overflow-hidden bg-[#050505]/60 border border-white/10 rounded-[12px] transition-all no-neon';

    if (!isMobile) {
      wrapperClass += ' md:min-h-[210px] lg:min-h-[225px]';
    }
    if (isPast && hasEvents) {
      wrapperClass += ' agenda-day-past';
    }
    if (isToday) {
      wrapperClass += ' ring-2 ring-[#F50080] scale-[1.01] z-10';
    }

    if (!hasEvents) {
      return (
        <div key={key} className={wrapperClass}>
          <div className="flex flex-col items-center justify-center w-full h-full p-2 text-[#444] opacity-55 relative pointer-events-none">
            <div className="absolute top-2 left-2.5 font-oswald text-xs text-gray-500">{day}</div>
            <CalendarBlank size={22} weight="light" className="mb-1 text-gray-600" />
            <span className="hidden md:block font-oswald text-[9px] uppercase tracking-widest text-gray-600">Fechado</span>
          </div>
        </div>
      );
    }

    if (dayEvents.length === 1) {
      return (
        <div key={key} className={wrapperClass}>
          {renderSingleEventCard(dayEvents[0], dt, isPast, isToday, false)}
        </div>
      );
    }

    // 2 ou mais eventos no mesmo dia (HOTBAR 17h–22h + Festa Parceira 22h–05h)
    return (
      <div key={key} className={wrapperClass}>
        <div className="flex items-center justify-between px-1 pt-0.5">
          <span className="font-oswald text-[9px] uppercase tracking-widest text-[#C084FC]">
            2 EVENTOS NO DIA
          </span>
          <span className={`font-oswald text-sm font-bold ${isToday ? 'text-[#F50080]' : 'text-white'}`}>
            {day}
          </span>
        </div>
        <div className="flex flex-col gap-1.5 flex-1">
          {dayEvents.map((ev) => renderSingleEventCard(ev, dt, isPast, isToday, true))}
        </div>
      </div>
    );
  };

  const handleDragEnd = (_event: any, info: any) => {
    if (info.offset.x < -50) changeMonth(1);
    if (info.offset.x > 50) changeMonth(-1);
  };

  const renderMobileChunks = () => {
    if (loading) return <div className="text-center py-20 text-[#F50080] font-oswald animate-pulse">CARREGANDO...</div>;
    const ch = chunks[currentChunk];
    if (!ch || ch.length === 0) return <div className="text-center py-20 text-rg-muted">Nenhum evento neste período.</div>;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return (
      <motion.div
        drag="x"
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.2}
        onDragStart={() => (dragRef.current = true)}
        onDragEnd={(e, info) => {
          setTimeout(() => {
            dragRef.current = false;
          }, 50);
          handleDragEnd(e, info);
        }}
        className="flex flex-col gap-4 touch-pan-y"
      >
        <div className="text-center text-xs text-gray-500 mb-2 mt-2 font-oswald uppercase flex items-center justify-center gap-2">
          <CaretLeft size={12} /> Deslize para navegar pelos eventos <CaretRight size={12} />
        </div>
        {ch.map((ev: any, i: number) => {
          const dt: Date = ev._date;
          const dtMid = new Date(dt.getFullYear(), dt.getMonth(), dt.getDate(), 0, 0, 0);
          const isPast = dtMid < today;
          const isToday = dtMid.getTime() === today.getTime();
          return (
            <div key={`mc-${currentChunk}-${i}`} className="h-[220px]">
              {renderSingleEventCard(ev, dt, isPast, isToday, false)}
            </div>
          );
        })}
      </motion.div>
    );
  };

  const renderGrid = () => {
    if (loading) {
      return <div className="text-center py-20 text-[#F50080] font-oswald w-full flex items-center justify-center animate-pulse">CARREGANDO AGENDA...</div>;
    }
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDay = new Date(currentYear, currentMonth, 1).getDay();

    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      cells.push(renderCell(null, `empty-${currentMonth}-${i}`));
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push(renderCell(new Date(currentYear, currentMonth, d), `day-${currentMonth}-${d}`));
    }

    const desktopWeekdays = [
      { label: 'DOM', isOpen: true },
      { label: 'SEG', isOpen: false },
      { label: 'TER', isOpen: false },
      { label: 'QUA', isOpen: false },
      { label: 'QUI', isOpen: true },
      { label: 'SEX', isOpen: true },
      { label: 'SÁB', isOpen: true },
    ];

    return (
      <div className="grid grid-cols-7 w-full neon-box bg-[#141414] p-2.5 md:p-3.5 gap-2 md:gap-2.5">
        {desktopWeekdays.map((wk) => (
          <div
            key={wk.label}
            className={`text-center font-oswald py-3 text-sm md:text-base font-bold uppercase tracking-widest border-b ${
              wk.isOpen ? 'text-[#F50080] border-[#A855F7]/45' : 'text-gray-500 border-white/10'
            }`}
          >
            {wk.label}
          </div>
        ))}
        {cells}
      </div>
    );
  };

  const mobileDateLabel =
    isMobile && chunks[currentChunk]?.length > 0 ? (chunks[currentChunk][0] as any)._date : currentDate;

  const titleStr = `${t(MONTH_NAMES[mobileDateLabel.getMonth()])} ${mobileDateLabel.getFullYear()}`;

  return (
    <div className="w-full flex-grow flex flex-col items-center">
      <SEO
        title={config.seoTitle || 'Agenda | Hunter Club São Paulo'}
        description={
          config.seoDescription ||
          'Confira a agenda oficial do Hunter Club em Santa Cecília, São Paulo: programação fixa HOTBAR (quinta a domingo, 17h às 22h) e Festas Parceiras (22h às 05h).'
        }
        keywords={config.seoKeywords || 'agenda hunter club, hotbar climax, hotbar naked, hotbar fetiche, hotbar match, festas parceiras sp'}
        image={config.seoImage}
        ogTitle={config.ogTitle}
        noindex={config?.seoNoindex || false}
        ogDescription={config.ogDescription}
      />

      <div className="w-full max-w-7xl md:max-w-[1680px] mx-auto px-4 lg:px-10 py-10 md:py-16 flex flex-col items-center gap-6 min-h-screen">
        <PromoBannerRenderer page="agenda" position="top" />

        {/* Legenda dos dois turnos: HOTBAR (Fixo) + Festas Parceiras (Noturno) */}
        <div className="w-full flex flex-wrap items-center justify-center gap-3 text-xs font-oswald uppercase tracking-wider">
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/15 text-gray-200">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A855F7]" />
            PROGRAMAÇÃO FIXA HOTBAR (SUBSOLO) • QUI A DOM • 17H ÀS 22H • R$ 25 SITE / R$ 35 BALCÃO
          </span>
          <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FF0080]/15 border border-[#FF0080]/50 text-[#C084FC]">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF0080]" />
            ⚡ FESTAS PARCEIRAS (HANGAR) • QUI A DOM • 22H ÀS 05H • INGRESSOS POR LOTES
          </span>
        </div>

        {/* Controls and Title */}
        <div className="flex justify-between items-center w-full relative z-30">
          <button onClick={() => changeMonth(-1)} className="flex items-center justify-center p-3 md:px-4 md:py-2.5 neon-btn-outline cursor-pointer">
            <CaretLeft className="w-6 h-6 md:w-5 md:h-5" />
          </button>

          <div className="flex flex-col items-center flex-grow overflow-hidden">
            <h2 className="bg-gradient-to-r from-[#F50080] via-[#A855F7] to-[#C084FC] bg-clip-text text-transparent uppercase font-alfa tracking-wider m-0 text-center leading-none text-[28px] md:text-4xl whitespace-nowrap">
              {titleStr}
            </h2>
          </div>

          <button onClick={() => changeMonth(1)} className="flex items-center justify-center p-3 md:px-4 md:py-2.5 neon-btn-outline cursor-pointer">
            <CaretRight className="w-6 h-6 md:w-5 md:h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="w-full pointer-events-auto py-2 md:py-4 relative z-10">
          {errorObj && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 font-oswald text-center p-4 mb-8">
              {errorObj}
            </div>
          )}
          {isMobile ? renderMobileChunks() : renderGrid()}
          <PromoBannerRenderer page="agenda" position="bottom" />
        </div>
      </div>
    </div>
  );
}
