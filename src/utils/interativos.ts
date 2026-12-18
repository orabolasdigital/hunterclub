import { sanitizeImageUrl } from './imageUtils';
import { getOfficialEventColor } from '../data/officialSchedule';
import { BRAND_LOGOS, DJ_MEDIA_ASSETS } from '../data/assets';

export type InterativoPosicao = 'Ativo' | 'Passivo' | 'Versátil' | '';

export type InterativoStatus = 'aprovado' | 'pendente' | 'recusado';

export type InterativoTipo = 'interativo' | 'dj';

export interface Interativo {
  id: string;
  nome: string;
  apelido: string;
  tipo?: InterativoTipo;
  fotoUrl: string;
  whatsapp?: string;
  email?: string;
  twitter?: string;
  instagram?: string;
  miniBio?: string;
  altura?: string;
  peso?: string;
  posicao?: InterativoPosicao;
  fetichesHashtags?: string;
  ativo?: boolean;
  status?: InterativoStatus;
  origem?: 'admin' | 'inscricao_site';
  createdAt?: string | number;
  updatedAt?: string | number;
}

export const OFFICIAL_SOHO_DJS: Interativo[] = [
  {
    id: 'dj_nicolas',
    nome: 'DJ Nicolas',
    apelido: 'DJ Nicolas',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.nicolas.primary,
    instagram: '@djnicolasmagalhaes',
    miniBio: 'DJ convidado da cena eletrônica de São Paulo no Hunter Club.',
    fetichesHashtags: '#DJ #ClubeSoho #Brasilia #Balada',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
  {
    id: 'dj_bach',
    nome: 'DJ Bach',
    apelido: 'DJ Bach',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.bach.primary,
    instagram: '@felipebach',
    miniBio: 'DJ convidado com sets envolventes nas noites do Hunter Club.',
    fetichesHashtags: '#DJ #ClubeSoho #Brasilia #Balada',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
  {
    id: 'dj_guto',
    nome: 'DJ Guto',
    apelido: 'DJ Guto',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.guto.primary,
    instagram: '@djguto_dance',
    miniBio: 'DJ de dance e tribal animando as pistas do Hunter Club.',
    fetichesHashtags: '#DJ #ClubeSoho #Dance #Brasilia',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
  {
    id: 'dj_jr_k',
    nome: 'DJ Jr. K',
    apelido: 'DJ Jr. K',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.juniork.primary,
    instagram: '@dj_juniork',
    miniBio: 'DJ convidado comandando o som nas festas do Hunter Club.',
    fetichesHashtags: '#DJ #ClubeSoho #Brasilia #Balada',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
  {
    id: 'dj_robi',
    nome: 'DJ Robi',
    apelido: 'DJ Robi',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.robi.primary,
    instagram: '@djrobibsb',
    miniBio: 'DJ de São Paulo presente nas edições do Clube dos Cuecas e Domingayra.',
    fetichesHashtags: '#DJ #ClubeSoho #BSB #Balada',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
  {
    id: 'dj_lucas',
    nome: 'DJ Lucas',
    apelido: 'DJ Lucas',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.lucas.primary,
    instagram: '@dj.lucasantun',
    miniBio: 'DJ convidado trazendo muita energia nas noites do Hunter Club.',
    fetichesHashtags: '#DJ #ClubeSoho #Brasilia #Balada',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
  {
    id: 'dj_itallo',
    nome: 'DJ Itállo',
    apelido: 'DJ Itállo',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.itallo.primary,
    instagram: '@itallodawson',
    miniBio: 'DJ convidado com sets marcantes no Hunter Club São Paulo.',
    fetichesHashtags: '#DJ #ClubeSoho #Brasilia #Balada',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
  {
    id: 'dj_ventture',
    nome: 'DJ Ventture',
    apelido: 'DJ Ventture',
    tipo: 'dj',
    fotoUrl: DJ_MEDIA_ASSETS.ventture.primary,
    instagram: '@djventureof',
    miniBio: 'DJ convidado animando a pista do Hunter Club em São Paulo.',
    fetichesHashtags: '#DJ #ClubeSoho #Brasilia #Balada',
    ativo: true,
    status: 'aprovado',
    origem: 'admin',
  },
];

export function isInterativoPublished(person?: Interativo | null): boolean {
  if (!person) return false;
  if (person.ativo === false) return false;
  if (person.status === 'pendente' || person.status === 'recusado') return false;
  return true;
}

export interface EventInterativoLink {
  id: string; // `${eventId}_${YYYY-MM-DD}`
  eventId: string;
  date: string; // YYYY-MM-DD
  eventTitle?: string;
  interativoIds: string[];
  updatedAt?: string | number;
}

export interface UpcomingEventOccurrence {
  key: string; // `${eventId}_${YYYY-MM-DD}`
  eventId: string;
  date: string; // YYYY-MM-DD
  dateObj: Date;
  dayLabel: string;
  formattedDate: string;
  title: string;
  emoji?: string;
  color: string;
  time: string;
  imageUrl: string;
  rawEvent: any;
}

export const MAX_INTERATIVOS_PER_EVENT = 4;

export function escapeHtml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getSafeExternalUrl(rawUrl?: string, platform?: 'twitter' | 'instagram'): string | null {
  const val = (rawUrl || '').trim();
  if (!val) return null;

  // Reject dangerous schemes
  if (/^(javascript|data|vbscript|file):/i.test(val)) return null;

  if (/^https?:\/\//i.test(val)) {
    try {
      const parsed = new URL(val);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
      return null;
    } catch {
      return null;
    }
  }

  // Handle plain @username or username
  const cleanHandle = val
    .replace(/^@+/, '')
    .replace(/^((www\.)?(twitter\.com|x\.com|instagram\.com)\/)/i, '')
    .split(/[/?#]/)[0]
    .trim();

  if (!cleanHandle) return null;
  if (platform === 'twitter') return `https://x.com/${encodeURIComponent(cleanHandle)}`;
  if (platform === 'instagram') return `https://instagram.com/${encodeURIComponent(cleanHandle)}`;
  return null;
}

export function extractSocialHandle(rawValue?: string): string {
  const val = (rawValue || '').trim();
  if (!val) return '';

  if (/^https?:\/\//i.test(val) || /(twitter\.com|x\.com|instagram\.com)/i.test(val)) {
    try {
      const withProto = /^https?:\/\//i.test(val) ? val : `https://${val}`;
      const u = new URL(withProto);
      const firstSegment = u.pathname.replace(/^\/+/, '').split('/')[0]?.replace(/^@+/, '').trim();
      if (firstSegment) return `@${firstSegment}`;
    } catch {
      // fallback below
    }
  }

  const cleaned = val
    .replace(/^@+/, '')
    .split(/[/?#\s]/)[0]
    .trim();

  return cleaned ? `@${cleaned}` : '';
}

export interface SocialDisplayInfo {
  platform: 'twitter' | 'instagram' | null;
  handle: string;
  url: string | null;
}

/**
 * Prioriza Twitter (@handle). Caso não tenha Twitter preenchido, faz fallback para Instagram.
 */
export function getInterativoSocialDisplay(person: Pick<Interativo, 'twitter' | 'instagram'>): SocialDisplayInfo {
  const twitterHandle = extractSocialHandle(person.twitter);
  if (twitterHandle) {
    return {
      platform: 'twitter',
      handle: twitterHandle,
      url: getSafeExternalUrl(person.twitter, 'twitter'),
    };
  }

  const instagramHandle = extractSocialHandle(person.instagram);
  if (instagramHandle) {
    return {
      platform: 'instagram',
      handle: instagramHandle,
      url: getSafeExternalUrl(person.instagram, 'instagram'),
    };
  }

  return {
    platform: null,
    handle: '',
    url: null,
  };
}

export function parseFetichesHashtags(raw?: string): string[] {
  if (!raw || !raw.trim()) return [];
  const tokens = raw
    .replace(/[,;\n]+/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);

  const seen = new Set<string>();
  const result: string[] = [];
  for (const token of tokens) {
    const clean = token.startsWith('#') ? token : `#${token}`;
    const lower = clean.toLowerCase();
    if (clean.length > 1 && !seen.has(lower)) {
      seen.add(lower);
      result.push(clean);
    }
  }
  return result;
}

export function formatDateYMD(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function makeEventInterativoDocId(eventId: string, dateYMD: string): string {
  const safeEventId = String(eventId || '').replace(/[^a-zA-Z0-9_-]/g, '');
  const safeDate = String(dateYMD || '').replace(/[^0-9-]/g, '');
  return `${safeEventId}_${safeDate}`;
}

/**
 * Resolve qual evento da coleção `events` acontece na data especificada,
 * seguindo exatamente a mesma prioridade da Home e da Agenda.
 */
export function matchEventForDateFromList(events: any[], dateObj: Date): any | null {
  if (!Array.isArray(events) || events.length === 0) return null;

  const filterDate = formatDateYMD(dateObj);
  const dayOfWeek = dateObj.getDay().toString();
  const weekOfMonth = Math.ceil(dateObj.getDate() / 7).toString();

  // Priority 1: Especial com specificDate exata
  let selected = events.find(
    (e) => e.frequencyType === 'especial' && e.specificDate === filterDate
  );

  // Priority 2: selectedDates explícitas
  if (!selected) {
    selected = events.find(
      (e) => Array.isArray(e.selectedDates) && e.selectedDates.length > 0 && e.selectedDates.includes(filterDate)
    );
  }

  // Fallback legacy date
  if (!selected) {
    selected = events.find((e) => e.date === filterDate);
  }

  // Priority 3: Mensal recorrente (também fallback para meses fora de selectedDates)
  if (!selected) {
    selected = events.find((e) => {
      if (e.frequencyType !== 'mensal') return false;
      if (String(e.dayOfWeek) !== dayOfWeek) return false;
      return Array.isArray(e.weekOfMonth)
        ? e.weekOfMonth.map(String).includes(weekOfMonth)
        : String(e.weekOfMonth) === weekOfMonth;
    });
  }

  // Priority 4: Semanal recorrente (também fallback para meses fora de selectedDates)
  if (!selected) {
    selected = events.find((e) => {
      if (e.frequencyType !== 'semanal') return false;
      return String(e.dayOfWeek) === dayOfWeek;
    });
  }

  return selected || null;
}

const WEEKDAY_NAMES_PT = [
  'DOMINGO',
  'SEGUNDA-FEIRA',
  'TERÇA-FEIRA',
  'QUARTA-FEIRA',
  'QUINTA-FEIRA',
  'SEXTA-FEIRA',
  'SÁBADO',
];

/**
 * Calcula os próximos `count` (padrão 15) eventos agendados a partir de hoje.
 */
export function getNextEventOccurrences(
  events: any[],
  count: number = 15,
  maxScanDays: number = 90
): UpcomingEventOccurrence[] {
  if (!Array.isArray(events) || events.length === 0) return [];

  const results: UpcomingEventOccurrence[] = [];
  const start = new Date();
  start.setHours(12, 0, 0, 0);

  for (let offset = 0; offset < maxScanDays && results.length < count; offset++) {
    const dt = new Date(start);
    dt.setDate(start.getDate() + offset);

    const matched = matchEventForDateFromList(events, dt);
    if (!matched) continue;

    const dateYMD = formatDateYMD(dt);
    const dayStr = String(dt.getDate()).padStart(2, '0');
    const monthStr = String(dt.getMonth() + 1).padStart(2, '0');

    const dateSpecificImg =
      matched.dateImages && typeof matched.dateImages === 'object'
        ? matched.dateImages[dateYMD] ||
          matched.dateImages[`${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`] ||
          matched.dateImages[`${monthStr}-${dayStr}`] ||
          matched.dateImages[`${dt.getMonth() + 1}-${dt.getDate()}`]
        : '';

    const rawImg =
      dateSpecificImg ||
      matched.imageUrl ||
      matched.image ||
      matched.img ||
      matched.socialShareImage ||
      BRAND_LOGOS.squareColor;

    results.push({
      key: makeEventInterativoDocId(matched.id, dateYMD),
      eventId: matched.id,
      date: dateYMD,
      dateObj: dt,
      dayLabel: WEEKDAY_NAMES_PT[dt.getDay()],
      formattedDate: `${dayStr}/${monthStr}`,
      title: matched.title || 'Evento',
      emoji: matched.emoji || '',
      color: getOfficialEventColor(dt.getDay(), dt, matched.color),
      time: `${matched.startTime || '15:00'} às ${matched.endTime || '22:00'}`,
      imageUrl: sanitizeImageUrl(rawImg),
      rawEvent: matched,
    });
  }

  return results;
}

/**
 * Resolve até 4 interativos vinculados a um evento em uma data específica.
 */
export function resolveLinkedInterativos(
  eventId: string | undefined,
  dateYMD: string | undefined,
  links: EventInterativoLink[] | Record<string, EventInterativoLink> | undefined,
  interativos: Interativo[] | Record<string, Interativo> | undefined
): Interativo[] {
  if (!eventId || !dateYMD || !links || !interativos) return [];

  const docId = makeEventInterativoDocId(eventId, dateYMD);
  let linkDoc: EventInterativoLink | undefined;

  if (Array.isArray(links)) {
    linkDoc = links.find(
      (l) => l.id === docId || (l.eventId === eventId && l.date === dateYMD)
    );
  } else {
    linkDoc = links[docId] || Object.values(links).find((l) => l.eventId === eventId && l.date === dateYMD);
  }

  if (!linkDoc || !Array.isArray(linkDoc.interativoIds) || linkDoc.interativoIds.length === 0) {
    return [];
  }

  const mapById: Record<string, Interativo> = Array.isArray(interativos)
    ? interativos.reduce((acc, item) => {
        if (item && item.id) acc[item.id] = item;
        return acc;
      }, {} as Record<string, Interativo>)
    : interativos;

  return linkDoc.interativoIds
    .slice(0, MAX_INTERATIVOS_PER_EVENT)
    .map((id) => mapById[id])
    .filter((item): item is Interativo => isInterativoPublished(item));
}

const LEGACY_OPAQUE_DJ_URLS = new Set([
  'https://static.wixstatic.com/media/02c8e0_cd807f08fe95421296b696e1944ced35~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_527eeecc1c1f4fdeb4a1dd1f5763b9a9~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_9b2ac3ace94f45c888341defecb0a564~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_1a29a19a26b14fc58319f207f8cb9257~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_c1abd2219059409e9da1c66ea18e68e9~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_f8304536dc18426c98d6bccd7aa39145~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_c02177584abd4c41b58421ab3e98a0c9~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_c74e92911b4f4dfe8fe449f9104ba9ef~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_32f82ed4836b4ab481b3e6cc76e9b3e8~mv2.png',
  'https://static.wixstatic.com/media/02c8e0_8dc67fd755744513bb43e1f9b947cd22~mv2.png',
]);

const DJ_ID_TO_ASSET: Record<string, string> = {
  dj_nicolas: DJ_MEDIA_ASSETS.nicolas.primary,
  dj_bach: DJ_MEDIA_ASSETS.bach.primary,
  dj_guto: DJ_MEDIA_ASSETS.guto.primary,
  dj_jr_k: DJ_MEDIA_ASSETS.juniork.primary,
  dj_robi: DJ_MEDIA_ASSETS.robi.primary,
  dj_lucas: DJ_MEDIA_ASSETS.lucas.primary,
  dj_itallo: DJ_MEDIA_ASSETS.itallo.primary,
  dj_ventture: DJ_MEDIA_ASSETS.ventture.primary,
};

export function getInterativoPhotoUrl(
  person: Partial<Pick<Interativo, 'id' | 'nome' | 'apelido' | 'instagram' | 'fotoUrl'>>
): string {
  const raw = (person.fotoUrl || '').trim();
  if (raw && !LEGACY_OPAQUE_DJ_URLS.has(raw)) return sanitizeImageUrl(raw);

  const idKey = (person.id || '').trim().toLowerCase();
  if (idKey && DJ_ID_TO_ASSET[idKey]) return DJ_ID_TO_ASSET[idKey];

  const key = `${person.id || ''} ${person.nome || ''} ${person.apelido || ''} ${person.instagram || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (key.includes('robi')) return DJ_MEDIA_ASSETS.robi.primary;
  if (key.includes('nicolas')) return DJ_MEDIA_ASSETS.nicolas.primary;
  if (key.includes('bach')) return DJ_MEDIA_ASSETS.bach.primary;
  if (key.includes('guto') || key.includes('gutto')) return DJ_MEDIA_ASSETS.guto.primary;
  if (key.includes('juniork') || key.includes('junior k') || /\bjr\b|dj_jr_k/.test(key)) return DJ_MEDIA_ASSETS.juniork.primary;
  if (key.includes('lucas')) return DJ_MEDIA_ASSETS.lucas.primary;
  if (key.includes('itallo')) return DJ_MEDIA_ASSETS.itallo.primary;
  if (key.includes('ventture') || key.includes('venture')) return DJ_MEDIA_ASSETS.ventture.primary;

  return raw ? sanitizeImageUrl(raw) : BRAND_LOGOS.squareColor;
}
