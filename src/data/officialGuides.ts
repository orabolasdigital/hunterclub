import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface OfficialGuide {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  imageUrl: string;
  createdAt: number;
  dataPublicacaoOriginal: number;
  dataUltimaAtualizacao?: number;
  author: string;
  authors: string[];
  authorId: string;
  slug: string;
  slugHistory?: string[];
  category: string;
  status: 'published' | 'draft' | 'subscriber';
  visible: boolean;
  type: 'guide';
  tags: string[];
  hashtags: string[];
  keywords: string;
  seoTitle: string;
  seoDescription: string;
  seoNoindex?: boolean;
  relatedPosts: string[];
  geoRegion: string;
  geoPlacename: string;
  geoPosition: string;
  geoAddress: string;
  likes: number;
  views: number;
  isOfficialDefault?: boolean;
  forceOfficialOverride?: boolean;
}

const DEFAULT_GEO = {
  geoRegion: 'BR-SP',
  geoPlacename: 'Santa Cecília, São Paulo - SP',
  geoPosition: '-23.5419;-46.6476',
  geoAddress: 'Avenida São João, 1570 — Loja 05, Santa Cecília, São Paulo – SP, CEP 01211-000',
};

const NIGHT_IMAGES = {
  round:
    'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=80',
  naked:
    'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1400&q=80',
  fetiche:
    'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1400&q=80',
  match:
    'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1400&q=80',
};

export const OFFICIAL_UPGRADE_GUIDES: OfficialGuide[] = [
  {
    id: 'hunter-guia-quinta-hotbar-climax',
    slug: 'quinta-feira-hotbar-climax-hunter-club-sao-paulo',
    title: '🍻 Quinta-feira é dia de HOTBAR CLIMAX: o after work masculino no coração de São Paulo',
    excerpt:
      'Deixe o expediente para trás e descubra a quinta-feira mais provocante de Santa Cecília. Happy Hour das 17h às 19h por R$ 15 com drink incluso, cruising no Subsolo e música no Centro de SP.',
    imageUrl: NIGHT_IMAGES.round,
    createdAt: new Date('2026-12-17T12:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2026-12-17T12:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-17T12:00:00-03:00').getTime(),
    author: 'Editorial Hunter Club',
    authors: ['Editorial Hunter Club'],
    authorId: 'admin',
    category: 'QUINTA-FEIRA • HOTBAR CLIMAX',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['HotBar Climax', 'Quinta-feira', 'After Work', 'Cruising SP', 'Santa Cecília'],
    hashtags: ['#AfterWork', '#Daddy', '#Mature', '#Cruising', '#HappyHour', '#HotbarClimax'],
    keywords:
      'hotbar climax hunter club, quinta feira cruising sao paulo, after work gay sp, happy hour santa cecilia, clube adulto masculino centro sp',
    seoTitle: 'Quinta-feira HOTBAR CLIMAX | Hunter Club São Paulo',
    seoDescription:
      'Conheça o HOTBAR CLIMAX às quintas-feiras no Hunter Club em Santa Cecília: 17h às 22h, Happy Hour por R$ 15 com 1 drink até 19h, Subsolo cruising e muito mais.',
    seoNoindex: false,
    relatedPosts: [
      'hunter-guia-sexta-hotbar-naked',
      'hunter-guia-sabado-hotbar-fetiche',
      'hunter-guia-domingo-hotbar-match',
    ],
    ...DEFAULT_GEO,
    likes: 42,
    views: 310,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <h2>A pausa que o seu expediente merecia — bem no Centro de São Paulo</h2>
      <p>Quando o relógio bate 17h na quinta-feira, o <strong>Hunter Club</strong> acende as luzes neon lilás elétrico para receber o <strong>🍻 HOTBAR CLIMAX</strong>. Pensado para quem quer virar a chave depois do trabalho sem esperar o fim de semana chegar, o evento combina bar completo, trilha urbana envolvente e uma atmosfera masculina descontraída, discreta e sem julgamentos.</p>

      <h3>Quem você encontra na quinta-feira</h3>
      <p>O <strong>HOTBAR CLIMAX</strong> reúne <strong>executivos, trabalhadores, homens maduros, discretos e frequentadores de diferentes perfis</strong> que valorizam boas conversas no balcão, olhares diretos e conexões reais com total respeito e consentimento.</p>

      <h3>Dois ambientes independentes para viver a noite do seu jeito</h3>
      <ul>
        <li><strong>SUBSOLO (Andar Inferior):</strong> o coração do HOTBAR — ampla pista, bar, áreas de convivência, espaços cruising, darkroom e ambientes reservados com iluminação intimista.</li>
        <li><strong>HANGAR (Andar Superior):</strong> pista de dança com estrutura industrial de som e iluminação que recebe festas parceiras selecionadas após as 22h (como a <strong>THE MANS</strong> na Parceria Hunter).</li>
        <li><strong>Estrutura completa:</strong> chapelaria segura para guardar sua mochila ou bolsa do trabalho, banheiros amplos e equipe atenta durante toda a operação.</li>
      </ul>

      <h3>Horários, Happy Hour e Ingressos</h3>
      <ul>
        <li><strong>Programação HOTBAR CLIMAX:</strong> Toda quinta-feira, das <strong>17h às 22h</strong>.</li>
        <li><strong>Happy Hour (Voucher no site):</strong> Chegando entre <strong>17h e 19h</strong> com voucher emitido em <code>/voucher</code>, você paga apenas <strong>R$ 15 e ganha 1 drink</strong>.</li>
        <li><strong>Ingresso Antecipado (site):</strong> <strong>R$ 25</strong> com entrada garantida e mais agilidade na recepção.</li>
        <li><strong>Bilheteria no balcão:</strong> <strong>R$ 35</strong>.</li>
        <li><strong>Endereço:</strong> Avenida São João, 1570 — Loja 05, Santa Cecília (a poucos passos do metrô Santa Cecília). Exclusivo para maiores de 18 anos com documento oficial com foto.</li>
      </ul>
    `,
  },
  {
    id: 'hunter-guia-sexta-hotbar-naked',
    slug: 'sexta-feira-hotbar-naked-hunter-club-sao-paulo',
    title: '🔥 Sexta-feira é HOTBAR NAKED: liberdade corporal e naturismo masculino no Subsolo',
    excerpt:
      'Sem amarras, sem rótulos e sem julgamentos: a sexta-feira do Hunter Club celebra todos os biotipos em uma atmosfera intimista, segura e provocante em Santa Cecília.',
    imageUrl: NIGHT_IMAGES.naked,
    createdAt: new Date('2026-12-17T11:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2026-12-17T11:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-17T11:00:00-03:00').getTime(),
    author: 'Editorial Hunter Club',
    authors: ['Editorial Hunter Club'],
    authorId: 'admin',
    category: 'SEXTA-FEIRA • HOTBAR NAKED',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['HotBar Naked', 'Sexta-feira', 'Naturismo', 'Underwear', 'Jockstrap'],
    hashtags: ['#Naked', '#Naturismo', '#Underwear', '#Jockstrap', '#BodyPositive', '#HotbarNaked'],
    keywords:
      'hotbar naked hunter club, sexta feira naked sao paulo, festa naturista masculina sp, jockstrap underwear cruising santa cecilia',
    seoTitle: 'Sexta-feira HOTBAR NAKED | Hunter Club São Paulo',
    seoDescription:
      'Viva a liberdade do HOTBAR NAKED às sextas no Hunter Club SP: 17h às 22h, cultura naturista masculina, chapelaria completa, Happy Hour R$ 15 até 19h e Parceria Hunter após 22h.',
    seoNoindex: false,
    relatedPosts: [
      'hunter-guia-sabado-hotbar-fetiche',
      'hunter-guia-quinta-hotbar-climax',
      'hunter-guia-domingo-hotbar-match',
    ],
    ...DEFAULT_GEO,
    likes: 58,
    views: 425,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <h2>A sexta-feira dedicada à autenticidade e à liberdade dos corpos</h2>
      <p>No <strong>Hunter Club</strong>, a sexta-feira ganha tom âmbar intenso com o <strong>🔥 HOTBAR NAKED</strong> — uma experiência criada para homens adultos que valorizam a cultura naturista masculina, a leveza e a confiança de circular nu, de cueca ou de jockstrap em um espaço acolhedor e livre de julgamentos.</p>

      <h3>Público e atmosfera da noite</h3>
      <p>O <strong>HOTBAR NAKED</strong> atrai <strong>naturistas, admiradores da estética masculina e frequentadores de todas as idades e biotipos</strong>. Aqui, a diversidade corporal é celebrada e a regra de ouro é inegociável: <strong>consentimento acima de tudo</strong> e respeito total aos limites de cada pessoa.</p>

      <h3>Estrutura pensada para o seu conforto e privacidade</h3>
      <ul>
        <li><strong>Chapelaria organizada:</strong> guarde suas roupas e pertences com praticidade logo na entrada e aproveite a noite leve.</li>
        <li><strong>SUBSOLO (Andar Inferior):</strong> pista climatizada, bar completo, áreas de convivência, darkroom e zonas cruising onde fotos e vídeos são estritamente proibidos para garantir máxima discrição.</li>
        <li><strong>Estique na Parceria Hunter (22h às 05h):</strong> às sextas selecionadas, o <strong>HANGAR</strong> recebe grandes produções parceiras como a <strong>BRUTUS</strong>, com ingressos independentes vendidos por lotes.</li>
      </ul>

      <h3>Serviço Oficial — Toda Sexta-feira</h3>
      <ul>
        <li><strong>Horário HOTBAR NAKED:</strong> <strong>17h às 22h</strong>.</li>
        <li><strong>Traje sugerido:</strong> nu, cueca ou jockstrap (conforme sua zona de conforto).</li>
        <li><strong>Happy Hour (17h às 19h):</strong> emita seu voucher gratuito em <code>/voucher</code> e entre por <strong>R$ 15 com 1 drink incluso</strong>.</li>
        <li><strong>Ingressos:</strong> <strong>R$ 25 antecipado no site</strong> | <strong>R$ 35 no balcão</strong>.</li>
        <li><strong>Localização:</strong> Av. São João, 1570 — Loja 05, Santa Cecília, São Paulo (+18 com documento oficial com foto).</li>
      </ul>
    `,
  },
  {
    id: 'hunter-guia-sabado-hotbar-fetiche',
    slug: 'sabado-hotbar-fetiche-hunter-club-sao-paulo',
    title: '⛓️ Sábado é HOTBAR FETICHE: couro, harness, atitude e intensidade em Santa Cecília',
    excerpt:
      'A noite mais intensa da semana no Hunter Club reúne a comunidade leather, admiradores de acessórios e curiosos pela estética fetichista masculina em uma atmosfera urbana neon.',
    imageUrl: NIGHT_IMAGES.fetiche,
    createdAt: new Date('2026-12-17T10:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2026-12-17T10:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-17T10:00:00-03:00').getTime(),
    author: 'Editorial Hunter Club',
    authors: ['Editorial Hunter Club'],
    authorId: 'admin',
    category: 'SÁBADO • HOTBAR FETICHE',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['HotBar Fetiche', 'Sábado', 'Leather', 'Harness', 'Gear'],
    hashtags: ['#Fetish', '#Leather', '#Harness', '#Gear', '#Rubber', '#HotbarFetiche'],
    keywords:
      'hotbar fetiche hunter club, festa leather sao paulo, sabado fetish gay sp, harness gear cruising santa cecilia',
    seoTitle: 'Sábado HOTBAR FETICHE | Hunter Club São Paulo',
    seoDescription:
      'Sábado é dia de HOTBAR FETICHE no Hunter Club SP: couro, harness, botas e gear das 17h às 22h no Subsolo, vitrine de lojistas parceiros e festas após 22h no Hangar.',
    seoNoindex: false,
    relatedPosts: [
      'hunter-guia-sexta-hotbar-naked',
      'hunter-guia-domingo-hotbar-match',
      'hunter-guia-quinta-hotbar-climax',
    ],
    ...DEFAULT_GEO,
    likes: 71,
    views: 512,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <h2>Personalidade, couro e liberdade no ponto alto do fim de semana</h2>
      <p>Iluminado pelo rosa neon marcante da identidade Hunter, o sábado pertence ao <strong>⛓️ HOTBAR FETICHE</strong>. É o encontro oficial da cena fetichista masculina no Centro de São Paulo — um ambiente urbano, provocante e respeitoso onde cada detalhe do visual conta uma história.</p>

      <h3>Público e estética da noite</h3>
      <p>O <strong>HOTBAR FETICHE</strong> reúne <strong>fetichistas, leathermen, fãs de harness, botas, neoprene, rubber e acessórios</strong>, além de homens curiosos em explorar essa cultura com segurança e acolhimento. Lembrando sempre: a vestimenta de alguém é expressão pessoal e nunca autorização sem consentimento explícito.</p>

      <h3>Espaços do Hunter Club & Vitrine de Lojistas Parceiros</h3>
      <ul>
        <li><strong>SUBSOLO (17h às 22h):</strong> pista com som encorpado, bar, darkroom, áreas reservadas e ambientes cruising com privacidade total.</li>
        <li><strong>Loja Hunter Parceira:</strong> precisa de um harness, jockstrap, coleira ou lubrificante antes de descer para o Subsolo? Compre online na nossa <strong>Loja</strong> com marcas parceiras de couro e gear e retire diretamente no balcão na hora do evento.</li>
        <li><strong>HANGAR (Parceria Hunter — 22h às 05h):</strong> sábados selecionados recebem grandes festas parceiras como a <strong>GNTLEMAN'S</strong>, prolongando a energia até o amanhecer.</li>
      </ul>

      <h3>Serviço Oficial — Todo Sábado</h3>
      <ul>
        <li><strong>Horário HOTBAR FETICHE:</strong> <strong>17h às 22h</strong>.</li>
        <li><strong>Traje:</strong> acessórios e vestimentas temáticas sugeridos (couro, harness, botas, gear, jockstrap).</li>
        <li><strong>Happy Hour (17h às 19h):</strong> <strong>R$ 15 + 1 drink</strong> com voucher emitido em <code>/voucher</code>.</li>
        <li><strong>Ingressos:</strong> <strong>R$ 25 antecipado no site</strong> | <strong>R$ 35 no balcão</strong>.</li>
        <li><strong>Endereço:</strong> Av. São João, 1570 — Loja 05, Santa Cecília, São Paulo (+18).</li>
      </ul>
    `,
  },
  {
    id: 'hunter-guia-domingo-hotbar-match',
    slug: 'domingo-hotbar-match-hunter-club-sao-paulo',
    title: '😈 Domingo é HOTBAR MATCH: saia da tela do celular e viva conexões reais no Hunter',
    excerpt:
      'Chega de passar o domingo deslizando perfis nos aplicativos. O HOTBAR MATCH transforma o fim de tarde em Santa Cecília no ponto de encontro para solteiros, casais e amigos.',
    imageUrl: NIGHT_IMAGES.match,
    createdAt: new Date('2026-12-17T09:00:00-03:00').getTime(),
    dataPublicacaoOriginal: new Date('2026-12-17T09:00:00-03:00').getTime(),
    dataUltimaAtualizacao: new Date('2026-12-17T09:00:00-03:00').getTime(),
    author: 'Editorial Hunter Club',
    authors: ['Editorial Hunter Club'],
    authorId: 'admin',
    category: 'DOMINGO • HOTBAR MATCH',
    status: 'published',
    visible: true,
    type: 'guide',
    tags: ['HotBar Match', 'Domingo', 'Conexões Reais', 'Cruising', 'Gay SP'],
    hashtags: ['#Match', '#Dating', '#Cruising', '#GaySP', '#ConexoesReais', '#HotbarMatch'],
    keywords:
      'hotbar match hunter club, domingo gay sao paulo, encontro masculino centro sp, cruising domingo santa cecilia',
    seoTitle: 'Domingo HOTBAR MATCH | Hunter Club São Paulo',
    seoDescription:
      'Encerre o fim de semana no HOTBAR MATCH aos domingos no Hunter Club SP: 17h às 22h, Happy Hour R$ 15 com drink até 19h, solteiros, casais e conexões reais fora dos apps.',
    seoNoindex: false,
    relatedPosts: [
      'hunter-guia-quinta-hotbar-climax',
      'hunter-guia-sexta-hotbar-naked',
      'hunter-guia-sabado-hotbar-fetiche',
    ],
    ...DEFAULT_GEO,
    likes: 49,
    views: 368,
    isOfficialDefault: true,
    forceOfficialOverride: true,
    content: `
      <h2>Menos tela, mais olho no olho: o domingo feito para encontros reais</h2>
      <p>O <strong>😈 HOTBAR MATCH</strong> encerra o fim de semana em laranja vibrante com a proposta mais direta da noite paulistana: tirar você dos aplicativos e colocar todo mundo no mesmo espaço para conversar, flertar, brindar e viver encontros espontâneos sem filtros.</p>

      <h3>Quem frequenta o domingo do Hunter Club</h3>
      <p>Um público leve e diverso formado por <strong>solteiros, casais abertos, grupos de amigos e homens interessados em conhecer gente nova</strong> — seja para curtir um bom drink no bar, dançar ou explorar os ambientes mais reservados do clube.</p>

      <h3>Ambientes integrados para cada ritmo de domingo</h3>
      <ul>
        <li><strong>Bar & Áreas de Convivência:</strong> o lugar ideal para quebrar o gelo, pedir um drink no Happy Hour e puxar conversa sem pressa.</li>
        <li><strong>SUBSOLO (Cruising & Darkroom):</strong> quando o clima esquenta, os ambientes reservados oferecem discrição, conforto e liberdade com respeito absoluto.</li>
        <li><strong>HANGAR (Festas Parceiras após 22h):</strong> em domingos especiais, a noite continua na Parceria Hunter com edições parceiras como a <strong>MUCHACHOS</strong>.</li>
      </ul>

      <h3>Serviço Oficial — Todo Domingo</h3>
      <ul>
        <li><strong>Horário HOTBAR MATCH:</strong> <strong>17h às 22h</strong>.</li>
        <li><strong>Happy Hour (17h às 19h):</strong> emita o voucher em <code>/voucher</code> e pague <strong>R$ 15 já com 1 drink incluso</strong>.</li>
        <li><strong>Ingressos:</strong> <strong>R$ 25 antecipado no site</strong> | <strong>R$ 35 no balcão</strong>.</li>
        <li><strong>Endereço:</strong> Avenida São João, 1570 — Loja 05, Santa Cecília, São Paulo (próximo ao metrô Santa Cecília • +18).</li>
      </ul>
    `,
  },
];

export function isLegacyRemovedGuide(docItem: { id?: string; title?: string; slug?: string }): boolean {
  if (!docItem) return true;
  const id = String(docItem.id || '').toLowerCase();
  const title = String(docItem.title || '').toLowerCase();
  const slug = String(docItem.slug || '').toLowerCase();

  if (id === '_schema_init' || id === '_init') return true;
  if (id.startsWith('soho-') || id.startsWith('upgrade-')) return true;
  if (
    slug.includes('clube-soho') ||
    slug.includes('brasilia') ||
    slug.includes('soho-trends') ||
    slug.includes('clube-dos-cuecas')
  ) {
    return true;
  }
  if (
    title.includes('clube soho') ||
    title.includes('sauna') ||
    title.includes('clube dos cuecas') ||
    title.includes('setor comercial sul') ||
    title.includes('segundona') ||
    title.includes('karalhoke') ||
    title.includes('upgrade boys') ||
    title.includes('400m²')
  ) {
    return true;
  }
  return false;
}

export function findOfficialGuideBySlugOrId(slugOrId?: string): OfficialGuide | undefined {
  if (!slugOrId) return undefined;
  const raw = slugOrId.trim().toLowerCase();
  const clean = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');

  return OFFICIAL_UPGRADE_GUIDES.find((g) => {
    if (g.id.toLowerCase() === raw) return true;
    if (g.slug.toLowerCase() === raw) return true;
    if (g.slugHistory?.some((h) => h.toLowerCase() === raw)) return true;
    const gSlugClean = g.slug
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
      .toLowerCase();
    const gTitleClean = g.title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
      .toLowerCase();
    return gSlugClean === clean || gTitleClean === clean;
  });
}

export function mergeWithOfficialGuides<
  T extends {
    id: string;
    slug?: string;
    title?: string;
    status?: string;
    visible?: boolean;
    createdAt?: number;
    dataPublicacaoOriginal?: number;
    dataUltimaAtualizacao?: number;
  }
>(firestoreDocs: T[], options?: { includeDrafts?: boolean }): any[] {
  const includeDrafts = Boolean(options?.includeDrafts);

  const cleanFirestore = (Array.isArray(firestoreDocs) ? firestoreDocs : []).filter((docItem) => {
    if (!docItem || !docItem.id) return false;
    if (isLegacyRemovedGuide(docItem)) return false;
    return true;
  });

  const matchedOfficialIds = new Set<string>();

  const findOfficialMatch = (item: T): OfficialGuide | undefined => {
    return OFFICIAL_UPGRADE_GUIDES.find((o) => {
      if (o.id === item.id) return true;
      if (item.slug && (o.slug === item.slug || o.slugHistory?.includes(item.slug))) return true;
      return false;
    });
  };

  const merged: any[] = [];

  for (const item of cleanFirestore) {
    if (!includeDrafts && (item.visible === false || item.status === 'draft')) {
      continue;
    }
    const official = findOfficialMatch(item);
    if (official) {
      matchedOfficialIds.add(official.id);
      merged.push({
        ...official,
        ...item,
        likes: Math.max(Number((item as any).likes || 0), official.likes),
        views: Math.max(Number((item as any).views || 0), official.views),
      });
    } else {
      merged.push(item);
    }
  }

  for (const official of OFFICIAL_UPGRADE_GUIDES) {
    if (!matchedOfficialIds.has(official.id)) {
      merged.push(official);
    }
  }

  return merged.sort((a, b) => {
    const timeA = new Date(a.createdAt || a.dataPublicacaoOriginal || 0).getTime();
    const timeB = new Date(b.createdAt || b.dataPublicacaoOriginal || 0).getTime();
    return timeB - timeA;
  });
}

export async function syncOfficialHunterGuidesToFirestore(): Promise<{
  removedLegacy: number;
  savedCount: number;
}> {
  let removedLegacy = 0;
  let savedCount = 0;

  const snap = await getDocs(collection(db, 'guides'));
  for (const d of snap.docs) {
    const data = d.data() as any;
    if (isLegacyRemovedGuide({ id: d.id, title: data?.title, slug: data?.slug })) {
      await deleteDoc(doc(db, 'guides', d.id));
      removedLegacy++;
    }
  }

  const now = Date.now();
  for (const guide of OFFICIAL_UPGRADE_GUIDES) {
    const { id, isOfficialDefault, forceOfficialOverride, ...fields } = guide;
    await setDoc(
      doc(db, 'guides', id),
      {
        ...fields,
        createdAt: guide.createdAt || now,
        dataUltimaAtualizacao: now,
      },
      { merge: true }
    );
    savedCount++;
  }

  // Limpa também quaisquer clippings antigos no Firestore (coleção clipping)
  try {
    const clipSnap = await getDocs(collection(db, 'clipping'));
    for (const d of clipSnap.docs) {
      if (d.id === '_init' || d.id === '_schema_init') continue;
      const data = d.data() as any;
      const url = String(data?.url || data?.link || '').toLowerCase();
      if (
        url.includes('guiagaybrasilia') ||
        url.includes('clube-soho') ||
        url.includes('rg-bar-club') ||
        url.includes('rgbarclub') ||
        d.id.startsWith('clip_0')
      ) {
        await deleteDoc(doc(db, 'clipping', d.id));
      }
    }
  } catch {
    // silencioso
  }

  return { removedLegacy, savedCount };
}
