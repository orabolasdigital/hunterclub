/**
 * Sistema oficial de lotes para Festas Parceiras (Eventos Terceirizados) do Hunter Club.
 * Regras (fuso America/Sao_Paulo, semana de segunda-feira a domingo):
 *  - 1º Lote: R$ 70 (limite 20) — abre na segunda-feira 3 semanas antes; fecha na segunda-feira da semana anterior.
 *  - 2º Lote: R$ 80 (limite 20) — abre na segunda-feira da semana anterior; fecha na segunda-feira da semana do evento.
 *  - 3º Lote: R$ 90 (limite configurável) — abre na segunda-feira da semana do evento até o encerramento.
 */

export interface EventLotConfig {
  number: 1 | 2 | 3;
  name: string;
  price: number;
  limit: number | null; // null = até esgotar capacidade
  sold?: number;
  opensAtYMD?: string;
  closesAtYMD?: string;
}

export interface ResolvedEventLot extends EventLotConfig {
  opensAtYMD: string;
  closesAtYMD: string;
  remaining: number | null;
  status: 'upcoming' | 'open' | 'sold_out' | 'closed';
}

export interface EventLotSummary {
  isPartnerEvent: boolean;
  lots: ResolvedEventLot[];
  activeLot: ResolvedEventLot | null;
  canPurchase: boolean;
  displayPrice: number;
  doorPrice: number;
  statusMessage: string;
}

export const DEFAULT_PARTNER_DOOR_PRICE = 100;

export const DEFAULT_PARTNER_LOTS: EventLotConfig[] = [
  { number: 1, name: '1º Lote', price: 70, limit: 20, sold: 0 },
  { number: 2, name: '2º Lote', price: 80, limit: 20, sold: 0 },
  { number: 3, name: '3º Lote', price: 90, limit: null, sold: 0 },
];

function getSaoPauloTodayYMD(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const y = parts.find((p) => p.type === 'year')?.value || '2026';
  const m = parts.find((p) => p.type === 'month')?.value || '01';
  const d = parts.find((p) => p.type === 'day')?.value || '01';
  return `${y}-${m}-${d}`;
}

function addDaysYMD(ymd: string, deltaDays: number): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  const ry = dt.getUTCFullYear();
  const rm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const rd = String(dt.getUTCDate()).padStart(2, '0');
  return `${ry}-${rm}-${rd}`;
}

/**
 * Retorna a segunda-feira (YYYY-MM-DD) da semana (segunda a domingo) que contém `ymd`.
 */
export function getMondayOfWeekYMD(ymd: string): string {
  const [y, m, d] = ymd.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const dow = dt.getUTCDay(); // 0 = Dom, 1 = Seg, ..., 6 = Sáb
  const diffToMonday = dow === 0 ? -6 : 1 - dow;
  return addDaysYMD(ymd, diffToMonday);
}

export function isPartnerEventRecord(ev: any): boolean {
  if (!ev) return false;
  if (ev.isPartnerEvent === true) return true;
  const cat = String(ev.category || '').toUpperCase().trim();
  return (
    cat === 'FESTAS PARCEIRAS' ||
    cat === 'FESTA PARCEIRA' ||
    cat === 'PARCEIRO' ||
    cat === 'TERCEIRIZADO'
  );
}

export function resolveEventLotStatus(
  ev: any,
  eventDateYMD?: string | null,
  now: Date = new Date()
): EventLotSummary {
  const isPartner = isPartnerEventRecord(ev);
  if (!isPartner) {
    return {
      isPartnerEvent: false,
      lots: [],
      activeLot: null,
      canPurchase: true,
      displayPrice: Number(ev?.priceAdvance ?? 25),
      doorPrice: Number(ev?.priceDoor ?? 35),
      statusMessage: '',
    };
  }

  const targetYMD =
    eventDateYMD && /^\d{4}-\d{2}-\d{2}$/.test(eventDateYMD)
      ? eventDateYMD
      : ev?.specificDate && /^\d{4}-\d{2}-\d{2}$/.test(ev.specificDate)
      ? ev.specificDate
      : ev?.date && /^\d{4}-\d{2}-\d{2}$/.test(ev.date)
      ? ev.date
      : getSaoPauloTodayYMD(now);

  const todayYMD = getSaoPauloTodayYMD(now);
  const eventWeekMonday = getMondayOfWeekYMD(targetYMD);
  const lot1Opens = addDaysYMD(eventWeekMonday, -21); // 3 semanas antes
  const lot2Opens = addDaysYMD(eventWeekMonday, -7);  // semana anterior
  const lot3Opens = eventWeekMonday;                  // semana do evento
  const lot3Closes = targetYMD;                       // dia do evento

  const rawLots: EventLotConfig[] =
    Array.isArray(ev?.lotes) && ev.lotes.length > 0 ? ev.lotes : DEFAULT_PARTNER_LOTS;

  const autoAdvanceOnSoldOut = Boolean(ev?.autoAdvanceOnSoldOut);

  const computedLots: ResolvedEventLot[] = rawLots.map((raw, idx) => {
    const num = (raw.number || idx + 1) as 1 | 2 | 3;
    const defaultOpens = num === 1 ? lot1Opens : num === 2 ? lot2Opens : lot3Opens;
    const defaultCloses = num === 1 ? addDaysYMD(lot2Opens, -1) : num === 2 ? addDaysYMD(lot3Opens, -1) : lot3Closes;
    const opensAtYMD = raw.opensAtYMD || defaultOpens;
    const closesAtYMD = raw.closesAtYMD || defaultCloses;
    const sold = Number(raw.sold || 0);
    const limit = raw.limit !== undefined && raw.limit !== null && Number(raw.limit) > 0 ? Number(raw.limit) : null;
    const remaining = limit !== null ? Math.max(0, limit - sold) : null;

    let status: ResolvedEventLot['status'] = 'upcoming';
    if (todayYMD > closesAtYMD) {
      status = 'closed';
    } else if (todayYMD < opensAtYMD) {
      status = 'upcoming';
    } else if (remaining !== null && remaining <= 0) {
      status = 'sold_out';
    } else {
      status = 'open';
    }

    return {
      number: num,
      name: raw.name || `${num}º Lote`,
      price: Number(raw.price) > 0 ? Number(raw.price) : (num === 1 ? 70 : num === 2 ? 80 : 90),
      limit,
      sold,
      opensAtYMD,
      closesAtYMD,
      remaining,
      status,
    };
  });

  let activeLot = computedLots.find((l) => l.status === 'open') || null;

  // Se o lote vigente esgotou e autoAdvanceOnSoldOut estiver habilitado pelo admin, libera o próximo lote
  if (!activeLot && autoAdvanceOnSoldOut) {
    const soldOutCurrent = computedLots.find((l) => l.status === 'sold_out');
    if (soldOutCurrent) {
      const nextLot = computedLots.find((l) => l.number === soldOutCurrent.number + 1);
      if (nextLot && nextLot.status === 'upcoming') {
        nextLot.status = 'open';
        activeLot = nextLot;
      }
    }
  }

  let statusMessage = '';
  if (activeLot) {
    const remText = activeLot.remaining !== null ? ` • ${activeLot.remaining} disponíveis` : '';
    statusMessage = `${activeLot.name} aberto — R$ ${activeLot.price}${remText}`;
  } else if (computedLots.some((l) => l.status === 'sold_out')) {
    statusMessage = 'Lote atual esgotado — aguarde a abertura do próximo lote';
  } else if (computedLots.every((l) => l.status === 'upcoming')) {
    const first = computedLots[0];
    statusMessage = `Vendas do ${first.name} abrem em ${first.opensAtYMD.split('-').reverse().join('/')}`;
  } else {
    statusMessage = 'Vendas encerradas';
  }

  return {
    isPartnerEvent: true,
    lots: computedLots,
    activeLot,
    canPurchase: Boolean(activeLot),
    displayPrice: activeLot ? activeLot.price : (computedLots[0]?.price || 70),
    doorPrice: DEFAULT_PARTNER_DOOR_PRICE,
    statusMessage,
  };
}
