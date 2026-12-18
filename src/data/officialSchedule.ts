/**
 * Programação Oficial do Hunter Club — Santa Cecília, São Paulo - SP
 * - Programação Fixa HOTBAR (Subsolo): Quinta a Domingo, 17h às 22h | R$ 25 site | R$ 35 balcão
 * - Festas Parceiras / Terceirizados (Hangar): Quinta a Domingo, 22h às 05h | 3 Lotes (R$ 70 / R$ 80 / R$ 90)
 * - Segunda, Terça e Quarta-feira: FECHADO
 */

import { STOCK_NIGHTCLUB_MEN_IMAGES } from './assets';
import { DEFAULT_PARTNER_LOTS, EventLotConfig } from '../utils/eventLots';

export interface OfficialRadarSlot {
  time: string;
  start_time: string;
  end_time: string;
  val: number;
  lotacao: number;
  pct: number;
  vibe: string;
  isInterativos?: boolean;
}

export interface OfficialOperationDay {
  day: string;
  dayInt: number;
  eventTitle: string;
  color: string;
  themeLabel: string;
  profileLabel: string;
  estimatedAudience: number;
  openText: string;
  entryLimitText: string;
  priceAdv: string;
  priceDoor: string;
  promo: string;
  interativosHours: string;
  interativosCount: number;
  isClosed?: boolean;
  clubeDosCuecas?: boolean;
}

export interface OfficialMassageItem {
  id: string;
  name: string;
  durationOrDetail: string;
  price: number;
  description: string;
  image: string;
}

export interface OfficialEventTemplate {
  id: string;
  title: string;
  emoji: string;
  category: string;
  isPartnerEvent?: boolean;
  ambiente?: string;
  produtor?: string;
  partnerInstagram?: string;
  partnerTwitter?: string;
  lotes?: EventLotConfig[];
  autoAdvanceOnSoldOut?: boolean;
  frequencyType: 'semanal' | 'mensal' | 'especial';
  dayOfWeek: string; // '0' = Dom, '1' = Seg, ..., '6' = Sáb
  weekOfMonth: string[]; // ['1']..['5']
  infoFrequencia: string;
  specificDate: string;
  date: string;
  selectedDates: string[];
  startTime: string;
  endTime: string;
  entryLimit: string;
  time: string;
  priceAdvance: number;
  priceDoor: number;
  promo: string;
  desafio: string;
  dressCode?: string;
  interativosCount: number;
  interativosSchedule: string;
  estimatedAudience: number;
  color: string;
  colorName: string;
  theme: string;
  profileGroup: string;
  clubeDosCuecas?: boolean;
  imageUrl: string;
  socialShareImage: string;
  description: string;
  highlight: string;
  audience: string;
  publico: string;
  hashtags: string;
  tags: string;
  dateTags: Record<string, string>;
}

/**
 * Mantido por compatibilidade — no Hunter Club não existe selo Clube dos Cuecas.
 */
export function isClubeDosCuecasEvent(_evOrDay?: any, _fallbackDate?: Date | string | null): boolean {
  return false;
}

export const OFFICIAL_EVENT_GRADIENT =
  'linear-gradient(135deg, #A855F7 0%, #FF0080 55%, #F97316 100%)';

export const OFFICIAL_EVENT_TINT_GRADIENT =
  'linear-gradient(135deg, rgba(168, 85, 247, 0.36) 0%, rgba(255, 0, 128, 0.38) 55%, rgba(249, 115, 22, 0.38) 100%)';

export const OFFICIAL_EVENT_COLOR = '#F50080';

/**
 * Cores oficiais dos eventos fixos HOTBAR do Hunter Club (0=Dom..6=Sáb):
 * QUINTA (4): #A855F7 — Lilás elétrico (HOTBAR CLIMAX)
 * SEXTA  (5): #EAB308 — Âmbar intenso  (HOTBAR NAKED)
 * SÁBADO (6): #FF0080 — Rosa neon      (HOTBAR FETICHE)
 * DOMINGO(0): #F97316 — Laranja vibrante (HOTBAR MATCH)
 * SEG/TER/QUA: FECHADO
 */
export const OFFICIAL_DAY_EVENT_COLORS: Record<
  number,
  { hex: string; label: string; categoryLabel: string; profile: string; theme: string }
> = {
  1: { hex: '#4b5563', label: 'Fechado', categoryLabel: 'Fechado', profile: 'Fechado', theme: 'Fechado' },
  2: { hex: '#4b5563', label: 'Fechado', categoryLabel: 'Fechado', profile: 'Fechado', theme: 'Fechado' },
  3: { hex: '#4b5563', label: 'Fechado', categoryLabel: 'Fechado', profile: 'Fechado', theme: 'Fechado' },
  4: { hex: '#A855F7', label: 'Lilás elétrico', categoryLabel: 'HOTBAR CLIMAX', profile: 'Executivos & Maduros', theme: 'After Work' },
  5: { hex: '#EAB308', label: 'Âmbar intenso', categoryLabel: 'HOTBAR NAKED', profile: 'Naturismo & Body Positive', theme: 'Naturismo' },
  6: { hex: '#FF0080', label: 'Rosa neon', categoryLabel: 'HOTBAR FETICHE', profile: 'Cultura Fetichista', theme: 'Fetiche' },
  0: { hex: '#F97316', label: 'Laranja vibrante', categoryLabel: 'HOTBAR MATCH', profile: 'Conexões Reais', theme: 'Match & Cruising' },
};

export const OFFICIAL_DAY_ESTIMATED_AUDIENCE: Record<number, number> = {
  1: 0,
  2: 0,
  3: 0,
  4: 90,
  5: 130,
  6: 160,
  0: 120,
};

export function getOfficialEventColor(
  dayOfWeek?: string | number | null,
  fallbackDate?: Date | string | null,
  customColor?: string
): string {
  if (customColor && /^#[0-9a-f]{3,8}$/i.test(customColor.trim())) {
    const trimmed = customColor.trim().toLowerCase();
    if (trimmed !== '#3b4cff') {
      return customColor.trim();
    }
  }

  let dow: number | null = null;
  if (dayOfWeek !== undefined && dayOfWeek !== null && String(dayOfWeek).trim() !== '') {
    const parsed = Number(dayOfWeek);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed <= 6) {
      dow = parsed;
    }
  }

  if (dow === null && fallbackDate) {
    const dt =
      fallbackDate instanceof Date
        ? fallbackDate
        : new Date(
            String(fallbackDate).includes('T')
              ? String(fallbackDate)
              : `${String(fallbackDate)}T12:00:00`
          );
    if (!Number.isNaN(dt.getTime())) {
      dow = dt.getDay();
    }
  }

  if (dow !== null && OFFICIAL_DAY_EVENT_COLORS[dow]) {
    return OFFICIAL_DAY_EVENT_COLORS[dow].hex;
  }

  return OFFICIAL_EVENT_COLOR;
}

export function getInterativosWindowForDay(dayOfWeek: number): {
  isOpen: boolean;
  label: string;
  startHour: string;
  endHour: string;
  count: number;
  summary: string;
} {
  if ([4, 5, 6, 0].includes(dayOfWeek)) {
    return {
      isOpen: true,
      label: '18h às 22h',
      startHour: '18:00',
      endHour: '22:00',
      count: 2,
      summary: 'DJs & Interativos • 18h às 22h',
    };
  }
  return {
    isOpen: false,
    label: '',
    startHour: '',
    endHour: '',
    count: 0,
    summary: '',
  };
}

export const OFFICIAL_MASSAGES: OfficialMassageItem[] = [];

/**
 * Funcionamento oficial do Hunter Club:
 * Quinta a Domingo: 17h às 22h (HOTBAR — R$ 25 site | R$ 35 balcão) + Festas Parceiras 22h às 05h
 * (Segunda, Terça e Quarta-feira: FECHADO)
 */
export const OFFICIAL_OPERATION_DAYS: OfficialOperationDay[] = [
  {
    day: 'QUINTA',
    dayInt: 4,
    eventTitle: '🍻 HOTBAR CLIMAX',
    color: '#A855F7',
    themeLabel: 'HOTBAR • Subsolo',
    profileLabel: 'After Work & Cruising',
    estimatedAudience: 90,
    openText: '17H - 22H',
    entryLimitText: 'Festas Parceiras: 22h às 05h',
    priceAdv: 'R$ 25,00',
    priceDoor: 'R$ 35,00',
    promo: 'Primeira Hora (17h às 19h): R$ 15 + 1 drink',
    interativosHours: '',
    interativosCount: 0,
  },
  {
    day: 'SEXTA',
    dayInt: 5,
    eventTitle: '🔥 HOTBAR NAKED',
    color: '#EAB308',
    themeLabel: 'HOTBAR • Subsolo',
    profileLabel: 'Naturismo Masculino',
    estimatedAudience: 130,
    openText: '17H - 22H',
    entryLimitText: 'Festas Parceiras: 22h às 05h',
    priceAdv: 'R$ 25,00',
    priceDoor: 'R$ 35,00',
    promo: 'Primeira Hora (17h às 19h): R$ 15 + 1 drink',
    interativosHours: '',
    interativosCount: 0,
  },
  {
    day: 'SÁBADO',
    dayInt: 6,
    eventTitle: '⛓️ HOTBAR FETICHE',
    color: '#FF0080',
    themeLabel: 'HOTBAR • Subsolo',
    profileLabel: 'Cultura Fetichista',
    estimatedAudience: 160,
    openText: '17H - 22H',
    entryLimitText: 'Festas Parceiras: 22h às 05h',
    priceAdv: 'R$ 25,00',
    priceDoor: 'R$ 35,00',
    promo: 'Primeira Hora (17h às 19h): R$ 15 + 1 drink',
    interativosHours: '',
    interativosCount: 0,
  },
  {
    day: 'DOMINGO',
    dayInt: 0,
    eventTitle: '😈 HOTBAR MATCH',
    color: '#F97316',
    themeLabel: 'HOTBAR • Subsolo',
    profileLabel: 'Conexões Reais',
    estimatedAudience: 120,
    openText: '17H - 22H',
    entryLimitText: 'Festas Parceiras: 22h às 05h',
    priceAdv: 'R$ 25,00',
    priceDoor: 'R$ 35,00',
    promo: 'Primeira Hora (17h às 19h): R$ 15 + 1 drink',
    interativosHours: '',
    interativosCount: 0,
  },
];

/**
 * Hunter Club funciona de Quinta a Domingo (Segunda, Terça e Quarta fechados).
 */
export const OFFICIAL_RADAR_CLOSED_DAYS: Record<number, boolean> = {
  0: false, // Domingo: 17h às 22h
  1: true,  // Segunda: FECHADO
  2: true,  // Terça: FECHADO
  3: true,  // Quarta: FECHADO
  4: false, // Quinta: 17h às 22h
  5: false, // Sexta: 17h às 22h
  6: false, // Sábado: 17h às 22h
};

export function shortenRadarVibe(vibe?: string, pct?: number): string {
  const raw = String(vibe || '').trim();
  const numericPct = Number(pct);
  const clean = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B50}★✨🧖🌡️🎤🍺🔥👋🍻🐻⭐🎧💥]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (clean && clean.length <= 22 && !clean.includes('•') && !clean.includes('R$')) {
    return clean;
  }

  if (!Number.isNaN(numericPct)) {
    if (numericPct >= 92) return 'Casa bombando';
    if (numericPct >= 75) return 'Agora é a hora';
    if (numericPct >= 55) return 'Está quente';
    if (numericPct >= 35) return 'Esquentando';
    return 'Primeira Hora';
  }

  return 'Está quente';
}

const RADAR_HOTBAR: OfficialRadarSlot[] = [
  { time: '17h', start_time: '17:00', end_time: '18:00', val: 17, lotacao: 30, pct: 32, vibe: 'Primeira Hora' },
  { time: '18h', start_time: '18:00', end_time: '19:00', val: 18, lotacao: 55, pct: 58, vibe: 'Primeira Hora' },
  { time: '19h', start_time: '19:00', end_time: '20:00', val: 19, lotacao: 85, pct: 82, vibe: 'Está quente' },
  { time: '20h', start_time: '20:00', end_time: '21:00', val: 20, lotacao: 110, pct: 100, vibe: 'Auge HOTBAR' },
  { time: '21h', start_time: '21:00', end_time: '22:00', val: 21, lotacao: 90, pct: 86, vibe: 'Reta final' },
];

export const OFFICIAL_RADAR_SCHEDULE: Record<number, OfficialRadarSlot[]> = {
  0: RADAR_HOTBAR,
  1: [],
  2: [],
  3: [],
  4: RADAR_HOTBAR,
  5: RADAR_HOTBAR,
  6: RADAR_HOTBAR,
};

export const OFFICIAL_CLOSED_HOLIDAY_MD = new Set(['12-24', '12-25', '01-01']);

export function isOfficialClosedHolidayDate(ymd: string): boolean {
  if (!ymd || typeof ymd !== 'string') return false;
  const clean = ymd.trim().slice(0, 10);
  const md = clean.slice(5, 10); // MM-DD
  return OFFICIAL_CLOSED_HOLIDAY_MD.has(md);
}

/**
 * Gera todas as ocorrências (YYYY-MM-DD) de um dia da semana para os próximos 6 meses.
 */
function buildRecurringDates(dayOfWeek: number, onlySecondAndLast?: boolean): string[] {
  const now = new Date();
  const startYear = now.getFullYear();
  const startMonth = now.getMonth();
  const dates: string[] = [];

  for (let offset = -1; offset <= 6; offset++) {
    const dtMonth = new Date(startYear, startMonth + offset, 1, 12, 0, 0);
    const y = dtMonth.getFullYear();
    const m = dtMonth.getMonth();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const matchingDays: number[] = [];

    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(y, m, d, 12, 0, 0);
      if (dt.getDay() === dayOfWeek) {
        matchingDays.push(d);
      }
    }

    const chosen = onlySecondAndLast
      ? Array.from(new Set([matchingDays[1], matchingDays[matchingDays.length - 1]].filter(Boolean)))
      : matchingDays;

    for (const d of chosen) {
      const ymd = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      if (!isOfficialClosedHolidayDate(ymd)) {
        dates.push(ymd);
      }
    }
  }
  return dates;
}

/**
 * Programação Oficial do Hunter Club:
 * - 4 Eventos Fixos Semanais HOTBAR (Quinta a Domingo, 17h às 22h, Subsolo, R$ 25 site / R$ 35 balcão)
 * - Eventos Parceiros / Terceirizados (22h às 05h, Hangar, 3 Lotes: R$ 70 / R$ 80 / R$ 90)
 */
export const OFFICIAL_EVENTS: OfficialEventTemplate[] = (() => {
  const thuDates = buildRecurringDates(4);
  const friDates = buildRecurringDates(5);
  const satDates = buildRecurringDates(6);
  const sunDates = buildRecurringDates(0);

  const partnerThuDates = buildRecurringDates(4, true);

  return [
    // 1. TODA QUINTA — HOTBAR CLIMAX (#A855F7)
    {
      id: 'hunter-hotbar-climax',
      title: 'HOTBAR CLIMAX',
      emoji: '🍻',
      category: 'HOTBAR',
      isPartnerEvent: false,
      ambiente: 'SUBSOLO — ANDAR INFERIOR',
      frequencyType: 'semanal',
      dayOfWeek: '4',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Toda Quinta-Feira',
      specificDate: '',
      date: thuDates[0] || '2026-12-17',
      selectedDates: thuDates,
      startTime: '17:00',
      endTime: '22:00',
      entryLimit: '',
      time: '17:00 às 22:00',
      priceAdvance: 25,
      priceDoor: 35,
      promo: 'Primeira Hora (17h às 19h): R$ 15 na entrada com 1 drink incluso',
      desafio: '',
      dressCode: '',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 90,
      color: '#A855F7',
      colorName: 'Lilás elétrico',
      theme: 'After Work & Cruising',
      profileGroup: 'Executivos & Maduros',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.clubBarMen,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.clubBarMen,
      description:
        'Uma pausa na rotina para quem quer deixar o expediente para trás e aproveitar o melhor da convivência masculina. O HOTBAR CLIMAX reúne música, boas bebidas, novas conexões e uma atmosfera descontraída no coração de São Paulo. Um encontro para homens de diferentes estilos que valorizam liberdade, discrição e autenticidade.',
      highlight: 'Happy hour masculino, socialização e encontros após o expediente.',
      audience: 'Executivos, trabalhadores, homens maduros, discretos e frequentadores de diferentes perfis.',
      publico: 'Executivos, trabalhadores, homens maduros, discretos e frequentadores de diferentes perfis.',
      hashtags: '#AfterWork #Daddy #Mature #Cruising #HappyHour #HotbarClimax',
      tags: '#AfterWork #Daddy #Mature #Cruising #HappyHour #HotbarClimax',
      dateTags: {},
    },

    // 2. TODA SEXTA — HOTBAR NAKED (#EAB308)
    {
      id: 'hunter-hotbar-naked',
      title: 'HOTBAR NAKED',
      emoji: '🔥',
      category: 'HOTBAR',
      isPartnerEvent: false,
      ambiente: 'SUBSOLO — ANDAR INFERIOR',
      frequencyType: 'semanal',
      dayOfWeek: '5',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Toda Sexta-Feira',
      specificDate: '',
      date: friDates[0] || '2026-12-18',
      selectedDates: friDates,
      startTime: '17:00',
      endTime: '22:00',
      entryLimit: '',
      time: '17:00 às 22:00',
      priceAdvance: 25,
      priceDoor: 35,
      promo: 'Primeira Hora (17h às 19h): R$ 15 na entrada com 1 drink incluso',
      desafio: '',
      dressCode: 'Nu, cueca ou jockstrap — proposta temática.',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 130,
      color: '#EAB308',
      colorName: 'Âmbar intenso',
      theme: 'Naturismo Masculino',
      profileGroup: 'Naturistas & Body Positive',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.subsoloCruising,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.subsoloCruising,
      description:
        'Uma sexta-feira dedicada à liberdade dos corpos, à autenticidade masculina e à cultura naturista. O HOTBAR NAKED valoriza diferentes biotipos, estilos e personalidades em uma atmosfera intimista, descontraída e sem julgamentos, onde o respeito e a liberdade de expressão fazem parte da experiência.',
      highlight: 'Cultura naturista masculina e liberdade de expressão corporal.',
      audience: 'Naturistas, admiradores da estética masculina e frequentadores de diferentes idades e biotipos.',
      publico: 'Naturistas, admiradores da estética masculina e frequentadores de diferentes idades e biotipos.',
      hashtags: '#Naked #Naturismo #Underwear #Jockstrap #BodyPositive #HotbarNaked',
      tags: '#Naked #Naturismo #Underwear #Jockstrap #BodyPositive #HotbarNaked',
      dateTags: {},
    },

    // 3. TODO SÁBADO — HOTBAR FETICHE (#FF0080)
    {
      id: 'hunter-hotbar-fetiche',
      title: 'HOTBAR FETICHE',
      emoji: '⛓️',
      category: 'HOTBAR',
      isPartnerEvent: false,
      ambiente: 'SUBSOLO — ANDAR INFERIOR',
      frequencyType: 'semanal',
      dayOfWeek: '6',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Todo Sábado',
      specificDate: '',
      date: satDates[0] || '2026-12-19',
      selectedDates: satDates,
      startTime: '17:00',
      endTime: '22:00',
      entryLimit: '',
      time: '17:00 às 22:00',
      priceAdvance: 25,
      priceDoor: 35,
      promo: 'Primeira Hora (17h às 19h): R$ 15 na entrada com 1 drink incluso',
      desafio: '',
      dressCode: 'Acessórios e vestimentas temáticas sugeridos.',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 160,
      color: '#FF0080',
      colorName: 'Rosa neon',
      theme: 'Cultura Fetichista',
      profileGroup: 'Fetichistas & Leathermen',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.fetishNeonClub,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.fetishNeonClub,
      description:
        'O sábado é dedicado à personalidade, à liberdade e às diferentes expressões da cultura fetichista masculina. O HOTBAR FETICHE reúne admiradores de couro, arreios, botas, acessórios e diferentes estilos em uma atmosfera urbana, alternativa e provocante, sempre pautada pelo respeito e pelo consentimento.',
      highlight: 'Encontro da comunidade fetichista e valorização de suas diferentes estéticas.',
      audience: 'Fetichistas, leathermen, admiradores de acessórios e curiosos sobre a cultura fetichista.',
      publico: 'Fetichistas, leathermen, admiradores de acessórios e curiosos sobre a cultura fetichista.',
      hashtags: '#Fetish #Leather #Harness #Gear #Rubber #HotbarFetiche',
      tags: '#Fetish #Leather #Harness #Gear #Rubber #HotbarFetiche',
      dateTags: {},
    },

    // 4. TODO DOMINGO — HOTBAR MATCH (#F97316)
    {
      id: 'hunter-hotbar-match',
      title: 'HOTBAR MATCH',
      emoji: '😈',
      category: 'HOTBAR',
      isPartnerEvent: false,
      ambiente: 'SUBSOLO — ANDAR INFERIOR',
      frequencyType: 'semanal',
      dayOfWeek: '0',
      weekOfMonth: ['1', '2', '3', '4', '5'],
      infoFrequencia: 'Todo Domingo',
      specificDate: '',
      date: sunDates[0] || '2026-12-20',
      selectedDates: sunDates,
      startTime: '17:00',
      endTime: '22:00',
      entryLimit: '',
      time: '17:00 às 22:00',
      priceAdvance: 25,
      priceDoor: 35,
      promo: 'Primeira Hora (17h às 19h): R$ 15 na entrada com 1 drink incluso',
      desafio: '',
      dressCode: '',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 120,
      color: '#F97316',
      colorName: 'Laranja vibrante',
      theme: 'Conexões Reais',
      profileGroup: 'Solteiros, Casais & Amigos',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.menClubbingNeon,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.menClubbingNeon,
      description:
        'Chega de passar o domingo deslizando a tela do celular. O HOTBAR MATCH é dedicado às conexões reais, aos encontros espontâneos e à diversão fora dos aplicativos. Uma programação descontraída para conhecer novas pessoas, reunir amigos e encerrar o fim de semana em um ambiente exclusivamente masculino.',
      highlight: 'Encontros e socialização fora dos aplicativos.',
      audience: 'Solteiros, casais, grupos de amigos e homens interessados em conhecer novas pessoas.',
      publico: 'Solteiros, casais, grupos de amigos e homens interessados em conhecer novas pessoas.',
      hashtags: '#Match #Dating #Cruising #GaySP #ConexoesReais #HotbarMatch',
      tags: '#Match #Dating #Cruising #GaySP #ConexoesReais #HotbarMatch',
      dateTags: {},
    },

    // 5. SEXTA 18/12/2026 — BRUTUS DE NATAL (Festa Parceira • 22h às 05h)
    {
      id: 'hunter-parceira-brutus-natal-2026',
      title: 'BRUTUS DE NATAL',
      emoji: '🎄',
      category: 'FESTAS PARCEIRAS',
      isPartnerEvent: true,
      ambiente: 'HANGAR — ANDAR SUPERIOR',
      produtor: 'Brutus Party',
      partnerInstagram: '@brutusparty',
      partnerTwitter: '',
      lotes: [
        { number: 1, name: '1º Lote', price: 70, limit: 20, sold: 0 },
        { number: 2, name: '2º Lote', price: 80, limit: 20, sold: 0 },
        { number: 3, name: '3º Lote', price: 90, limit: null, sold: 0 },
      ],
      autoAdvanceOnSoldOut: false,
      frequencyType: 'especial',
      dayOfWeek: '5',
      weekOfMonth: ['3'],
      infoFrequencia: 'Sexta-Feira • 18/12/2026 • Evento em Parceria',
      specificDate: '2026-12-18',
      date: '2026-12-18',
      selectedDates: ['2026-12-18'],
      startTime: '22:00',
      endTime: '05:00',
      entryLimit: '',
      time: '22:00 às 05:00',
      priceAdvance: 70,
      priceDoor: 100,
      promo: 'DJs: Bispo, Oscar Bueno, Vini Rocha e Lenny',
      desafio: '',
      dressCode: 'Especial de Natal • Classificação +18',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 200,
      color: '#F50080',
      colorName: 'Rosa Hunter',
      theme: 'Música eletrônica • Especial de Natal',
      profileGroup: 'Evento em Parceria • Lotes',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.partnerPartyStage,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.partnerPartyStage,
      description:
        'A Brutus retorna ao Hunter Club para celebrar sua última edição de 2026. Uma noite especial de Natal que reúne música eletrônica, diversidade, liberdade de expressão e a irreverência que caracteriza a festa na cena paulistana. DJs: Bispo, Oscar Bueno, Vini Rocha e Lenny.',
      highlight: 'Edição especial de encerramento do ano, com DJs residentes e convidados (Bispo, Oscar Bueno, Vini Rocha e Lenny).',
      audience: 'Comunidade LGBTQIA+ adulta (+18) e apreciadores da música eletrônica.',
      publico: 'Comunidade LGBTQIA+ adulta (+18) e apreciadores da música eletrônica.',
      hashtags: '#BrutusParty #BrutusDeNatal #HunterClub #MusicaEletronica #NoitePaulistana',
      tags: '#BrutusParty #BrutusDeNatal #HunterClub #MusicaEletronica #NoitePaulistana',
      dateTags: { '2026-12-18': 'PARCERIA • NATAL' },
    },

    // 6. SÁBADO 19/12/2026 — GENTLEMEN'S (Festa Parceira • 22h às 05h)
    {
      id: 'hunter-parceira-gntlemans-hohohotxxx-2026',
      title: "GENTLEMEN'S",
      emoji: '🎅',
      category: 'FESTAS PARCEIRAS',
      isPartnerEvent: true,
      ambiente: 'HANGAR — ANDAR SUPERIOR',
      produtor: 'Godoy e Xoroder',
      partnerInstagram: '',
      partnerTwitter: '',
      lotes: [
        { number: 1, name: '1º Lote', price: 70, limit: 20, sold: 0 },
        { number: 2, name: '2º Lote', price: 80, limit: 20, sold: 0 },
        { number: 3, name: '3º Lote', price: 90, limit: null, sold: 0 },
      ],
      autoAdvanceOnSoldOut: false,
      frequencyType: 'especial',
      dayOfWeek: '6',
      weekOfMonth: ['3'],
      infoFrequencia: 'Sábado • 19/12/2026 • Evento em Parceria',
      specificDate: '2026-12-19',
      date: '2026-12-19',
      selectedDates: ['2026-12-19'],
      startTime: '22:00',
      endTime: '05:00',
      entryLimit: '',
      time: '22:00 às 05:00',
      priceAdvance: 70,
      priceDoor: 100,
      promo: 'DJs, artistas e apresentações especiais',
      desafio: '',
      dressCode: 'Especial de Natal • Segunda edição • +18',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 220,
      color: '#FF0080',
      colorName: 'Rosa neon',
      theme: 'Especial de Natal • Segunda edição',
      profileGroup: 'Evento em Parceria • Lotes',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.hangarDancefloor,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.hangarDancefloor,
      description:
        "A GNTLEMAN'S retorna para sua segunda edição, celebrando o Natal com música, personalidade e entretenimento masculino. Uma festa que combina pista de dança, apresentações artísticas e uma atmosfera sofisticada, convidando cada participante a aproveitar a noite do seu próprio jeito.",
      highlight: 'Segunda edição da festa, com programação, DJs, artistas e apresentações especiais.',
      audience: 'Exclusivo para homens cis e trans (+18).',
      publico: 'Exclusivo para homens cis e trans (+18).',
      hashtags: '#Gntlemans #HohoHotxxx #HunterClub #FestaDeNatal #NoiteGaySP',
      tags: '#Gntlemans #HohoHotxxx #HunterClub #FestaDeNatal #NoiteGaySP',
      dateTags: { '2026-12-19': 'PARCERIA • 2ª EDIÇÃO' },
    },

    // 7. QUINTA 31/12/2026 — MUCHACHOS OLIMPO 18+ (Réveillon 2027 • Open Bar)
    {
      id: 'hunter-parceira-muchachos-olimpo-2026',
      title: 'MUCHACHOS OLIMPO 18+',
      emoji: '🥂',
      category: 'FESTAS PARCEIRAS',
      isPartnerEvent: true,
      ambiente: 'HANGAR — ANDAR SUPERIOR',
      produtor: 'Hunter Club e Muchachos Party (em parceria com HotBar) • Apoio: Grupo Corre Linha',
      partnerInstagram: '',
      partnerTwitter: '',
      lotes: DEFAULT_PARTNER_LOTS,
      autoAdvanceOnSoldOut: false,
      frequencyType: 'especial',
      dayOfWeek: '4',
      weekOfMonth: ['5'],
      infoFrequencia: 'Quinta-Feira • 31/12/2026 • Especial de Réveillon 2027',
      specificDate: '2026-12-31',
      date: '2026-12-31',
      selectedDates: ['2026-12-31'],
      startTime: '22:00',
      endTime: '05:00',
      entryLimit: '',
      time: '22:00 às 05:00',
      priceAdvance: 70,
      priceDoor: 100,
      promo: 'Open bar incluso em todas as categorias de ingresso • Tribal House',
      desafio: '',
      dressCode: 'Especial de Réveillon 2027 • Inspirado na Mitologia Grega • +18',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 300,
      color: '#A855F7',
      colorName: 'Lilás elétrico',
      theme: 'Especial de Réveillon 2027 • Tribal House',
      profileGroup: 'Evento em Parceria • Open Bar',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.neonCrowdMen,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.neonCrowdMen,
      description:
        'Inspirada na mitologia grega, a edição Olimpo transforma a chegada de 2027 em uma celebração dedicada à música, à liberdade e à diversidade. Uma noite especial de Réveillon com Tribal House, DJs, atrações temáticas e open bar incluso em todas as modalidades de ingresso. Produção: Hunter Club e Muchachos Party, em parceria com HotBar. Apoio: Grupo Corre Linha.',
      highlight: 'Celebração de Réveillon 2027 inspirada no universo dos deuses gregos com Open Bar incluso.',
      audience: 'Frequentadores adultos (+18) da comunidade LGBTQIA+ e apreciadores da música eletrônica.',
      publico: 'Frequentadores adultos (+18) da comunidade LGBTQIA+ e apreciadores da música eletrônica.',
      hashtags: '#Muchachos #HotBar #Olimpo #Reveillon2027 #HunterClub #ReveillonSP',
      tags: '#Muchachos #HotBar #Olimpo #Reveillon2027 #HunterClub #ReveillonSP',
      dateTags: { '2026-12-31': 'PARCERIA • RÉVEILLON' },
    },

    // 8. FESTA PARCEIRA RECORRENTE — THE MANS (2ª e última quinta, exceto 31/12 que tem Olimpo)
    {
      id: 'hunter-parceira-the-mans',
      title: 'THE MANS',
      emoji: '⚡',
      category: 'FESTAS PARCEIRAS',
      isPartnerEvent: true,
      ambiente: 'HANGAR — ANDAR SUPERIOR',
      produtor: 'Produtor Parceiro',
      partnerInstagram: '',
      partnerTwitter: '',
      lotes: DEFAULT_PARTNER_LOTS,
      autoAdvanceOnSoldOut: false,
      frequencyType: 'mensal',
      dayOfWeek: '4',
      weekOfMonth: ['2', '4', '5'],
      infoFrequencia: '2ª e Última Quinta-Feira • 22h às 05h',
      specificDate: '',
      date: partnerThuDates[0] || '2026-12-17',
      selectedDates: partnerThuDates.filter((d) => d !== '2026-12-31'),
      startTime: '22:00',
      endTime: '05:00',
      entryLimit: '',
      time: '22:00 às 05:00',
      priceAdvance: 70,
      priceDoor: 100,
      promo: '',
      desafio: '',
      dressCode: 'Consulte a produção oficial do evento.',
      interativosCount: 0,
      interativosSchedule: '',
      estimatedAudience: 180,
      color: '#F50080',
      colorName: 'Vermelho neon',
      theme: 'Festa Parceira • 22h às 05h',
      profileGroup: 'Festa Parceira (Ingressos por Lote)',
      imageUrl: STOCK_NIGHTCLUB_MEN_IMAGES.partnerPartyStage,
      socialShareImage: STOCK_NIGHTCLUB_MEN_IMAGES.partnerPartyStage,
      description:
        'Programação noturna de Festas Parceiras no Hangar do Hunter Club, das 22h às 05h. Ingressos independentes da programação HOTBAR, comercializados em 3 lotes progressivos (1º lote R$ 70, 2º lote R$ 80, 3º lote R$ 90 e portaria R$ 100).',
      highlight: 'Festa parceira noturna no Hangar (22h às 05h) com venda de ingressos por lotes.',
      audience: 'Público adulto (+18) em busca de pista, DJs e experiências noturnas no Centro de São Paulo.',
      publico: 'Público adulto (+18) • Festa Parceira',
      hashtags: '#TheMans #FestasParceiras #HunterClub #Hangar #SaoPaulo',
      tags: '#TheMans #FestasParceiras #HunterClub #Hangar',
      dateTags: {},
    },
  ];
})();

export function normalizeEventDotEmoji(rawEmoji?: string, dayOfWeek?: string | number | null): string {
  const trimmed = String(rawEmoji || '').trim();
  if (trimmed) return trimmed;
  const dow = Number(dayOfWeek);
  if (dow === 4) return '🍻';
  if (dow === 5) return '🔥';
  if (dow === 6) return '⛓️';
  if (dow === 0) return '😈';
  return '⚡';
}

export function normalizeEventPricingCopy(text?: string): string {
  if (typeof text !== 'string') return '';
  return text
    .replace(/até as 18h/gi, 'pelo site')
    .replace(/após as 18h/gi, 'no balcão')
    .replace(/até 18h/gi, 'pelo site')
    .replace(/após 18h/gi, 'no balcão');
}

export const OFFICIAL_DAY_REAL_PHOTOS: Record<number, string> = {
  1: STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner,
  2: STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner,
  3: STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner,
  4: STOCK_NIGHTCLUB_MEN_IMAGES.clubBarMen,
  5: STOCK_NIGHTCLUB_MEN_IMAGES.subsoloCruising,
  6: STOCK_NIGHTCLUB_MEN_IMAGES.fetishNeonClub,
  0: STOCK_NIGHTCLUB_MEN_IMAGES.menClubbingNeon,
};

const LEGACY_EVENT_IMAGE_MARKERS = [
  'static.wixstatic.com',
  'rgbarclub',
  'upgradeclub',
  'upgrade-club',
  'clubesoho',
  'wix_17',
  '/drive/',
  '/images/evento',
];

export function isLegacyOrNonClubEventImage(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return LEGACY_EVENT_IMAGE_MARKERS.some((marker) => lower.includes(marker));
}

export function resolveOfficialEventImage(
  rawUrl?: string | null,
  dayOfWeek?: string | number | null,
  fallbackUrl?: string | null
): string {
  if (rawUrl && typeof rawUrl === 'string' && !isLegacyOrNonClubEventImage(rawUrl)) {
    return rawUrl.trim();
  }
  const parsedDow =
    dayOfWeek !== undefined && dayOfWeek !== null && String(dayOfWeek).trim() !== ''
      ? Number(dayOfWeek)
      : NaN;
  if (!Number.isNaN(parsedDow) && OFFICIAL_DAY_REAL_PHOTOS[parsedDow]) {
    return OFFICIAL_DAY_REAL_PHOTOS[parsedDow];
  }
  if (fallbackUrl && typeof fallbackUrl === 'string' && !isLegacyOrNonClubEventImage(fallbackUrl)) {
    return fallbackUrl.trim();
  }
  return STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner;
}

export function resolveEventsWithOfficialFallback(dbEvents: any[]): any[] {
  const realEvents = (Array.isArray(dbEvents) ? dbEvents : []).filter(
    (ev) => ev && ev.id !== '_init' && ev.id !== '_schema_init' && ev.title
  );
  const base = realEvents.length > 0 ? realEvents : OFFICIAL_EVENTS;
  return base.map((ev) => {
    const officialMatch = OFFICIAL_EVENTS.find(
      (o) =>
        o.id === ev.id ||
        (String(o.title || '').toLowerCase() === String(ev.title || '').toLowerCase())
    );
    const resolvedDow = ev.dayOfWeek ?? officialMatch?.dayOfWeek;
    const resolvedImage = resolveOfficialEventImage(
      ev.imageUrl,
      resolvedDow,
      officialMatch?.imageUrl
    );
    const resolvedShare = resolveOfficialEventImage(
      ev.socialShareImage,
      resolvedDow,
      officialMatch?.socialShareImage || resolvedImage
    );
    const cleanedDateImages: Record<string, string> = {};
    if (ev.dateImages && typeof ev.dateImages === 'object') {
      for (const [k, v] of Object.entries(ev.dateImages)) {
        if (typeof v === 'string' && !isLegacyOrNonClubEventImage(v)) {
          cleanedDateImages[k] = v.trim();
        }
      }
    }

    return {
      ...ev,
      emoji: normalizeEventDotEmoji(ev.emoji, resolvedDow),
      description: typeof ev.description === 'string' ? normalizeEventPricingCopy(ev.description) : ev.description,
      promo: typeof ev.promo === 'string' ? normalizeEventPricingCopy(ev.promo) : (officialMatch?.promo || ''),
      imageUrl: resolvedImage,
      socialShareImage: resolvedShare,
      dateImages: cleanedDateImages,
      clubeDosCuecas: false,
      color: getOfficialEventColor(ev.dayOfWeek, ev.date || ev.specificDate, ev.color),
    };
  });
}
