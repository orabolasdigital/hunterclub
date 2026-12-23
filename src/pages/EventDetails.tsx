import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Check, Plus, MapPin, Info, TwitterLogo, InstagramLogo, UsersThree } from '@phosphor-icons/react';
import { SEO } from '../components/seo/SEO';
import { useTranslation } from '../contexts/LanguageContext';
import { sanitizeImageUrl } from '../utils/imageUtils';
import { BRAND_LOGOS, IMAGES } from '../data/assets';
import {
  Interativo,
  getInterativoPhotoUrl,
  getInterativoSocialDisplay,
  parseFetichesHashtags,
  makeEventInterativoDocId,
  MAX_INTERATIVOS_PER_EVENT,
} from '../utils/interativos';
import {
  OFFICIAL_EVENTS,
  OFFICIAL_EVENT_GRADIENT,
  OFFICIAL_EVENT_TINT_GRADIENT,
  getInterativosWindowForDay,
  getOfficialEventColor,
  isClubeDosCuecasEvent,
  normalizeEventPricingCopy,
  resolveOfficialEventImage,
  isLegacyOrNonClubEventImage,
} from '../data/officialSchedule';

interface Event {
  id: string;
  title: string;
  description?: string;
  date?: string;
  specificDate?: string;
  frequencyType?: string;
  time?: string;
  startTime?: string;
  endTime?: string;
  theme?: string;
  color?: string;
  emoji?: string;
  highlight?: string;
  audience?: string;
  estimatedAudience?: string | number;
  hashtags?: string;
  tags?: string | string[];
  dateTags?: Record<string, string>;
  dateImages?: Record<string, string>;
  editionTag?: string;
  socialShareImage?: string;
  infoFrequencia?: string;
  publico?: string;
  priceAdvance?: number;
  priceDoor?: number;
  promo?: string;
  dressCode?: string;
  imageUrl?: string;
  isPartnerEvent?: boolean;
  category?: string;
  ambiente?: string;
  produtor?: string;
  partnerInstagram?: string;
  partnerTwitter?: string;
  lotes?: Array<{ number: number; name: string; price: number; limit: number | null; sold?: number }>;
  createdAt: number;
}

import { CheckoutModal } from '../components/CheckoutModal';
import { Button } from '../components/ui/Button';
import { isPartnerEventRecord, resolveEventLotStatus } from '../utils/eventLots';

const HUNTER_DEFAULT_STRUCTURE =
  'Dois pavimentos independentes (Hangar — Andar Superior e Subsolo — Andar Inferior)\nPistas de dança com estrutura de som e iluminação\nBares completos nos ambientes\nÁreas de convivência e socialização\nEspaços cruising e Darkroom\nÁreas reservadas\nChapelaria e Banheiros\nEspaços para festas e produções independentes';

const HUNTER_DEFAULT_NOTICES =
  'O ingresso ou cadastro para o Subsolo não garante acesso às festas parceiras no Hangar (e vice-versa).\nEntrada permitida até 1 hora antes do fechamento.\nOs horários e lotes podem variar conforme feriados e edições especiais.';

const HUNTER_DEFAULT_RESTRICTIONS =
  'Acesso exclusivo para maiores de 18 anos mediante documento oficial com foto (RG/CIN, CNH, Passaporte ou app governamental).\nNas áreas de cruising, darkroom e ambientes reservados, é proibido fotografar, filmar ou gravar.\nConsentimento obrigatório: não são tolerados comportamentos invasivos, assédio ou qualquer forma de discriminação.';
const parseSlug = (slugStr?: string) => {
  if (!slugStr) return null;
  
  // Try matching the new standard format: {titleSlug}{dow}{YYYYMMDD}
  // e.g. allleathersexta20260619
  const mNew = slugStr.match(/^(.*?)(segunda|terca|quarta|quinta|sexta|sabado|domingo)?(\d{8})$/i);
  if (mNew) {
    const titleSlug = mNew[1];
    const dateStr = mNew[3]; // e.g. "20260619"
    const year = dateStr.slice(0, 4);
    const month = dateStr.slice(4, 6);
    const day = dateStr.slice(6, 8);
    return {
      date: `${year}-${month}-${day}`,
      titleSlug: titleSlug
    };
  }

  // Fallback to match the old format: {titleSlug}-{dow}-{DD}-{MM}-{YYYY}
  // e.g. all-leather-sexta-19-06-2026
  const mOld = slugStr.match(/^(.*?)-((?:segunda|terca|quarta|quinta|sexta|sabado|domingo)(?:-feira)?)-(\d{1,2})-(\d{1,2})-(\d{4})$/i);
  if (mOld) {
    const day = mOld[3].padStart(2, '0');
    const month = mOld[4].padStart(2, '0');
    const year = mOld[5];
    return {
      date: `${year}-${month}-${day}`,
      titleSlug: mOld[1]
    };
  }

  return null;
};

export function EventDetails() {
  const { slug, id } = useParams<{ slug?: string; id?: string }>();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);

  const slugInfo = useMemo(() => {
    return parseSlug(slug);
  }, [slug]);

  const passedDate = slugInfo?.date || searchParams.get('date');

  const [rawEvent, setRawEvent] = useState<Event | null>(null);
  const { translateDoc, t } = useTranslation();
  const event = rawEvent ? translateDoc(rawEvent, ['title', 'description', 'highlight', 'infoFrequencia', 'dressCode']) : null;

  const [loading, setLoading] = useState(true);
  const [errorObj, setErrorObj] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [socialProof, setSocialProof] = useState<number>(0);
  const [countdown, setCountdown] = useState<string>('');
  const [hasStarted, setHasStarted] = useState<boolean>(false);
  const [adminFee, setAdminFee] = useState<number>(3);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [eventConfig, setEventConfig] = useState<any>(null);
  const [linkedInterativos, setLinkedInterativos] = useState<Interativo[]>([]);
  const [doubleHeaderEvent, setDoubleHeaderEvent] = useState<any | null>(null);


  useEffect(() => {
    async function fetchEvent() {
      if (!id && !slug) return;
      try {
        let docSnap: any = null;
        let resolvedId = id || (!slugInfo ? slug : (slugInfo ? null : slug)); // If we don't have slugInfo, assume slug IS the ID.

        if (resolvedId) {
          const docRef = doc(db, 'events', resolvedId);
          docSnap = await getDoc(docRef).catch(() => null);
        }
        
        // If not found by ID, try searching by titleSlug if slugInfo exists
        if ((!docSnap || !docSnap.exists()) && slugInfo) {
          try {
            const { collection, getDocs } = await import('firebase/firestore');
            const snap = await getDocs(collection(db, 'events'));
            const targetClean = slugInfo.titleSlug.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, '');
            
            for (const d of snap.docs) {
              const data = d.data();
              const titleClean = (data.title || '').toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, '');
              if (titleClean === targetClean) {
                docSnap = d;
                resolvedId = d.id;
                break;
              }
            }
          } catch (e) {
             console.warn("Failed to fetch events from Firestore for title match:", e);
          }
        }

        const [configRes, eventConfigSnap] = await Promise.all([
          fetch('/api/public/checkout-config').catch(() => null),
          getDoc(doc(db, 'settings', 'event_details')).catch(() => null)
        ]);
        
        if (configRes && configRes.ok) {
           const { adminFeePercentage } = await configRes.json();
           setAdminFee(parseFloat(adminFeePercentage) || 3);
        }

        const isLegacyStructure = (txt?: string) =>
          !txt || /sauna|massag|karaok|bingo|glory/i.test(txt);
        const isLegacyRestrictions = (txt?: string) =>
          !txt || /guarde no armário/i.test(txt);

        if (eventConfigSnap && eventConfigSnap.exists()) {
           const data = eventConfigSnap.data();
           setEventConfig({
             structureList: isLegacyStructure(data.structureList) ? HUNTER_DEFAULT_STRUCTURE : data.structureList,
             noticesList: data.noticesList || HUNTER_DEFAULT_NOTICES,
             restrictionsList: isLegacyRestrictions(data.restrictionsList) ? HUNTER_DEFAULT_RESTRICTIONS : data.restrictionsList,
             ticketBlockTitle: data.ticketBlockTitle || 'Entrada Antecipada',
             ticketBlockText: data.ticketBlockText || 'Tipo de ingresso',
             ticketRulesList: data.ticketRulesList || 'Compra antecipada com desconto\nIngresso não é reembolsável\nVálido exclusivamente na data do evento\nUso pessoal e intransferível',
             ticketAuxText: data.ticketAuxText || ''
           });
        } else {
           setEventConfig({
             structureList: HUNTER_DEFAULT_STRUCTURE,
             noticesList: HUNTER_DEFAULT_NOTICES,
             restrictionsList: HUNTER_DEFAULT_RESTRICTIONS,
             ticketBlockTitle: 'Entrada Antecipada',
             ticketBlockText: 'Tipo de ingresso',
             ticketRulesList: 'Compra antecipada com desconto\nIngresso não é reembolsável\nVálido exclusivamente na data do evento\nUso pessoal e intransferível',
             ticketAuxText: ''
           });
        }

        let foundEvent: Event | null = null;
        
        if (docSnap && docSnap.exists()) {
          const rawDoc = docSnap.data() as any;
          foundEvent = {
            id: docSnap.id,
            ...rawDoc,
            promo: normalizeEventPricingCopy(rawDoc.promo),
            description: normalizeEventPricingCopy(rawDoc.description),
          } as Event;
        }

        // Fallback para a programação oficial se o evento ainda não estiver salvo no Firestore
        if (!foundEvent) {
          const cleanStr = (s: string) =>
            (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');

          const targetById = resolvedId ? OFFICIAL_EVENTS.find((ev) => ev.id === resolvedId) : null;
          const targetBySlug = !targetById && slugInfo
            ? OFFICIAL_EVENTS.find((ev) => cleanStr(ev.title) === cleanStr(slugInfo.titleSlug))
            : null;
          const matchedOfficial = targetById || targetBySlug;
          if (matchedOfficial) {
            foundEvent = {
              ...matchedOfficial,
              createdAt: Date.now(),
            } as unknown as Event;
          }
        }

        if (foundEvent) {
          const ev = foundEvent;
          const eventOverrideDateStr = passedDate || ev.specificDate || ev.date || new Date().toISOString().split('T')[0];
          try {
            const dateObj = new Date(eventOverrideDateStr + "T12:00:00");
            const year = dateObj.getFullYear();
            const month = dateObj.getMonth() + 1; // 1-based format
            const day = dateObj.getDate();

            const dateStrPadded = `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const dateStrNoPad = `${year}-${month}-${day}`;
            const mdPadded = `${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
            const mdNoPad = `${month}-${day}`;

            // Fetch linked interativos for this event occurrence
            try {
              const linkDocId = makeEventInterativoDocId(ev.id, dateStrPadded);
              const linkSnap = await getDoc(doc(db, 'event_interativos', linkDocId)).catch(() => null);
              if (linkSnap && linkSnap.exists()) {
                const linkData = linkSnap.data() as any;
                const ids: string[] = Array.isArray(linkData.interativoIds)
                  ? linkData.interativoIds.slice(0, MAX_INTERATIVOS_PER_EVENT)
                  : [];
                if (ids.length > 0) {
                  const personSnaps = await Promise.all(
                    ids.map((pid) => getDoc(doc(db, 'interativos', pid)).catch(() => null))
                  );
                  const resolvedPeople = personSnaps
                    .filter((s): s is any => Boolean(s && s.exists()))
                    .map((s) => ({ id: s.id, ...(s.data() as any) } as Interativo))
                    .filter((p) => p.ativo !== false);
                  setLinkedInterativos(resolvedPeople);
                } else {
                  setLinkedInterativos([]);
                }
              } else {
                setLinkedInterativos([]);
              }
            } catch (intErr) {
              console.warn('Não foi possível carregar interativos vinculados ao evento:', intErr);
              setLinkedInterativos([]);
            }

            // Verifica se existe evento dobradinha (Festa Parceira / Parceria Hunter) na mesma data
            try {
              if (!isPartnerEventRecord(ev)) {
                const { collection: colFn, getDocs: getDocsFn } = await import('firebase/firestore');
                const allSnap = await getDocsFn(colFn(db, 'events')).catch(() => null);
                const dbList = allSnap
                  ? allSnap.docs
                      .filter((d) => d.id !== '_init' && d.id !== '_schema_init')
                      .map((d) => ({ id: d.id, ...(d.data() as any) }))
                  : [];
                const combinedPool = dbList.length > 0
                  ? [
                      ...dbList,
                      ...OFFICIAL_EVENTS.filter((o) => !dbList.some((d) => d.id === o.id)),
                    ]
                  : OFFICIAL_EVENTS;

                const dowStr = String(dateObj.getDay());
                const womStr = String(Math.ceil(dateObj.getDate() / 7));

                const partnerMatch = combinedPool.find((cand: any) => {
                  if (!cand || cand.id === ev.id) return false;
                  const cStartH = parseInt(String(cand.startTime || '').split(':')[0], 10);
                  const isLate = isPartnerEventRecord(cand) || (!isNaN(cStartH) && (cStartH >= 22 || cStartH < 6));
                  if (!isLate) return false;
                  if (cand.frequencyType === 'especial' && cand.specificDate === dateStrPadded) return true;
                  if (Array.isArray(cand.selectedDates) && cand.selectedDates.length > 0) {
                    return cand.selectedDates.includes(dateStrPadded);
                  }
                  if (cand.date === dateStrPadded) return true;
                  if (cand.frequencyType === 'mensal') {
                    const wArr = Array.isArray(cand.weekOfMonth) ? cand.weekOfMonth.map(String) : [String(cand.weekOfMonth)];
                    return String(cand.dayOfWeek) === dowStr && wArr.includes(womStr);
                  }
                  return false;
                });

                setDoubleHeaderEvent(partnerMatch || null);
              } else {
                setDoubleHeaderEvent(null);
              }
            } catch {
              setDoubleHeaderEvent(null);
            }

            // 1. Specific image for date (dateImages)
            let dateSpecificImg = undefined;
            if (ev.dateImages && typeof ev.dateImages === 'object') {
              dateSpecificImg = ev.dateImages[dateStrPadded] || 
                                ev.dateImages[dateStrNoPad] || 
                                ev.dateImages[mdPadded] || 
                                ev.dateImages[mdNoPad];
            }

            if (dateSpecificImg && typeof dateSpecificImg === 'string' && dateSpecificImg.trim() && !isLegacyOrNonClubEventImage(dateSpecificImg)) {
              ev.imageUrl = sanitizeImageUrl(dateSpecificImg.trim());
              ev.socialShareImage = ev.imageUrl;
            } else {
              const resolvedDow = (ev as any).dayOfWeek ?? dateObj.getDay();
              const baseImg = resolveOfficialEventImage(ev.imageUrl || ev.socialShareImage, resolvedDow);
              ev.imageUrl = sanitizeImageUrl(baseImg);
              ev.socialShareImage = ev.imageUrl;
            }
          } catch (err) {}

          setRawEvent(ev);

          // Calcular Prova Social
          let configDays = {0:30,1:30,2:30,3:30,4:30,5:45,6:60} as Record<number, number>;
          try {
             const w = window as any;
             if (w.HOME_CONFIG?.socialProofConfig) {
                 configDays = w.HOME_CONFIG.socialProofConfig;
             } else {
                 const cfgSnap = await getDoc(doc(db, 'settings', 'home_config'));
                 if (cfgSnap.exists() && cfgSnap.data().socialProofConfig) {
                     configDays = cfgSnap.data().socialProofConfig;
                 }
             }
          } catch(e) {}

          const now = new Date();
          const targetDateStr = passedDate || ev.specificDate || ev.date || now.toISOString().split('T')[0];
          const targetTimeStr = ev.startTime || ev.time || '18:00';
          const targetStr = `${targetDateStr}T${targetTimeStr.replace(/H/i, ':').substring(0, 5)}`;
          const fullDateStr = targetStr.split(':').length === 2 ? `${targetStr}:00` : targetStr;
          const targetDate = new Date(fullDateStr);
          if (!isNaN(targetDate.getTime())) {
             const dayOfWeek = targetDate.getDay();
             const targetTime = targetDate.getTime();
             const rawAud = ev.estimatedAudience;
             const maxAt = (rawAud && !isNaN(Number(rawAud)) && Number(rawAud) > 0)
                ? Number(rawAud)
                : (configDays[dayOfWeek] !== undefined ? configDays[dayOfWeek] : 30);

             // REGRA OFICIAL DE PROVA SOCIAL:
             // Ativa apenas 3 dias antes do evento (3 * 24h = 72h antes) e até 5h após o início do evento
             const startProof = targetTime - (3 * 86400000);
             const endProof = targetTime + 18000000;

             if (now.getTime() < startProof || now.getTime() > endProof) {
                 // Fora do período de 3 dias: tag inativa (não exibe)
                 setSocialProof(0);
             } else {
                 // Dentro dos 3 dias: cálculo proporcional progressivo até o início do evento
                 const basePct = 0.60;
                 if (now.getTime() >= targetTime) {
                     setSocialProof(maxAt);
                 } else {
                     const progress = Math.min(1, Math.max(0, (now.getTime() - startProof) / (targetTime - startProof)));
                     const at = Math.floor(maxAt * (basePct + ((1 - basePct) * Math.pow(progress, 1.2))));
                     setSocialProof(Math.min(maxAt, Math.max(Math.floor(maxAt * basePct), at)));
                 }
             }
          }
        }
      } catch (e: any) {
        console.error("Eventos não carregados do Firestore:", e);
        setErrorObj(e && e.message ? e.message : "Eventos não carregados do Firestore");
      } finally {
        setLoading(false);
      }
    }
    fetchEvent();
  }, [id, slugInfo, passedDate]);

  useEffect(() => {
    if (!event) return;

    const getTargetDate = (ev: any) => {
      if (passedDate) return passedDate;
      if (ev.specificDate) return ev.specificDate;
      if (ev.date) return ev.date;
      if (Array.isArray(ev.selectedDates) && ev.selectedDates.length > 0) {
         // Sort dates and find the first one that is >= today
         const today = new Date().toISOString().split('T')[0];
         const sorted = [...ev.selectedDates].sort();
         const upcoming = sorted.find(d => d >= today);
         if (upcoming) return upcoming;
         return sorted[0];
      }
      return new Date().toISOString().split('T')[0];
    };

    const targetDateStr = getTargetDate(event);
    const targetTimeStr = event.startTime || event.time || '18:00';
    const targetStr = `${targetDateStr}T${targetTimeStr.replace(/H/i, ':').substring(0, 5)}`;
    const fullDateStr = targetStr.split(':').length === 2 ? `${targetStr}:00` : targetStr;
    const targetDate = new Date(fullDateStr);

    if (isNaN(targetDate.getTime())) return;

    const intervalId = setInterval(() => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();

      if (difference <= 0) {
        setHasStarted(true);
        setCountdown('O EVENTO COMEÇOU');
        clearInterval(intervalId);
      } else {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((difference / 1000 / 60) % 60);
        const seconds = Math.floor((difference / 1000) % 60);

        const pad = (n: number) => n.toString().padStart(2, '0');
        setCountdown(`FALTAM ${pad(days)} DIAS ${pad(hours)}:${pad(minutes)}:${pad(seconds)}`);
      }
    }, 1000);

    return () => clearInterval(intervalId);
  }, [event, passedDate]);

  const resolvedTargetDate = useMemo(() => {
    if (passedDate) return passedDate;
    if (event?.specificDate) return event.specificDate;
    if (event?.date) return event.date;
    if (event && Array.isArray((event as any).selectedDates) && (event as any).selectedDates.length > 0) {
      const today = new Date().toISOString().split('T')[0];
      const sorted = [...(event as any).selectedDates].sort();
      const upcoming = sorted.find((d: string) => d >= today);
      if (upcoming) return upcoming;
      return sorted[0];
    }
    return new Date().toISOString().split('T')[0];
  }, [passedDate, event]);

  const lotSummary = useMemo(() => {
    return resolveEventLotStatus(event, resolvedTargetDate);
  }, [event, resolvedTargetDate]);

  const effectiveAdvancePrice = useMemo(() => {
    if (lotSummary.isPartnerEvent) {
      return lotSummary.displayPrice;
    }
    return parseFloat(event?.priceAdvance?.toString().replace(/[^\d.,]/g, '').replace(',', '.') || '0');
  }, [lotSummary, event?.priceAdvance]);

  const handleCheckout = async () => {
    if (lotSummary.isPartnerEvent && !lotSummary.canPurchase) {
      alert(lotSummary.statusMessage || 'Vendas temporariamente indisponíveis para este lote.');
      return;
    }
    if (!event || isNaN(effectiveAdvancePrice) || effectiveAdvancePrice <= 0) {
       alert("Preço antecipado não definido para este evento.");
       return;
    }
    
    setIsCheckoutModalOpen(true);
  };

  const handleCheckoutClose = useCallback(() => setIsCheckoutModalOpen(false), []);
  const checkoutItemData = useMemo(() => {
    const basePrice = effectiveAdvancePrice;
    const taxValue = basePrice * (adminFee / 100);
    const lotLabel = lotSummary.isPartnerEvent && lotSummary.activeLot ? ` (${lotSummary.activeLot.name})` : '';
    return {
      title: `Antecipado: ${event?.title}${lotLabel}`,
      price: basePrice + taxValue,
      quantity: 1,
      basePrice,
      taxValue,
      eventDate: resolvedTargetDate
    };
  }, [event?.title, effectiveAdvancePrice, adminFee, resolvedTargetDate, lotSummary]);

  const scrollToCheckout = () => {
    const el = document.getElementById('checkout-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  if (loading) {
    return <div className="min-h-screen bg-black flex items-center justify-center text-[#F50080] font-alfa text-xl uppercase animate-pulse">Carregando evento...</div>;
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center text-white">
        <h1 className="font-oswald text-4xl text-[#F50080] mb-4">EVENTO NÃO ENCONTRADO</h1>
        {errorObj && (
           <div className="bg-red-500/10 border border-red-500 text-red-500 font-oswald text-center p-4 mb-8">
              Atenção: {errorObj}
           </div>
        )}
        <Link to="/agenda" className="font-oswald text-gray-400 hover:text-white uppercase tracking-widest border border-gray-600 px-6 py-2">Voltar à Agenda</Link>
      </div>
    );
  }

  const getWeekdayText = () => {
    const dStr = passedDate || event.date || new Date().toISOString().split('T')[0];
    const dateObj = new Date(dStr + "T12:00:00");
    const day = dateObj.getDay();
    const weekNum = Math.ceil(dateObj.getDate() / 7);
    const titleL = event.title?.toLowerCase() || '';
    const isScatRaw = titleL.includes('scat raw') || titleL.includes('pig rush');
    
    if (event.frequencyType === 'semanal') {
       if (day === 0) return 'Todo Domingo';
       if (day === 1) return 'Toda Segunda-Feira';
       if (day === 2) return 'Toda Terça-Feira';
       if (day === 3) return 'Toda Quarta-Feira';
       if (day === 4) return 'Toda Quinta-Feira';
       if (day === 5) return 'Toda Sexta-Feira';
       if (day === 6) return 'Todo Sábado';
    }
    if (event.frequencyType === 'mensal') {
       if (isScatRaw && day === 6 && weekNum === 4) {
           return 'Todo 4º Sábado Bimestral';
       }
       if (day === 5) return `Toda ${weekNum}ª Sexta do Mês`;
       if (day === 6) return `Todo ${weekNum}º Sábado do Mês`;
       if (day === 0) return `Todo ${weekNum}º Domingo do Mês`;
       const diasW = ["Domingo", "Segunda-Feira", "Terça-Feira", "Quarta-Feira", "Quinta-Feira", "Sexta-Feira", "Sábado"];
       return `Toda ${weekNum}ª ${diasW[day]}`;
    }
    return '';
  };
  const daySpecificTag = (event.dateTags && passedDate && event.dateTags[passedDate]);
  const activeTag = daySpecificTag || event.tags;
  const frequencyText = daySpecificTag || event.infoFrequencia || activeTag || getWeekdayText();

  const getFullDateText = () => {
    const dStr = passedDate || event?.date || new Date().toISOString().split('T')[0];
    try {
      const dateObj = new Date(dStr + "T12:00:00");
      if (isNaN(dateObj.getTime())) return '';
      
      const weekday = dateObj.toLocaleDateString('pt-BR', { weekday: 'long' });
      const day = dateObj.getDate();
      const month = dateObj.toLocaleDateString('pt-BR', { month: 'long' });
      const year = dateObj.getFullYear();
      
      const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
      
      return `${capitalizedWeekday}, ${day} de ${month} de ${year}`;
    } catch (e) {
      return '';
    }
  };

  const getTargetDate = (ev: any) => {
      if (passedDate) return passedDate;
      if (ev?.specificDate) return ev.specificDate;
      if (ev?.date) return ev.date;
      if (ev && Array.isArray(ev.selectedDates) && ev.selectedDates.length > 0) {
         const today = new Date().toISOString().split('T')[0];
         const sorted = [...ev.selectedDates].sort();
         const upcoming = sorted.find(d => d >= today);
         if (upcoming) return upcoming;
         return sorted[0];
      }
      return new Date().toISOString().split('T')[0];
  };

  const targetDateStrForSeo = getTargetDate(event);
  const targetTimeStrForSeo = event.startTime || event.time || '18:00';
  const targetEndDateForSeo = event.endTime || '23:59';

  const eventJsonLd = {
    "@context": "https://schema.org",
    "@type": "Event",
    "name": event.title,
    "startDate": `${targetDateStrForSeo}T${targetTimeStrForSeo}:00`,
    "endDate": `${targetDateStrForSeo}T${targetEndDateForSeo}:00`,
    "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode",
    "eventStatus": "https://schema.org/EventScheduled",
    "location": {
      "@type": "Place",
      "name": "Hunter Club",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Avenida São João, 1570 — Loja 05, Santa Cecília",
        "addressLocality": "São Paulo",
        "postalCode": "70305-919",
        "addressRegion": "DF",
        "addressCountry": "BR"
      }
    },
    "image": [
      event.imageUrl || BRAND_LOGOS.squareColor
    ],
    "description": event.description || `Evento ${event.title} no Hunter Club em São Paulo`,
    "offers": {
      "@type": "Offer",
      "url": window.location.href,
      "price": event.priceAdvance || 25,
      "priceCurrency": "BRL",
      "availability": "https://schema.org/InStock",
      "validFrom": new Date().toISOString()
    },
    "organizer": {
      "@type": "Organization",
      "name": "Hunter Club",
      "url": "https://hunterclub.vercel.app"
    }
  };

  
  const getEventScheduleFormatted = () => {
    let start = (event?.startTime || '').trim();
    let end = (event?.endTime || '').trim();

    if (!start && event?.time) {
      const timeMatch = event.time.match(/(\d{1,2}(?::\d{2}|h)?)/gi);
      if (timeMatch && timeMatch.length >= 1) {
        start = timeMatch[0];
        if (!end && timeMatch.length >= 2) {
          end = timeMatch[1];
        }
      }
    }

    start = start || '18:00';
    end = end || '23:00';

    const formatTimeItem = (t: string) => {
      const clean = t.toLowerCase().replace('h', '').trim();
      if (!clean.includes(':')) {
        return `${clean.padStart(2, '0')}:00`;
      }
      const [h, m] = clean.split(':');
      return `${h.padStart(2, '0')}:${(m || '00').padEnd(2, '0')}`;
    };

    return `${formatTimeItem(start)} às ${formatTimeItem(end)}`;
  };

  const rawEventImg = sanitizeImageUrl(
    resolveOfficialEventImage(
      (passedDate && (event as any).dateImages?.[passedDate]) || event.imageUrl || (event as any).socialShareImage,
      (event as any).dayOfWeek ?? (passedDate ? new Date(`${passedDate}T12:00:00`).getDay() : undefined)
    )
  );
  const resolvedEventImage = rawEventImg 
    ? (rawEventImg.startsWith('http') ? rawEventImg : (typeof window !== 'undefined' ? `${window.location.origin}${rawEventImg.startsWith('/') ? '' : '/'}${rawEventImg}` : `https://hunterclub.vercel.app${rawEventImg.startsWith('/') ? '' : '/'}${rawEventImg}`))
    : BRAND_LOGOS.squareColor;

  const resolvedEventColor = getOfficialEventColor(
    (event as any).dayOfWeek,
    passedDate || event.specificDate || event.date || null,
    event.color
  );

  const isCuecasEvent = isClubeDosCuecasEvent(event, passedDate || event.specificDate || event.date || null);

  return (
    <div className="min-h-screen w-full bg-[#030303] text-white overflow-x-hidden -mt-20 md:mt-0 pt-0 md:pt-0">
      <SEO 
         title={(event as any).socialShareTitle || event.title} 
         description={(event as any).socialShareDesc || event.description || `Confira o evento ${event.title} no Hunter Club em São Paulo. ${frequencyText}`}
         image={resolvedEventImage}
         jsonLd={eventJsonLd}
         noindex={(event as any).seoNoindex || false}
      />
      {/* Top Header Navigation Element */}
      <div className="absolute top-0 left-0 w-full p-6 z-50 flex justify-between items-center pointer-events-none hidden md:flex">
         <Link to="/agenda" className="pointer-events-auto inline-flex items-center gap-2 font-oswald text-white/50 hover:text-white uppercase tracking-widest text-sm transition-colors drop-shadow-md">
           <i className="ph ph-arrow-left"></i> VOLTAR PARA AGENDA
         </Link>
      </div>

      {/* Banner Hero */}
      <section className="relative w-full h-auto min-h-[420px] md:min-h-[520px] flex flex-col items-center justify-center pt-[92px] pb-8 md:pt-24 md:pb-12 px-4 overflow-hidden shadow-[0_10px_60px_rgba(0,0,0,1)]">
        <style>{`
           .animated-particles {
             background-image: radial-gradient(white 1px, transparent 1px);
             background-size: 50px 50px;
             animation: particlesMove 20s linear infinite;
             opacity: 0.1;
           }
           @keyframes particlesMove {
             0% { background-position: 0 0; }
             100% { background-position: 100px 100px; }
           }
        `}</style>

        {/* Background Layer (Foto Real da Galeria do Hunter Club) */}
        <div className="absolute inset-0 pointer-events-none">
          {/* Base Image */}
          <img
            src={resolvedEventImage}
            alt={event.title}
            className="w-full h-full object-cover object-center scale-[1.03] brightness-[0.86] contrast-[1.06]"
          />
          
          {/* Subtle Hunter Club Color Accent */}
          <div className="absolute inset-0 mix-blend-color opacity-25" style={{ background: OFFICIAL_EVENT_TINT_GRADIENT }}></div>

          {/* Balanced Dark Gradient to Keep Photo Visible & Text Crisp */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#030303] via-[#030303]/55 to-black/30"></div>
        </div>

        {/* Animated Particles */}
        <div className="absolute inset-0 animated-particles pointer-events-none"></div>

        <div className="relative z-10 w-full max-w-[800px] mx-auto flex flex-col items-center">
          {/* Top Tags */}
          <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-8 w-full justify-center">
            {lotSummary.isPartnerEvent && (
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full font-oswald text-white text-[11px] md:text-[13px] font-bold uppercase tracking-widest border border-[#F50080] shadow-[0_0_20px_rgba(245,0,128,0.4)]"
                style={{ background: 'linear-gradient(90deg, #4934A6 0%, #A855F7 50%, #F50080 100%)' }}
              >
                <span>⚡ EVENTO EM PARCERIA</span>
              </div>
            )}
            {isCuecasEvent && (
              <div className="inline-flex items-center gap-2.5 bg-black/85 border border-[#A855F7]/80 backdrop-blur-md px-4 py-1.5 rounded-full shadow-[0_0_20px_rgba(245, 0, 128,0.35)]">
                <img
                  src={BRAND_LOGOS.clubeDosCuecas}
                  alt="Clube dos Cuecas"
                  className="h-6 w-auto object-contain"
                />
                <span className="font-oswald text-white text-[11px] md:text-[13px] font-bold uppercase tracking-widest">
                  CLUBE DOS CUECAS
                </span>
              </div>
            )}
            {socialProof > 0 && (
              <div className="flex items-center gap-3 bg-[#000000]/80 border border-white/10 backdrop-blur-md px-4 py-2 font-oswald text-white text-[11px] md:text-[13px] uppercase tracking-widest">
                <span className="w-2.5 h-2.5 rounded-full bg-[#39b54a] animate-pulse"></span>
                <span>{socialProof} INTERESSADOS</span>
              </div>
            )}
            <div className={`flex items-center gap-3 bg-[#000000]/80 border border-white/10 backdrop-blur-md px-4 py-2 font-oswald text-[11px] md:text-[13px] uppercase tracking-widest ${hasStarted ? 'text-gray-400' : 'text-white'}`}>
               <span
                 className={`w-2.5 h-2.5 rounded-full ${hasStarted ? 'bg-gray-400' : 'animate-pulse'}`}
                 style={!hasStarted ? { background: OFFICIAL_EVENT_GRADIENT } : undefined}
               ></span>
               <span>{hasStarted ? (countdown === 'ENCERRADO' ? 'ENCERRADO' : 'EVENTO EM ANDAMENTO') : countdown || 'CARREGANDO TEMPO...'}</span>
            </div>
          </div>

          {/* Event Title with Impact */}
          <div className="w-full text-center mb-6">
            <h1 
              className="inline-flex items-center justify-center gap-3 md:gap-4 font-alfa text-4xl md:text-6xl lg:text-[5rem] uppercase tracking-tighter leading-[1] hover:scale-105 transition-transform duration-700 ease-in-out cursor-default" 
              title={event.title}
            >
              <span
                className="inline-block w-5 h-5 md:w-7 md:h-7 rounded-full shrink-0"
                style={{
                  backgroundColor: resolvedEventColor,
                  boxShadow: `0 0 18px ${resolvedEventColor}`,
                }}
                aria-hidden="true"
              />
              <span className="bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent">
                {event.title}
              </span>
            </h1>
          </div>

          {/* Subtitle / Details com horário aumentado e tag de frequência destacada */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-4 mb-8 bg-black/75 backdrop-blur-md border border-white/15 py-3.5 px-6 rounded-lg">
            <div className="flex flex-wrap items-center justify-center gap-2 text-white font-oswald uppercase tracking-wider">
              <i className="ph ph-clock text-xl md:text-2xl shrink-0" style={{ color: '#F50080' }}></i>
              <span className="font-bold text-white text-base md:text-xl">
                {getEventScheduleFormatted()}
              </span>
              <span className="text-white/40 text-sm md:text-base mx-1 hidden sm:inline">•</span>
              <span className="text-gray-300 text-sm md:text-base normal-case tracking-normal">
                Entrada até 1 hora antes de fechar
              </span>
            </div>

            <span className="hidden md:inline text-white/30 text-lg">|</span>

            {/* Tag destacada com a frequência */}
            <div 
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs md:text-sm font-oswald uppercase font-bold tracking-widest border"
              style={{
                background: 'linear-gradient(135deg, rgba(245, 0, 128, 0.25) 0%, rgba(168, 85, 247, 0.35) 60%, rgba(73, 52, 166, 0.35) 100%)',
                borderColor: '#A855F7',
                color: '#ffffff',
              }}
            >
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: OFFICIAL_EVENT_GRADIENT }}></span>
              <span>{frequencyText || new Date(passedDate || event.date || new Date()).toLocaleDateString('pt-BR', { weekday: 'long', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>

          {(lotSummary.isPartnerEvent || event.produtor || event.partnerInstagram || event.partnerTwitter) && (
            <div className="flex flex-wrap items-center justify-center gap-3 mb-6 px-5 py-3 rounded-lg bg-[#141414]/90 border border-[#A855F7]/50 backdrop-blur-md">
              {event.produtor && (
                <span className="font-oswald text-xs md:text-sm uppercase tracking-wider text-gray-200">
                  Produção: <strong className="text-white">{event.produtor}</strong>
                </span>
              )}
              {event.ambiente && (
                <span className="font-oswald text-xs uppercase tracking-wider px-2.5 py-0.5 rounded bg-white/5 border border-white/15 text-[#C084FC]">
                  {event.ambiente}
                </span>
              )}
              {event.partnerInstagram && (() => {
                const cleanIg = String(event.partnerInstagram).trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/\/.*$/, '');
                const displayIg = `@${cleanIg}`;
                return (
                  <a
                    href={`https://instagram.com/${cleanIg}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F50080]/15 border border-[#F50080]/50 text-white hover:bg-[#F50080] font-oswald text-xs uppercase tracking-wider transition-colors"
                  >
                    <InstagramLogo size={15} weight="fill" />
                    <span>{displayIg}</span>
                  </a>
                );
              })()}
              {event.partnerTwitter && (() => {
                const cleanTw = String(event.partnerTwitter).trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?(twitter\.com|x\.com)\//i, '').replace(/\/.*$/, '');
                const displayTw = `@${cleanTw}`;
                return (
                  <a
                    href={`https://x.com/${cleanTw}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A855F7]/15 border border-[#A855F7]/50 text-white hover:bg-[#A855F7] font-oswald text-xs uppercase tracking-wider transition-colors"
                  >
                    <TwitterLogo size={15} weight="fill" />
                    <span>{displayTw}</span>
                  </a>
                );
              })()}
            </div>
          )}

          <Button 
            onClick={scrollToCheckout}
            variant="outline"
            fullWidth
            size="lg"
            className="max-w-[400px] border-2 border-[#F50080] text-[#F50080] hover:!bg-[#F50080] hover:!text-white py-5 text-lg font-bold shadow-md transition-all"
            icon={<i className="ph ph-ticket text-xl group-hover:rotate-12 transition-transform"></i>}
          >
             COMPRAR AGORA
          </Button>
        </div>
      </section>

      {/* Main Content Sections */}
      <section className="w-full max-w-[1000px] mx-auto px-4 py-4 md:py-6 flex flex-col gap-6 md:gap-10 relative z-20 mt-2 md:mt-4">
        {/* Interativos Convidados & Horário Oficial dos Interativos */}
        {(() => {
          if (linkedInterativos.length === 0) return null;
          const refDateStr = passedDate || event.specificDate || event.date || '';
          const refDow = refDateStr
            ? new Date(`${refDateStr}T12:00:00`).getDay()
            : Number((event as any).dayOfWeek ?? 6);
          const interativosWin = getInterativosWindowForDay(refDow);
          const scheduleText =
            (event as any).interativosSchedule ||
            interativosWin.label ||
            ((refDow === 5 || refDow === 6) ? '21h às 23h' : (refDow === 3 || refDow === 4 ? '20h às 22h' : '19h às 21h'));
          const expectedCount =
            (event as any).interativosCount ||
            interativosWin.count ||
            (refDow === 1 ? 2 : 3);

          return (
            <div className="bg-[#080808] border border-white/10 p-6 md:p-8 relative overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <UsersThree size={28} weight="bold" className="text-[#F50080]" />
                  <div>
                    <h3 className="font-alfa text-xl md:text-2xl text-[#F50080] uppercase tracking-wider leading-none">
                      Interativos & DJs da Noite
                    </h3>
                    <p className="font-oswald text-xs uppercase tracking-widest text-gray-400 mt-1">
                      Casting oficial do Hunter Club durante o evento
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A855F7]/20 border border-[#A855F7]/60 text-[#ff6b7a] font-oswald text-xs font-bold uppercase tracking-widest">
                    ★ {expectedCount} Interativos • {scheduleText}
                  </span>
                  {linkedInterativos.length > 0 && (
                    <span className="font-oswald text-xs uppercase tracking-widest text-gray-300 px-2.5 py-1 rounded-full bg-white/5 border border-white/10">
                      {linkedInterativos.length === 1 ? '1 confirmado' : `${linkedInterativos.length} confirmados`}
                    </span>
                  )}
                </div>
              </div>

              <div className="mb-6 p-4 rounded-xl bg-[#141414] border border-[#A855F7]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="font-barlow text-sm md:text-base text-gray-200 leading-relaxed">
                  <strong className="font-oswald uppercase tracking-wider text-[#F50080] mr-2">
                    Horário dos Interativos:
                  </strong>
                  Nesta edição os interativos atuam das <strong className="text-white">{scheduleText}</strong>.
                </div>
                <Link
                  to="/interativos"
                  className="shrink-0 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F50080] to-[#A855F7] text-white hover:brightness-110 font-oswald text-xs font-bold uppercase tracking-widest transition-all text-center"
                >
                  Ver Casting Completo →
                </Link>
              </div>

              {linkedInterativos.length > 0 && (
                <div className={`grid grid-cols-1 ${linkedInterativos.length > 1 ? 'md:grid-cols-2' : ''} gap-6`}>
                  {linkedInterativos.map((person) => {
                const social = getInterativoSocialDisplay(person);
                const hashtags = parseFetichesHashtags(person.fetichesHashtags);
                const accent = resolvedEventColor;
                return (
                  <div
                    key={person.id}
                    className="bg-[#0d0d0d] border border-white/10 hover:border-white/25 transition-colors flex flex-col sm:flex-row overflow-hidden"
                  >
                    {/* Foto */}
                    <div
                      className="w-full sm:w-40 md:w-44 h-64 sm:h-auto shrink-0 bg-black relative overflow-hidden border-b sm:border-b-0 sm:border-r"
                      style={{ borderColor: `${accent}55` }}
                    >
                      <img
                        src={getInterativoPhotoUrl(person)}
                        alt={person.apelido || person.nome}
                        onError={(e) => {
                          e.currentTarget.src = BRAND_LOGOS.squareColor;
                        }}
                        className="w-full h-full object-cover object-top"
                      />
                    </div>

                    {/* Ficha Técnica */}
                    <div className="p-5 flex flex-col flex-1 gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h4
                            className="font-alfa text-xl md:text-2xl uppercase tracking-wide leading-tight"
                            style={{ color: accent }}
                          >
                            {person.apelido || person.nome}
                          </h4>
                          {social.handle && (
                            social.url ? (
                              <a
                                href={social.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 mt-1 font-oswald text-xs md:text-sm uppercase tracking-wider text-white hover:text-[#F50080] transition-colors"
                              >
                                {social.platform === 'twitter' ? (
                                  <TwitterLogo size={16} weight="fill" style={{ color: accent }} />
                                ) : (
                                  <InstagramLogo size={16} weight="fill" style={{ color: accent }} />
                                )}
                                <span>{social.handle}</span>
                              </a>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 mt-1 font-oswald text-xs md:text-sm uppercase tracking-wider text-gray-300">
                                {social.handle}
                              </span>
                            )
                          )}
                        </div>

                        {person.posicao && (
                          <span
                            className="px-2.5 py-1 font-oswald text-[10px] md:text-[11px] font-bold uppercase tracking-widest border"
                            style={{
                              backgroundColor: `${accent}18`,
                              borderColor: `${accent}66`,
                              color: '#ffffff',
                            }}
                          >
                            {person.posicao}
                          </span>
                        )}
                      </div>

                      {(person.altura || person.peso) && (
                        <div className="flex flex-wrap items-center gap-4 text-xs font-oswald uppercase tracking-widest text-gray-400 border-y border-white/5 py-2">
                          {person.altura && (
                            <span>
                              Altura: <strong className="text-white ml-1">{person.altura}</strong>
                            </span>
                          )}
                          {person.peso && (
                            <span>
                              Peso: <strong className="text-white ml-1">{person.peso}</strong>
                            </span>
                          )}
                        </div>
                      )}

                      {person.miniBio && (
                        <p className="font-barlow text-gray-300 text-sm md:text-base leading-relaxed">
                          {person.miniBio}
                        </p>
                      )}

                      {hashtags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-auto pt-2">
                          {hashtags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-0.5 font-oswald text-[11px] uppercase tracking-wider border"
                              style={{
                                backgroundColor: `${accent}15`,
                                borderColor: `${accent}40`,
                                color: accent,
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
                </div>
              )}
            </div>
          );
        })()}

        {/* Checkout Section CTA */}
        <div id="checkout-section" className="bg-black border border-[#F50080] p-4 md:p-8 flex flex-col relative shadow-[0_0_30px_rgba(245, 0, 128,0.15)] scroll-m-24 mt-2 md:mt-4 mb-4">
          
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8 h-full">
            
            <div className="flex flex-col gap-2 w-full md:w-3/5">
              <span className="font-barlow text-gray-400 italic text-sm text-center md:text-left">{eventConfig?.ticketBlockText || 'Tipo de ingresso'}</span>
              <div className="flex items-center justify-center md:justify-start gap-2.5 flex-wrap">
                <h2 className="font-alfa text-2xl md:text-4xl text-[#F50080] font-extrabold uppercase tracking-wide text-center md:text-left">
                  {eventConfig?.ticketBlockTitle || 'Entrada Antecipada'}
                </h2>
              </div>
              <ul className="text-gray-300 font-barlow text-sm md:text-base mt-2 md:mt-3 flex flex-col gap-1.5 md:gap-2 italic w-full text-center md:text-left">
                {eventConfig?.ticketRulesList?.split(/\\n|\n/).map((i: string) => i.trim()).filter(Boolean).map((rule: string, rIdx: number) => (
                  <li key={rIdx}>• {rule}</li>
                ))}
              </ul>
              {eventConfig?.ticketAuxText && (
                <p className="text-gray-400 font-barlow text-xs md:text-sm mt-2.5 italic text-center md:text-left">
                  {eventConfig.ticketAuxText}
                </p>
              )}
            </div>

            <div className="flex flex-col items-center md:items-end justify-center w-full md:w-2/5 gap-3 border-t border-[#F50080]/30 pt-6 md:border-t-0 md:pt-0 mt-4 md:mt-0">
               {lotSummary.isPartnerEvent ? (
                 <div className="w-full space-y-2.5 mb-3">
                   <div className="font-oswald text-xs uppercase tracking-widest text-[#C084FC] text-center md:text-right">
                     FESTA PARCEIRA • VENDAS POR LOTES
                   </div>
                   <div className="space-y-1.5">
                     {lotSummary.lots.map((lot) => {
                       const isOpen = lot.status === 'open';
                       const statusLabel =
                         lot.status === 'open'
                           ? 'ABERTO'
                           : lot.status === 'sold_out'
                           ? 'ESGOTADO'
                           : lot.status === 'closed'
                           ? 'ENCERRADO'
                           : `ABRE ${lot.opensAtYMD.split('-').reverse().slice(0, 2).join('/')}`;
                       const openBR = lot.opensAtYMD ? lot.opensAtYMD.split('-').reverse().slice(0, 2).join('/') : '';
                       const closeBR = lot.closesAtYMD ? lot.closesAtYMD.split('-').reverse().slice(0, 2).join('/') : '';
                       const periodLabel = openBR && closeBR ? `${openBR} a ${closeBR}` : '';
                       return (
                         <div
                           key={lot.number}
                           className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs font-oswald uppercase tracking-wider ${
                             isOpen
                               ? 'bg-[#F50080]/15 border-[#F50080] text-white'
                               : 'bg-white/[0.03] border-white/10 text-gray-400'
                           }`}
                         >
                           <div className="flex flex-col text-left">
                             <span>{lot.name} • R$ {lot.price}</span>
                             {periodLabel && (
                               <span className="text-[10px] font-barlow normal-case tracking-normal text-gray-400">
                                 Prazo: {periodLabel}
                               </span>
                             )}
                           </div>
                           <span className={isOpen ? 'text-[#C084FC] font-bold shrink-0' : 'text-gray-500 shrink-0'}>
                             {statusLabel}
                           </span>
                         </div>
                       );
                     })}
                   </div>
                   {lotSummary.statusMessage && (
                     <p className="font-barlow text-xs text-gray-300 text-center md:text-right">
                       {lotSummary.statusMessage}
                     </p>
                   )}
                 </div>
               ) : null}
               <div className="flex flex-col items-center md:items-end w-full mb-2">
                  <span className="inline-flex items-center gap-1.5 font-oswald text-xs uppercase tracking-widest text-[#C084FC] font-bold">
                    <span>{lotSummary.isPartnerEvent && lotSummary.activeLot ? `${lotSummary.activeLot.name} • Antecipado (Site)` : 'Valor Antecipado (Site)'}</span>
                  </span>
                  <div className="flex items-baseline justify-center md:justify-end gap-2 flex-wrap">
                    <span className="font-oswald text-3xl md:text-4xl text-[#F50080] font-bold">R$ {Number(effectiveAdvancePrice || 0).toFixed(2).replace('.', ',')}</span>
                    <span className="font-barlow text-gray-400 text-xs md:text-base">+ taxa R$ {(Number(effectiveAdvancePrice || 0) * (adminFee / 100)).toFixed(2).replace('.', ',')}</span>
                  </div>
               </div>

               {lotSummary.isPartnerEvent ? (
                 <div className="flex items-center md:justify-end gap-2 w-full mb-3 text-gray-300">
                   <span className="font-oswald text-xs uppercase tracking-widest text-gray-400">Na Portaria (Bilheteria):</span>
                   <span className="font-barlow text-lg font-extrabold text-white">
                     R$ {Number(lotSummary.doorPrice || 100).toFixed(2).replace('.', ',')}
                   </span>
                 </div>
               ) : Number(event.priceDoor || 0) > 0 ? (
                 <div className="flex items-center md:justify-end gap-2 w-full mb-3 text-gray-400">
                   <span className="font-oswald text-xs uppercase tracking-widest">Balcão na hora:</span>
                   <span className="font-barlow text-base font-bold text-gray-300">
                     R$ {Number(event.priceDoor).toFixed(2).replace('.', ',')}
                   </span>
                 </div>
               ) : null}
               
               <Button 
                 variant="primary"
                 fullWidth
                 size="lg"
                 className="py-4 text-xl shadow-lg"
                 disabled={checkoutLoading || (lotSummary.isPartnerEvent && !lotSummary.canPurchase)}
                 onClick={handleCheckout}
               >
                 {checkoutLoading ? 'Processando...' : (lotSummary.isPartnerEvent && !lotSummary.canPurchase ? 'LOTE INDISPONÍVEL' : 'COMPRAR AGORA')}
               </Button>
            </div>
          </div>
        </div>

        {/* Banner Dobradinha (somente em eventos fixos quando há Festa Parceira / Parceria Hunter no mesmo dia) */}
        {!lotSummary.isPartnerEvent && doubleHeaderEvent && (() => {
          const targetYMD = passedDate || event.specificDate || event.date || new Date().toISOString().split('T')[0];
          const dtObj = new Date(`${targetYMD}T12:00:00`);
          const dowNames = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
          const dowSlug = dowNames[dtObj.getDay()] || 'quinta';
          const cleanTitle = String(doubleHeaderEvent.title || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]/g, '');
          const yyyymmdd = targetYMD.replace(/-/g, '');
          const partnerUrl = `/agenda/evento/${cleanTitle}${dowSlug}${yyyymmdd}`;
          const partnerImg = resolveOfficialEventImage(
            doubleHeaderEvent.imageUrl || doubleHeaderEvent.socialShareImage,
            dtObj.getDay()
          );

          return (
            <div
              className="rounded-xl border border-[#F50080]/70 overflow-hidden relative shadow-[0_0_35px_rgba(168,85,247,0.22)]"
              style={{
                background: 'linear-gradient(135deg, rgba(73,52,166,0.32) 0%, #141414 52%, rgba(245,0,128,0.22) 100%)',
              }}
            >
              <div
                className="h-1 w-full"
                style={{ background: 'linear-gradient(90deg, #4934A6 0%, #A855F7 50%, #F50080 100%)' }}
              />
              <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
                <div className="md:col-span-4 relative min-h-[190px] bg-black overflow-hidden">
                  <img
                    src={partnerImg}
                    alt={doubleHeaderEvent.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-black/70 via-black/25 to-transparent" />
                  <span
                    className="absolute top-3 left-3 px-3 py-1 rounded-full font-oswald text-[10px] font-bold uppercase tracking-widest text-white border border-white/25"
                    style={{ background: 'linear-gradient(90deg, #4934A6 0%, #A855F7 50%, #F50080 100%)' }}
                  >
                    ⚡ DOBRADINHA HOJE • APÓS AS 22H
                  </span>
                </div>

                <div className="md:col-span-8 p-6 md:p-7 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-oswald uppercase tracking-widest text-[#C084FC]">
                      <span>PARCERIA HUNTER</span>
                      <span>•</span>
                      <span>{doubleHeaderEvent.time || '22:00 às 05:00'}</span>
                      {doubleHeaderEvent.ambiente && (
                        <>
                          <span>•</span>
                          <span className="text-white/80">{doubleHeaderEvent.ambiente}</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-alfa text-2xl md:text-3xl text-white uppercase tracking-wide leading-tight">
                      Mais tarde tem {doubleHeaderEvent.title}!
                    </h3>

                    {doubleHeaderEvent.description && (
                      <p className="font-barlow text-sm md:text-base text-gray-200 leading-relaxed line-clamp-3">
                        {doubleHeaderEvent.description}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-oswald uppercase tracking-wider text-gray-300">
                      <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10">1º Lote R$ 70</span>
                      <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10">2º Lote R$ 80</span>
                      <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10">3º Lote R$ 90</span>
                      <span className="px-2.5 py-1 rounded bg-black/50 border border-white/10">Portaria R$ 100</span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/10">
                    <span className="font-barlow text-xs text-gray-300">
                      Ingresso independente da programação HOTBAR. Garanta seu lote antecipado.
                    </span>
                    <Link
                      to={partnerUrl}
                      className="shrink-0 px-6 py-3 rounded-[8px] bg-[#F50080] hover:bg-[#d1006d] text-white font-oswald text-xs md:text-sm font-bold uppercase tracking-widest transition-colors text-center shadow-lg"
                    >
                      VER EVENTO E COMPRAR →
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Structure */}
        <div className="bg-[#080808] border border-white/10 p-6 md:p-8 relative overflow-hidden shadow-2xl">
          <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
             <i className="ph ph-buildings text-3xl text-[#F50080]"></i>
             <h3 className="font-alfa text-xl md:text-2xl text-white uppercase tracking-wider">Estrutura do Clube</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 font-barlow text-gray-200 text-base md:text-lg">
             {eventConfig?.structureList?.split(/\\n|\n/).map((i: string) => i.trim()).filter(Boolean).map((item: string, idx: number) => (
               <div key={idx} className="flex items-center gap-3 bg-white/5 p-3 rounded-sm"><span className="w-1.5 h-1.5 shrink-0 rounded-full bg-[#F50080]"></span> {item}</div>
             ))}
          </div>
        </div>

        {/* Buttons: Members & Rules */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
           {/* Members Button */}
           <Link to="/promocoes" className="w-full flex items-center justify-center gap-3 border border-[#F50080]/30 hover:border-[#F50080] bg-[#F50080]/5 hover:bg-[#F50080] text-[#F50080] hover:text-white font-alfa py-5 uppercase tracking-widest transition-all duration-300 shadow-lg">
              <i className="ph ph-star text-2xl"></i> Vantagens de Membros
           </Link>
           {/* Rules Button */}
           <Link to="/regras" className="w-full flex items-center justify-center gap-3 border border-[#F50080]/30 hover:border-[#F50080] bg-[#F50080]/5 hover:bg-[#F50080] text-[#F50080] hover:text-white font-alfa py-5 uppercase tracking-widest transition-all duration-300 shadow-lg">
              <i className="ph ph-scroll text-2xl"></i> Ler Regras do Clube
           </Link>
        </div>

        {/* Location & Notices Container */}
        <div className="flex flex-col gap-6 mt-4">
          {/* Location */}
          <div className="bg-[#080808] border border-white/10 p-6 md:p-8 relative overflow-hidden shadow-2xl">
            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
               <MapPin size={28} weight="bold" className="text-[#F50080]" />
               <h3 className="font-alfa text-xl md:text-2xl text-white uppercase tracking-wider">Onde Estamos</h3>
            </div>
            <div className="grid grid-cols-1 gap-3 font-barlow text-gray-200 text-base md:text-lg">
               <div className="flex items-start gap-3 bg-white/5 p-4 rounded-sm">
                  <span className="w-1.5 h-1.5 shrink-0 rounded-full bg-[#F50080] mt-2.5"></span>
                  <div className="flex flex-col gap-1">
                    <span>
                      <strong className="text-white">Avenida São João, 1570 — Loja 05</strong> • Santa Cecília, São Paulo – SP • CEP 01211-000
                    </span>
                    <span className="text-sm text-[#C084FC]">
                      Referência: Próximo à estação Santa Cecília do metrô (Linha 3-Vermelha)
                    </span>
                  </div>
               </div>
            </div>
          </div>

          {/* Notices */}
          <div className="bg-[#080808] border border-white/10 p-6 md:p-8 relative overflow-hidden shadow-2xl">
            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
               <Info size={28} weight="bold" className="text-[#F50080]" />
               <h3 className="font-alfa text-xl md:text-2xl text-white uppercase tracking-wider">Avisos Importantes</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 font-barlow text-gray-200 text-base md:text-lg">
               {eventConfig?.noticesList?.split(/\\n|\n/).map((i: string) => i.trim()).filter(Boolean).map((item: string, idx: number) => (
                 <div key={idx} className="flex items-center gap-3 bg-white/5 p-3 rounded-sm"><span className="w-1.5 h-1.5 shrink-0 rounded-full bg-[#F50080]"></span> {item}</div>
               ))}
            </div>
          </div>
        </div>

        {/* Restrictions */}
        <div className="bg-[#080808] border border-white/10 p-6 md:p-8 relative overflow-hidden shadow-2xl mt-2">
          <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
             <i className="ph ph-warning-circle text-3xl text-[#F50080]"></i>
             <h3 className="font-alfa text-xl md:text-2xl text-white uppercase tracking-wider">Restrições do Clube</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-barlow text-gray-200 text-base md:text-lg">
             {eventConfig?.restrictionsList?.split(/\\n|\n/).map((i: string) => i.trim()).filter(Boolean).map((item: string, idx: number) => (
               <div key={idx} className="flex items-start gap-4 bg-white/5 p-4 rounded-sm hover:bg-white/10 transition-colors">
                  <span className="w-1.5 h-1.5 shrink-0 mt-2 rounded-full bg-[#F50080] shadow-[0_0_8px_rgba(245, 0, 128,0.8)]"></span> 
                  <p dangerouslySetInnerHTML={{ __html: item.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>') }}></p>
               </div>
             ))}
          </div>
        </div>

        {/* Modals & Popups */}
        <CheckoutModal 
          isOpen={isCheckoutModalOpen} 
          onClose={handleCheckoutClose} 
          itemData={checkoutItemData} 
        />
        
      </section>
    </div>
  );
}

export default EventDetails;
