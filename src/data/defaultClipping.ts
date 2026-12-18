export interface ClippingItem {
  id: string;
  order: number;
  portal: string;
  title: string;
  url: string;
  date: string;
  img: string;
  desc: string;
  status: string;
  stars?: number;
}

// Clipping zerado aguardando os links reais do Hunter Club
export const DEFAULT_CLIPPING_ITEMS: ClippingItem[] = [];

export function isLegacyRgClippingList(items: any[]): boolean {
  if (!Array.isArray(items) || items.length === 0) return true;
  return items.some((m) => {
    const url = String(m?.url || m?.link || '').toLowerCase();
    const title = String(m?.title || '').toLowerCase();
    const desc = String(m?.desc || '').toLowerCase();
    const img = String(m?.img || m?.image || '').toLowerCase();
    return (
      url.includes('rg-bar-club') ||
      url.includes('rgbarclub') ||
      url.includes('guiagaybrasilia') ||
      url.includes('clube-soho') ||
      url.includes('upgrade-club') ||
      img.includes('wixstatic.com') ||
      title.includes('stank room') ||
      title.includes('upgrade club') ||
      title.includes('sauna gay soho') ||
      desc.includes('rg bar') ||
      desc.includes('setor comercial sul') ||
      desc.includes('upgrade club')
    );
  });
}
