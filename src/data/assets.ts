export const LINKS = {
  whatsapp: 'https://wa.me/5511921858990',
  comunidade: 'https://wa.me/5511921858990?text=Ol%C3%A1!%20Quero%20entrar%20no%20grupo%20oficial%20de%20WhatsApp%20do%20Hunter%20Club.',
  agenda: '/agenda',
  x: 'https://x.com/HunterbarSP',
  instagram: 'https://www.instagram.com/hunterclubsp/',
  shotgun: 'https://shotgun.live/pt-br/venues/hunter-club',
  tiktok: 'https://www.instagram.com/hunterclubsp/',
  googleReviews: 'https://www.google.com/search?q=Hunter+Club+Santa+Cecilia+Sao+Paulo',
  email: 'mailto:hunterclubsp@gmail.com',
};

export const BRAND_LOGOS = {
  // Logotipo branco oficial Hunter Club (Cabeçalho e Rodapé)
  horizontalWhite: 'https://static.wixstatic.com/media/02c8e0_5a69e40ec89b4fb29f461a805a94c9fd~mv2.png',
  // Logo secundário
  horizontalDark: 'https://static.wixstatic.com/media/02c8e0_5a69e40ec89b4fb29f461a805a94c9fd~mv2.png',
  // Logomarca / Ícone / Favicon / Janela de Confirmação de Maioridade (+18)
  squareWhite: 'https://static.wixstatic.com/media/02c8e0_7ae8a28604d34f2b81feaa6e7cbb19ab~mv2.png',
  squareColor: 'https://static.wixstatic.com/media/02c8e0_7ae8a28604d34f2b81feaa6e7cbb19ab~mv2.png',
  // Alias mantido por compatibilidade
  clubeDosCuecas: '',
} as const;

const LEGACY_LOGO_MARKERS = [
  '02c8e0_e200cc549b5544b18c489de012e9bb65',
  '02c8e0_17884b410e694846b144d941354e4b2f',
  '02c8e0_827767fb2fad49289a2f2533ed345909',
  '02c8e0_c9a924fb8b264b11acdba8b2e5c5cde2',
  '02c8e0_c9f64999485248aba58a64d3019b14cf',
  '02c8e0_8339ee70c1ac42998413ce3e243ac3fb',
  '02c8e0_dc0421d360a244349b499fcc0defc992',
  '02c8e0_2aa672de0b0742d78cb4e3ec27c9787c',
  '02c8e0_5ae9bb780eba446bb4f91e6dcd1f550b',
  '@hunterclubsp-geral-logo',
  '@hunterclubsp-geral-favicon',
  'wix_1781725028931_dv8245',
];

export function isLegacyLogoUrl(url?: string | null): boolean {
  if (!url || typeof url !== 'string') return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return LEGACY_LOGO_MARKERS.some((marker) => trimmed.includes(marker));
}

export function resolveHorizontalWhiteLogo(url?: string | null): string {
  return isLegacyLogoUrl(url) ? BRAND_LOGOS.horizontalWhite : String(url).trim();
}

export function resolveHorizontalDarkLogo(url?: string | null): string {
  return isLegacyLogoUrl(url) ? BRAND_LOGOS.horizontalDark : String(url).trim();
}

export function resolveSquareWhiteLogo(url?: string | null): string {
  return isLegacyLogoUrl(url) ? BRAND_LOGOS.squareWhite : String(url).trim();
}

export function resolveAgeGateLogo(url?: string | null): string {
  if (isLegacyLogoUrl(url)) return BRAND_LOGOS.squareColor;
  return String(url).trim();
}

/**
 * Imagens ilustrativas de banco de imagem (Unsplash) com atmosfera de clube noturno,
 * balada urbana, luzes neon, bar e público masculino — sem fotos reais da antiga casa.
 */
export const STOCK_NIGHTCLUB_MEN_IMAGES = {
  heroBanner: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1600&q=85',
  hangarDancefloor: 'https://images.unsplash.com/photo-1571266028243-d220c6a8b0e5?auto=format&fit=crop&w=1400&q=85',
  subsoloCruising: 'https://images.unsplash.com/photo-1566737236500-c8ac43014a67?auto=format&fit=crop&w=1400&q=85',
  clubBarMen: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=85',
  djNightclub: 'https://images.unsplash.com/photo-1598387993441-a364f854c3e1?auto=format&fit=crop&w=1400&q=85',
  neonCrowdMen: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1400&q=85',
  menNightlifePortrait: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=85',
  menClubbingNeon: 'https://images.unsplash.com/photo-1504196606672-aef5c9cefc92?auto=format&fit=crop&w=1400&q=85',
  fetishNeonClub: 'https://images.unsplash.com/photo-1545128485-c400e7702796?auto=format&fit=crop&w=1400&q=85',
  partnerPartyStage: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=85',
  darkroomAtmosphere: 'https://images.unsplash.com/photo-1574391884720-bbc3740c59d1?auto=format&fit=crop&w=1400&q=85',
  loungeSocial: 'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=1400&q=85',
} as const;

export const IMAGES = {
  logo: BRAND_LOGOS.horizontalWhite,
  logoDark: BRAND_LOGOS.horizontalDark,
  favicon: BRAND_LOGOS.squareColor,
  clubeDosCuecas: '',
  banner: STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner,
  assistant: {
    name: 'Hygor Castro',
    photo: 'https://static.wixstatic.com/media/02c8e0_3791c95c6ca44a2c89c68514d8da5500~mv2.png',
  },
  team: {
    adino: 'https://static.wixstatic.com/media/02c8e0_4f3a06ee9734412195b23b30d350b2cc~mv2.png',
    atendimento: 'https://static.wixstatic.com/media/02c8e0_3791c95c6ca44a2c89c68514d8da5500~mv2.png',
    caio: 'https://static.wixstatic.com/media/02c8e0_3791c95c6ca44a2c89c68514d8da5500~mv2.png',
    evaldo: STOCK_NIGHTCLUB_MEN_IMAGES.menNightlifePortrait,
    sergio: STOCK_NIGHTCLUB_MEN_IMAGES.djNightclub,
    uel: STOCK_NIGHTCLUB_MEN_IMAGES.menNightlifePortrait,
  },
  spaces: {
    fachada: STOCK_NIGHTCLUB_MEN_IMAGES.heroBanner,
    hangar: STOCK_NIGHTCLUB_MEN_IMAGES.hangarDancefloor,
    subsolo: STOCK_NIGHTCLUB_MEN_IMAGES.subsoloCruising,
    entrada: STOCK_NIGHTCLUB_MEN_IMAGES.menClubbingNeon,
    bar: STOCK_NIGHTCLUB_MEN_IMAGES.clubBarMen,
    cruising: STOCK_NIGHTCLUB_MEN_IMAGES.darkroomAtmosphere,
    slings: STOCK_NIGHTCLUB_MEN_IMAGES.fetishNeonClub,
    sauna: STOCK_NIGHTCLUB_MEN_IMAGES.subsoloCruising,
    lounge: STOCK_NIGHTCLUB_MEN_IMAGES.loungeSocial,
    vestiario: STOCK_NIGHTCLUB_MEN_IMAGES.partnerPartyStage,
    massagem: STOCK_NIGHTCLUB_MEN_IMAGES.loungeSocial,
  },
};

const DEFAULT_DJ_PLACEHOLDER = {
  name: 'DJ Hunter Club',
  handle: '@hunterclubsp',
  primary: STOCK_NIGHTCLUB_MEN_IMAGES.djNightclub,
  secondary: STOCK_NIGHTCLUB_MEN_IMAGES.djNightclub,
};

// Mantido com chaves tipadas por compatibilidade — substituído pelo line-up oficial do Hunter Club no Firestore
export const DJ_MEDIA_ASSETS: Record<
  string,
  { name: string; handle: string; primary: string; secondary: string }
> = {
  nicolas: DEFAULT_DJ_PLACEHOLDER,
  bach: DEFAULT_DJ_PLACEHOLDER,
  guto: DEFAULT_DJ_PLACEHOLDER,
  juniork: DEFAULT_DJ_PLACEHOLDER,
  robi: DEFAULT_DJ_PLACEHOLDER,
  petson: DEFAULT_DJ_PLACEHOLDER,
  petter: DEFAULT_DJ_PLACEHOLDER,
  lucas: DEFAULT_DJ_PLACEHOLDER,
  itallo: DEFAULT_DJ_PLACEHOLDER,
  ventture: DEFAULT_DJ_PLACEHOLDER,
};

export const VIDEOS = {
  institutional: '',
};
