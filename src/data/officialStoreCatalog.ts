import { collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export interface StorePartner {
  id: string;
  name: string;
  tagline: string;
  description: string;
  logoUrl?: string;
  monogram: string;
  accentColor: string;
  instagram: string;
  twitter?: string;
  whatsapp: string;
  whatsappDisplay: string;
  website?: string;
  badge?: string;
  order: number;
  active?: boolean;
}

export interface StoreExampleProduct {
  id: string;
  codigo: string;
  nome: string;
  descricao: string;
  categoria: string;
  partnerId: string;
  partnerName: string;
  grupo: string;
  embalagem: string;
  especificacao: string;
  variacoes: string;
  tipo_produto: string;
  custo: number;
  venda: number;
  estoqueAtual: number;
  estoqueMinimo: number;
  estoqueMaximo: number;
  tributacao: string;
  ativo: boolean;
  status: string;
  imagem: string;
  image: string;
  images: string[];
  hideFromPDV: boolean;
  showOnSite: boolean;
  pickupOnly: boolean;
  isExampleSeed?: boolean;
}

const DEFAULT_STORE_IMAGE =
  'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80';

export const OFFICIAL_STORE_PARTNERS: StorePartner[] = [
  {
    id: 'partner_couro_bruto',
    name: 'COURO BRUTO SP',
    tagline: 'Leather & Harnesses Artesanais',
    description:
      'Peças autorais em couro legítimo, harnesses reforçados, coleiras e acessórios leather produzidos à mão no Centro de São Paulo.',
    monogram: 'CB',
    accentColor: '#F50080',
    instagram: '@courobrutosp',
    twitter: '@courobruto_sp',
    whatsapp: '5511991042280',
    whatsappDisplay: '(11) 99104-2280',
    badge: 'LOJISTA PARCEIRO',
    order: 1,
    active: true,
  },
  {
    id: 'partner_kink_lab',
    name: 'KINK LAB GEAR',
    tagline: 'Fetiche, Neoprene & Pup Play',
    description:
      'Equipamentos fetichistas, máscaras pup em neoprene, vinil fosco e acessórios BDSM para pistas temáticas e noites HotBar Fetiche.',
    monogram: 'KL',
    accentColor: '#A855F7',
    instagram: '@kinklabgear',
    twitter: '@kinklab_sp',
    whatsapp: '5511992184410',
    whatsappDisplay: '(11) 99218-4410',
    badge: 'LOJISTA PARCEIRO',
    order: 2,
    active: true,
  },
  {
    id: 'partner_underground_wear',
    name: 'UNDERGROUND WEAR',
    tagline: 'Jockstraps, Singlets & Clubwear',
    description:
      'Moda masculina noturna, jockstraps em tela mesh, singlets cavados e peças wet look pensadas para o Subsolo e o Hangar.',
    monogram: 'UW',
    accentColor: '#EAB308',
    instagram: '@undergroundwearsp',
    twitter: '@ugwear_sp',
    whatsapp: '5511993407715',
    whatsappDisplay: '(11) 99340-7715',
    badge: 'LOJISTA PARCEIRO',
    order: 3,
    active: true,
  },
  {
    id: 'partner_darkroom_essentials',
    name: 'DARKROOM ESSENTIALS',
    tagline: 'Lubrificantes, Anéis & Cuidados',
    description:
      'Linha premium de lubrificantes à base de silicone, anéis penianos, óleos corporais e higienizadores prontos para retirar na entrada.',
    monogram: 'DR',
    accentColor: '#F97316',
    instagram: '@darkroomessentials',
    twitter: '@darkroom_sp',
    whatsapp: '5511994558890',
    whatsappDisplay: '(11) 99455-8890',
    badge: 'LOJISTA PARCEIRO',
    order: 4,
    active: true,
  },
];

export const STORE_PRODUCT_IMAGE_MAP: Record<string, string> = {
  // Grupo 1 — COURO BRUTO SP
  hunter_loja_harness_peitoral_couro:
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
  hunter_loja_coleira_argola_inox:
    'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=80',
  hunter_loja_bracadeira_dupla_fivela:
    'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=900&q=80',
  hunter_loja_jockstrap_couro_black:
    'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=80',

  // Grupo 2 — KINK LAB GEAR
  hunter_loja_mascara_pup_neoprene:
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
  hunter_loja_algema_couro_mosquetao:
    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=900&q=80',
  hunter_loja_luvas_vinil_fosco:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
  hunter_loja_chicote_flogger_couro:
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=900&q=80',

  // Grupo 3 — UNDERGROUND WEAR
  hunter_loja_jockstrap_mesh_neon:
    'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80',
  hunter_loja_singlet_cavado_club:
    'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80',
  hunter_loja_short_cirre_wetlook:
    'https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=900&q=80',
  hunter_loja_meiao_fetish_listrado:
    'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80',

  // Grupo 4 — DARKROOM ESSENTIALS
  hunter_loja_lubrificante_silicone_120:
    'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=900&q=80',
  hunter_loja_kit_aneis_silicone:
    'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=900&q=80',
  hunter_loja_oleo_corporal_dark:
    'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=900&q=80',
  hunter_loja_spray_higienizador_gear:
    'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
};

function normalizeText(value: unknown): string {
  return String(value || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function isStoreCategory(category?: string): boolean {
  const n = normalizeText(category);
  if (!n) return false;
  return (
    n === 'loja' ||
    n.includes('couro') ||
    n.includes('leather') ||
    n.includes('fetiche') ||
    n.includes('fetish') ||
    n.includes('acessorio') ||
    n.includes('sex shop') ||
    n.includes('sexy shop') ||
    n.includes('toy') ||
    n.includes('brinquedo') ||
    n.includes('dominacao') ||
    n.includes('underwear') ||
    n.includes('clubwear') ||
    n.includes('moda') ||
    n.includes('vestuario') ||
    n.includes('dress') ||
    n.includes('cosmetico') ||
    n.includes('lubrificante') ||
    n.includes('geis')
  );
}

function makePartnerProduct(
  idx: number,
  partner: StorePartner,
  id: string,
  nome: string,
  venda: number,
  categoria: string,
  descricao: string,
  variacoes: string = '',
  imagem?: string
): StoreExampleProduct {
  const finalImg = imagem || STORE_PRODUCT_IMAGE_MAP[id] || DEFAULT_STORE_IMAGE;
  return {
    id,
    codigo: String(9200 + idx),
    nome,
    descricao,
    categoria,
    partnerId: partner.id,
    partnerName: partner.name,
    grupo: '/loja, PDV',
    embalagem: 'Unidade',
    especificacao: partner.name,
    variacoes,
    tipo_produto: categoria,
    custo: Math.round(venda * 0.55 * 100) / 100,
    venda,
    estoqueAtual: 12,
    estoqueMinimo: 2,
    estoqueMaximo: 40,
    tributacao: 'Isento',
    ativo: true,
    status: 'ativo',
    imagem: finalImg,
    image: finalImg,
    images: [finalImg],
    hideFromPDV: false,
    showOnSite: true,
    pickupOnly: true,
    isExampleSeed: true,
  };
}

const [P1, P2, P3, P4] = OFFICIAL_STORE_PARTNERS;

export const STORE_EXAMPLE_PRODUCTS: StoreExampleProduct[] = [
  // 1. COURO BRUTO SP (4 produtos)
  makePartnerProduct(
    1,
    P1,
    'hunter_loja_harness_peitoral_couro',
    'Harness Peitoral Couro Legítimo',
    249,
    'Couro & Leather',
    'Harness estilo Bulldog em couro bovino preto com fivelas metálicas reforçadas e ajuste ergonômico.',
    'P, M, G, GG'
  ),
  makePartnerProduct(
    2,
    P1,
    'hunter_loja_coleira_argola_inox',
    'Coleira Choker c/ Argola Inox',
    89,
    'Couro & Leather',
    'Coleira em couro macio forrado com O-ring central em aço inoxidável e fechamento por fivela.',
    'P/M, G/GG'
  ),
  makePartnerProduct(
    3,
    P1,
    'hunter_loja_bracadeira_dupla_fivela',
    'Par de Braçadeiras Fivela Dupla',
    115,
    'Couro & Leather',
    'Par de braçadeiras leather de 4cm de largura com rebites pretos foscos para compor o visual fetiche.',
    'P/M, G/GG'
  ),
  makePartnerProduct(
    4,
    P1,
    'hunter_loja_jockstrap_couro_black',
    'Jockstrap Couro & Elástico Heavy',
    145,
    'Couro & Leather',
    'Jockstrap com bojo frontal em couro macio, cós largo reforçado e tiras anatômicas de alta resistência.',
    'P, M, G, GG'
  ),

  // 2. KINK LAB GEAR (4 produtos)
  makePartnerProduct(
    5,
    P2,
    'hunter_loja_mascara_pup_neoprene',
    'Máscara Pup Neoprene Black',
    189,
    'Fetiche & Gear',
    'Máscara pup em neoprene flexível com focinho removível por botão de pressão e acabamento contrastante.',
    'M, G'
  ),
  makePartnerProduct(
    6,
    P2,
    'hunter_loja_algema_couro_mosquetao',
    'Algema Forrada c/ Mosquetão',
    95,
    'Fetiche & Gear',
    'Par de algemas de punho em couro sintético acolchoado com corrente destacável e mosquetão industrial.',
    'Único'
  ),
  makePartnerProduct(
    7,
    P2,
    'hunter_loja_luvas_vinil_fosco',
    'Luvas Longas Vinil Fosco Club',
    110,
    'Fetiche & Gear',
    'Luvas justas em vinil elástico de toque macio, ideais para noites temáticas e festas parceiras.',
    'P/M, G/GG'
  ),
  makePartnerProduct(
    8,
    P2,
    'hunter_loja_chicote_flogger_couro',
    'Flogger 24 Tiras Heavy Touch',
    135,
    'Fetiche & Gear',
    'Flogger balanceado com empunhadura trançada, alça de punho e 24 tiras macias para impacto controlado.',
    'Único'
  ),

  // 3. UNDERGROUND WEAR (4 produtos)
  makePartnerProduct(
    9,
    P3,
    'hunter_loja_jockstrap_mesh_neon',
    'Jockstrap Tela Mesh Neon',
    79,
    'Underwear & Clubwear',
    'Jockstrap respirável em tela esportiva com cós elástico neon pensado para o HotBar Naked e pistas.',
    'P, M, G, GG'
  ),
  makePartnerProduct(
    10,
    P3,
    'hunter_loja_singlet_cavado_club',
    'Singlet Cavado Club Edition',
    159,
    'Underwear & Clubwear',
    'Singlet masculino de corte cavado em suplex blackout de alta compressão e secagem rápida.',
    'P, M, G, GG'
  ),
  makePartnerProduct(
    11,
    P3,
    'hunter_loja_short_cirre_wetlook',
    'Short Curto Cirrê Wet Look',
    129,
    'Underwear & Clubwear',
    'Short justo com brilho efeito couro/wet look e bolsos laterais discretos com zíper oculto.',
    'P, M, G, GG'
  ),
  makePartnerProduct(
    12,
    P3,
    'hunter_loja_meiao_fetish_listrado',
    'Meião Esportivo Listrado Fetish',
    55,
    'Underwear & Clubwear',
    'Meião cano alto estilo esportivo com listras neon e algodão reforçado para combinar com harness ou jock.',
    '38-42, 43-46'
  ),

  // 4. DARKROOM ESSENTIALS (4 produtos)
  makePartnerProduct(
    13,
    P4,
    'hunter_loja_lubrificante_silicone_120',
    'Lubrificante Silicone Premium 120ml',
    85,
    'Cuidados & Essentials',
    'Lubrificante à base de silicone de ultra longa duração, textura sedosa e frasco discreto de bolso.',
    '120ml'
  ),
  makePartnerProduct(
    14,
    P4,
    'hunter_loja_kit_aneis_silicone',
    'Kit 3 Anéis Penianos Silicone Black',
    59,
    'Cuidados & Essentials',
    'Conjunto com 3 anéis de diferentes diâmetros em silicone médico ultra elástico e confortável.',
    'Kit c/ 3'
  ),
  makePartnerProduct(
    15,
    P4,
    'hunter_loja_oleo_corporal_dark',
    'Óleo Corporal Aromático Dark Musk',
    75,
    'Cuidados & Essentials',
    'Óleo corporal leve com notas amadeiradas e toque seco para realçar a pele na pista e no cruising.',
    '100ml'
  ),
  makePartnerProduct(
    16,
    P4,
    'hunter_loja_spray_higienizador_gear',
    'Spray Higienizador p/ Couro & Toys',
    49,
    'Cuidados & Essentials',
    'Solução antibacteriana sem álcool para limpeza rápida e conservação de acessórios de silicone e gear.',
    '150ml'
  ),
];

const STORE_IMAGE_BY_NORMALIZED_NAME: Record<string, string> = Object.fromEntries(
  STORE_EXAMPLE_PRODUCTS.map((p) => [normalizeText(p.nome), p.imagem])
);

export function resolveStoreProductImage(p: any): string {
  if (!p) return DEFAULT_STORE_IMAGE;

  const candidates = [
    p.imagem,
    p.image,
    Array.isArray(p.images) ? p.images[0] : '',
    p.imageUrl,
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);

  for (const url of candidates) {
    if (!url.includes('wixstatic.com') && !url.startsWith('/products/loja/')) {
      return url;
    }
  }

  const idKey = String(p.id || '').trim();
  if (idKey && STORE_PRODUCT_IMAGE_MAP[idKey]) {
    return STORE_PRODUCT_IMAGE_MAP[idKey];
  }

  const nameNorm = normalizeText(p.nome || p.name);
  if (nameNorm && STORE_IMAGE_BY_NORMALIZED_NAME[nameNorm]) {
    return STORE_IMAGE_BY_NORMALIZED_NAME[nameNorm];
  }

  return DEFAULT_STORE_IMAGE;
}

export function belongsToStoreGroup(p: any): boolean {
  if (!p) return false;
  if (String(p.id || '').startsWith('soho_loja_')) return false;
  const groups = String(p.grupo || '')
    .split(',')
    .map((g) => g.trim().toLowerCase());
  const cat = p.categoria || p.category || '';
  return (
    groups.includes('/loja') ||
    groups.includes('loja') ||
    Boolean(p.partnerId) ||
    isStoreCategory(cat) ||
    String(p.id || '').startsWith('hunter_loja_')
  );
}

export function isStoreProductRecord(p: any): boolean {
  if (!belongsToStoreGroup(p)) return false;
  if (p.ativo === false || p.oculto === true || p.status === 'inativo' || p.showOnSite === false) {
    return false;
  }
  return true;
}

async function isCurrentUserAdmin(): Promise<boolean> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return false;
  if (user.email === 'ocristianogarcia@gmail.com') return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', user.uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

export async function syncOfficialStoreCatalog(): Promise<{ partnersCount: number; productsCount: number }> {
  const now = Date.now();
  await setDoc(
    doc(db, 'system_settings', 'store-partners'),
    {
      partners: OFFICIAL_STORE_PARTNERS,
      pickupOnly: true,
      updatedAt: now,
    },
    { merge: true }
  );

  for (const prod of STORE_EXAMPLE_PRODUCTS) {
    const { id, ...fields } = prod;
    const payload = {
      ...fields,
      createdAt: now,
      updatedAt: now,
    };
    await Promise.all([
      setDoc(doc(db, 'pdv_produtos', id), payload, { merge: true }),
      setDoc(doc(db, 'loja', id), payload, { merge: true }),
    ]);
  }

  await setDoc(
    doc(db, 'system_settings', 'store-config'),
    {
      active: true,
      examplesSeeded: true,
      hunterPartnerCatalogSeeded: true,
      pickupOnly: true,
      updatedAt: now,
    },
    { merge: true }
  );

  return {
    partnersCount: OFFICIAL_STORE_PARTNERS.length,
    productsCount: STORE_EXAMPLE_PRODUCTS.length,
  };
}

export async function seedStoreExampleProductsIfNeeded(): Promise<boolean> {
  try {
    const adminOk = await isCurrentUserAdmin();
    if (!adminOk) return false;

    const [cfgSnap, pdvSnap, lojaSnap] = await Promise.all([
      getDoc(doc(db, 'system_settings', 'store-config')),
      getDocs(collection(db, 'pdv_produtos')),
      getDocs(collection(db, 'loja')),
    ]);

    const cfgData = cfgSnap.exists() ? cfgSnap.data() : {};
    if (cfgData?.hunterPartnerCatalogSeeded === true) {
      return false;
    }

    const hasHunterStoreItems =
      pdvSnap.docs.some((d) => belongsToStoreGroup({ id: d.id, ...d.data() })) ||
      lojaSnap.docs.some(
        (d) =>
          d.id !== '_schema_init' &&
          d.id !== '_init' &&
          !d.id.startsWith('soho_loja_') &&
          !d.data()?.deletedPlaceholder &&
          Boolean(d.data()?.nome)
      );

    if (hasHunterStoreItems) {
      await setDoc(
        doc(db, 'system_settings', 'store-config'),
        { hunterPartnerCatalogSeeded: true, updatedAt: Date.now() },
        { merge: true }
      );
      return false;
    }

    await syncOfficialStoreCatalog();
    return true;
  } catch (err) {
    console.warn('Não foi possível gravar os produtos parceiros da loja automaticamente:', err);
    return false;
  }
}
