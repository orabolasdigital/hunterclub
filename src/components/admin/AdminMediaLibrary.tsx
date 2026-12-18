import React, { useEffect, useMemo, useState } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from '../../lib/pdvDb';
import { db } from '../../lib/firebase';
import { AdminHeader } from './ui/AdminHeader';
import { BRAND_LOGOS, IMAGES, STOCK_NIGHTCLUB_MEN_IMAGES, VIDEOS } from '../../data/assets';
import { OFFICIAL_EVENTS } from '../../data/officialSchedule';
import { STORE_EXAMPLE_PRODUCTS } from '../../data/officialStoreCatalog';
import { OFFICIAL_UPGRADE_GUIDES } from '../../data/officialGuides';
import {
  LinkSimple,
  Trash,
  Copy,
  Check,
  Broom,
  VideoCamera,
  Image as ImageIcon,
  Plus,
  MagnifyingGlass,
  ArrowSquareOut,
  WarningCircle,
  CheckCircle,
} from '@phosphor-icons/react';

interface MediaLinkItem {
  id: string;
  name: string;
  url: string;
  mediaType: 'image' | 'video';
  folder: string;
  source: 'system' | 'drive';
  origin?: string;
  createdAt: number;
}

const DRIVE_FOLDERS = [
  'Todas',
  'Marca & Logos',
  'Equipe',
  'Ambientes',
  'Eventos',
  'Banners',
  'Interativos & DJs',
  'Bar & Produtos',
  'Loja Parceira',
  'Guias',
  'Páginas',
  'Vídeos',
  'Outros',
];

const LEGACY_PROJECT_MARKERS = [
  'clubesoho',
  'clube-soho',
  'rgbarclub',
  'upgradeclub',
  'upgrade-club',
  'themans',
  'rhinos',
  '/products/',
  '/djs/',
  '/assets/aistudio/',
  '/images/loja/',
  '02c8e0_e200cc549b5544b18c489de012e9bb65',
  '02c8e0_17884b410e694846b144d941354e4b2f',
  '02c8e0_827767fb2fad49289a2f2533ed345909',
  '02c8e0_c9a924fb8b264b11acdba8b2e5c5cde2',
  '02c8e0_c9f64999485248aba58a64d3019b14cf',
  '02c8e0_8339ee70c1ac42998413ce3e243ac3fb',
  '02c8e0_920333e9155c46859e2ca2530f4373fb',
  '02c8e0_f3e6990e6f6a467492de2636e942a4df',
  '02c8e0_1d05953a9013479f9955feb60a3e0ff0',
  '02c8e0_0e33b56e4a34448aa14c443394f9918b',
  '02c8e0_d33212751696481c8799745d56313db1',
  '02c8e0_8e6915207e8b4599b10e868970ca2812',
  '02c8e0_055b43fa8ea24c1a91a252c3e2341fcf',
  '02c8e0_4bf1e8b5448a4b5e941539840ede0c44',
  '02c8e0_7a97b0cadd6c490199da86f839632b9e',
  '02c8e0_101d7656d17447b48fa86f448c86c89e',
  '02c8e0_818ef746528c480face6535e160f9c9f',
  '02c8e0_dc0421d360a244349b499fcc0defc992',
  '02c8e0_2aa672de0b0742d78cb4e3ec27c9787c',
  '02c8e0_5ae9bb780eba446bb4f91e6dcd1f550b',
  'wix_1781725028931_dv8245',
];

const NON_MEDIA_URL_MARKERS = [
  'wa.me/',
  'api.whatsapp.com',
  'instagram.com',
  'facebook.com',
  'tiktok.com',
  'x.com/',
  'twitter.com/',
  'shotgun.live',
  'google.com/maps',
  'maps.app.goo.gl',
  'maps.google.com',
  'google.com/search',
  'fonts.googleapis.com',
  'mercadopago.com',
  'mercadolibre.com',
  'pagseguro.uol',
  'spotify.com',
  'soundcloud.com',
];

const IMAGE_FIELD_HINTS = [
  'image',
  'imagem',
  'img',
  'photo',
  'foto',
  'banner',
  'logo',
  'avatar',
  'cover',
  'capa',
  'thumb',
  'media',
  'midia',
  'poster',
  'background',
  'icon',
  'favicon',
];

const VIDEO_FIELD_HINTS = ['video', 'trailer', 'reel', 'clip', 'stream'];

function isLegacyOrInvalidUrl(url?: string): boolean {
  const clean = String(url || '').trim().toLowerCase();
  if (!clean) return true;
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    return true;
  }
  return LEGACY_PROJECT_MARKERS.some((marker) => clean.includes(marker));
}

function isVideoUrl(url: string): boolean {
  const low = url.toLowerCase();
  return (
    /\.(mp4|webm|mov|m3u8|ogg|ogv)(\?|#|$)/i.test(low) ||
    low.includes('youtube.com/watch') ||
    low.includes('youtube.com/embed') ||
    low.includes('youtube.com/shorts') ||
    low.includes('youtu.be/') ||
    low.includes('vimeo.com/') ||
    low.includes('/video/')
  );
}

function isImageUrl(url: string): boolean {
  const low = url.toLowerCase();
  return (
    /\.(png|jpe?g|webp|gif|svg|avif|bmp)(\?|#|$)/i.test(low) ||
    low.includes('static.wixstatic.com/media/') ||
    low.includes('images.unsplash.com/') ||
    low.includes('firebasestorage.googleapis.com/') ||
    low.includes('storage.googleapis.com/') ||
    low.includes('res.cloudinary.com/') ||
    low.includes('i.imgur.com/') ||
    low.includes('lh3.googleusercontent.com/') ||
    low.includes('cdn.')
  );
}

function isRecognizedMediaUrl(url: string, fieldHint?: string): boolean {
  const low = url.toLowerCase();
  if (NON_MEDIA_URL_MARKERS.some((m) => low.includes(m))) return false;
  if (isVideoUrl(low) || isImageUrl(low)) return true;
  if (fieldHint) {
    const keyLow = fieldHint.toLowerCase();
    if (
      IMAGE_FIELD_HINTS.some((h) => keyLow.includes(h)) ||
      VIDEO_FIELD_HINTS.some((h) => keyLow.includes(h))
    ) {
      return true;
    }
  }
  return false;
}

function detectMediaType(url: string, explicit?: string, fieldHint?: string): 'image' | 'video' {
  if (explicit === 'video') return 'video';
  if (isVideoUrl(url)) return 'video';
  if (fieldHint && VIDEO_FIELD_HINTS.some((h) => fieldHint.toLowerCase().includes(h)) && !isImageUrl(url)) {
    return 'video';
  }
  return 'image';
}

function extractMediaFromRecord(
  value: unknown,
  label: string,
  folder: string,
  origin: string,
  onFound: (url: string, name: string, folder: string, mediaType: 'image' | 'video', origin: string) => void,
  fieldKey = '',
  depth = 0
) {
  if (depth > 5 || value === null || value === undefined) return;
  if (typeof value === 'string') {
    const clean = value.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) return;
    if (isLegacyOrInvalidUrl(clean)) return;
    if (!isRecognizedMediaUrl(clean, fieldKey)) return;
    const mediaType = detectMediaType(clean, undefined, fieldKey);
    onFound(clean, label, mediaType === 'video' ? 'Vídeos' : folder, mediaType, origin);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, idx) => {
      extractMediaFromRecord(
        item,
        value.length > 1 ? `${label} #${idx + 1}` : label,
        folder,
        origin,
        onFound,
        fieldKey,
        depth + 1
      );
    });
    return;
  }
  if (typeof value === 'object') {
    const obj = value as Record<string, unknown>;
    const nestedTitle =
      (typeof obj.title === 'string' && obj.title.trim()) ||
      (typeof obj.titulo === 'string' && obj.titulo.trim()) ||
      (typeof obj.name === 'string' && obj.name.trim()) ||
      (typeof obj.nome === 'string' && obj.nome.trim()) ||
      (typeof obj.label === 'string' && obj.label.trim()) ||
      '';
    const nextLabel = nestedTitle && !label.includes(nestedTitle) ? `${label} — ${nestedTitle}` : label;
    Object.entries(obj).forEach(([k, v]) => {
      extractMediaFromRecord(v, nextLabel, folder, origin, onFound, k, depth + 1);
    });
  }
}

function collectStaticProjectMediaLinks(): MediaLinkItem[] {
  const seen = new Set<string>();
  const list: MediaLinkItem[] = [];
  const push = (
    id: string,
    name: string,
    url: string | undefined,
    folder: string,
    origin: string,
    mediaType?: 'image' | 'video'
  ) => {
    const clean = String(url || '').trim();
    if (!clean || isLegacyOrInvalidUrl(clean) || seen.has(clean)) return;
    seen.add(clean);
    const detected = detectMediaType(clean, mediaType);
    list.push({
      id,
      name,
      url: clean,
      mediaType: detected,
      folder: detected === 'video' ? 'Vídeos' : folder,
      source: 'system',
      origin,
      createdAt: 0,
    });
  };

  push('sys_logo_white', 'Logotipo Branco Hunter Club (Header / Footer)', BRAND_LOGOS.horizontalWhite, 'Marca & Logos', 'Identidade');
  push('sys_logo_icon', 'Logomarca / Ícone / Favicon / Maioridade (+18)', BRAND_LOGOS.squareColor, 'Marca & Logos', 'Identidade');
  push('sys_team_adino', 'Proprietário — Adino Cardoso', IMAGES.team.adino, 'Equipe', 'Sobre / Equipe');
  push('sys_team_hygor', 'Atendente Virtual WhatsApp — Hygor Castro', IMAGES.assistant.photo, 'Equipe', 'Atendimento');

  if (VIDEOS.institutional) {
    push('sys_video_inst', 'Vídeo Institucional Hunter Club', VIDEOS.institutional, 'Vídeos', 'Institucional', 'video');
  }

  Object.entries(STOCK_NIGHTCLUB_MEN_IMAGES).forEach(([key, url]) => {
    push(`sys_stock_${key}`, `Ambiente / Atmosfera (${key})`, url, 'Ambientes', 'Galeria Base');
  });

  Object.entries(IMAGES.spaces).forEach(([key, url]) => {
    push(`sys_space_${key}`, `Espaço — ${key}`, url, 'Ambientes', 'Espaços');
  });

  OFFICIAL_EVENTS.forEach((ev) => {
    push(`sys_ev_${ev.id}`, `Evento — ${ev.title}`, ev.imageUrl, 'Eventos', 'Agenda Oficial');
  });

  STORE_EXAMPLE_PRODUCTS.forEach((p) => {
    push(`sys_store_${p.id}`, `Loja (${p.partnerName}) — ${p.nome}`, p.imagem, 'Loja Parceira', 'Loja');
  });

  OFFICIAL_UPGRADE_GUIDES.forEach((g) => {
    push(`sys_guide_${g.id}`, `Guia — ${g.category}`, g.imageUrl, 'Guias', 'Guias');
  });

  return list;
}

const FIRESTORE_MEDIA_SOURCES: { collectionName: string; folder: string; label: string }[] = [
  { collectionName: 'events', folder: 'Eventos', label: 'Evento' },
  { collectionName: 'page_banners', folder: 'Banners', label: 'Banner' },
  { collectionName: 'gallery', folder: 'Ambientes', label: 'Galeria' },
  { collectionName: 'interativos', folder: 'Interativos & DJs', label: 'Interativo / DJ' },
  { collectionName: 'loja', folder: 'Loja Parceira', label: 'Produto Loja' },
  { collectionName: 'bar_items', folder: 'Bar & Produtos', label: 'Item Bar' },
  { collectionName: 'toys_items', folder: 'Bar & Produtos', label: 'Item Toys' },
  { collectionName: 'guides', folder: 'Guias', label: 'Guia' },
  { collectionName: 'massagem', folder: 'Equipe', label: 'Massagem' },
  { collectionName: 'site-content', folder: 'Páginas', label: 'Página' },
  { collectionName: 'settings', folder: 'Marca & Logos', label: 'Configuração' },
];

export function AdminMediaLibrary({ onBack }: { onBack: () => void }) {
  const [driveDocs, setDriveDocs] = useState<MediaLinkItem[]>([]);
  const [liveProjectMedia, setLiveProjectMedia] = useState<MediaLinkItem[]>([]);
  const [legacyDriveCount, setLegacyDriveCount] = useState(0);
  const [unusedDriveCount, setUnusedDriveCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState('Todas');
  const [typeFilter, setTypeFilter] = useState<'all' | 'image' | 'video'>('all');
  const [search, setSearch] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Novo link
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newFolder, setNewFolder] = useState('Outros');
  const [newType, setNewType] = useState<'image' | 'video'>('image');

  const staticSystemMedia = useMemo(() => collectStaticProjectMediaLinks(), []);

  const fetchAllMedia = async () => {
    setLoading(true);
    try {
      // 1. Varre coleções ativas do projeto no Firestore (imagens e vídeos em uso real)
      const discoveredMap = new Map<string, MediaLinkItem>();
      staticSystemMedia.forEach((item) => discoveredMap.set(item.url, item));

      await Promise.all(
        FIRESTORE_MEDIA_SOURCES.map(async ({ collectionName, folder, label }) => {
          try {
            const snap = await getDocs(collection(db, collectionName));
            snap.docs.forEach((d) => {
              const raw = d.data() as Record<string, unknown>;
              const docTitle =
                (typeof raw?.title === 'string' && raw.title.trim()) ||
                (typeof raw?.titulo === 'string' && raw.titulo.trim()) ||
                (typeof raw?.name === 'string' && raw.name.trim()) ||
                (typeof raw?.nome === 'string' && raw.nome.trim()) ||
                d.id;
              extractMediaFromRecord(
                raw,
                `${label} — ${docTitle}`,
                folder,
                collectionName,
                (url, name, resolvedFolder, mediaType, origin) => {
                  if (!discoveredMap.has(url)) {
                    discoveredMap.set(url, {
                      id: `live_${collectionName}_${d.id}_${discoveredMap.size}`,
                      name,
                      url,
                      mediaType,
                      folder: resolvedFolder,
                      source: 'system',
                      origin,
                      createdAt: 0,
                    });
                  }
                }
              );
            });
          } catch {
            // Coleção opcional indisponível — ignora sem quebrar o Drive
          }
        })
      );

      const activeUrlsSet = new Set<string>(discoveredMap.keys());
      setLiveProjectMedia(Array.from(discoveredMap.values()));

      // 2. Carrega links cadastrados manualmente no Drive
      const q = query(collection(db, 'drive_files'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const valid: MediaLinkItem[] = [];
      const seenDriveUrls = new Set<string>();
      let legacyFound = 0;
      let unusedFound = 0;

      snap.docs.forEach((d) => {
        const raw = d.data() as any;
        const url = String(raw?.url || '').trim();
        if (!url || isLegacyOrInvalidUrl(url) || seenDriveUrls.has(url)) {
          legacyFound++;
          return;
        }
        seenDriveUrls.add(url);
        const mediaType = detectMediaType(url, raw.type);
        const isInProject = activeUrlsSet.has(url);
        if (!isInProject) {
          unusedFound++;
        }
        valid.push({
          id: d.id,
          name: raw.name || 'Mídia sem título',
          url,
          mediaType,
          folder:
            mediaType === 'video'
              ? 'Vídeos'
              : raw.folder && DRIVE_FOLDERS.includes(raw.folder)
                ? raw.folder
                : 'Outros',
          source: 'drive',
          origin: isInProject ? 'Em uso + Drive' : 'Drive (Link Manual)',
          createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
        });
      });

      setDriveDocs(valid);
      setLegacyDriveCount(legacyFound);
      setUnusedDriveCount(unusedFound);
    } catch (err) {
      console.error('Erro ao carregar links do Drive:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllMedia();
  }, []);

  const allLinks = useMemo(() => {
    const map = new Map<string, MediaLinkItem>();
    // Prioriza metadados de links cadastrados no Drive, mas preserva TODOS os links ativos do projeto
    liveProjectMedia.forEach((item) => map.set(item.url, item));
    driveDocs.forEach((item) => {
      if (map.has(item.url)) {
        const existing = map.get(item.url)!;
        map.set(item.url, {
          ...item,
          origin: existing.origin ? `Em uso (${existing.origin})` : 'Em uso no Projeto',
        });
      } else {
        map.set(item.url, item);
      }
    });
    return Array.from(map.values());
  }, [driveDocs, liveProjectMedia]);

  const stats = useMemo(() => {
    const images = allLinks.filter((l) => l.mediaType === 'image').length;
    const videos = allLinks.filter((l) => l.mediaType === 'video').length;
    const inUse = liveProjectMedia.length;
    return { total: allLinks.length, images, videos, inUse, driveManual: driveDocs.length };
  }, [allLinks, liveProjectMedia, driveDocs]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allLinks.filter((item) => {
      if (typeFilter !== 'all' && item.mediaType !== typeFilter) return false;
      if (selectedFolder !== 'Todas') {
        if (selectedFolder === 'Vídeos') {
          if (item.mediaType !== 'video' && item.folder !== 'Vídeos') return false;
        } else if (item.folder !== selectedFolder) {
          return false;
        }
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.url.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q) ||
        (item.origin || '').toLowerCase().includes(q)
      );
    });
  }, [allLinks, selectedFolder, typeFilter, search]);

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = newUrl.trim();
    if (!cleanUrl || (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://'))) {
      setFeedback({ type: 'error', text: 'Informe uma URL válida começando com https://' });
      return;
    }
    if (isLegacyOrInvalidUrl(cleanUrl)) {
      setFeedback({
        type: 'error',
        text: 'Este link pertence a um projeto antigo ou inválido e não pode ser cadastrado no Hunter Club.',
      });
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      const resolvedType = detectMediaType(cleanUrl, newType);
      await addDoc(collection(db, 'drive_files'), {
        name: newName.trim() || 'Mídia Hunter Club',
        url: cleanUrl,
        type: resolvedType,
        folder: resolvedType === 'video' ? 'Vídeos' : newFolder,
        createdAt: Date.now(),
      });
      setNewName('');
      setNewUrl('');
      setFeedback({ type: 'success', text: 'Link adicionado ao Drive com sucesso!' });
      await fetchAllMedia();
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Erro ao salvar link: ' + (err?.message || 'Erro inesperado') });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLink = async (item: MediaLinkItem) => {
    if (item.source !== 'drive') return;
    if (pendingDeleteId !== item.id) {
      setPendingDeleteId(item.id);
      return;
    }
    try {
      await deleteDoc(doc(db, 'drive_files', item.id));
      setDriveDocs((prev) => prev.filter((d) => d.id !== item.id));
      setPendingDeleteId(null);
      setFeedback({ type: 'success', text: `Link "${item.name}" removido do Drive.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Erro ao remover: ' + (err?.message || 'Erro inesperado') });
    }
  };

  const handleCleanLegacyLinks = async (includeUnused = false) => {
    setCleaning(true);
    setFeedback(null);
    try {
      const activeSet = new Set(liveProjectMedia.map((m) => m.url));
      const snap = await getDocs(collection(db, 'drive_files'));
      const seenUrls = new Set<string>();
      let removed = 0;

      for (const d of snap.docs) {
        const raw = d.data() as any;
        const url = String(raw?.url || '').trim();
        const isLegacyOrDup = !url || isLegacyOrInvalidUrl(url) || seenUrls.has(url);
        const isUnused = includeUnused && !activeSet.has(url);

        if (isLegacyOrDup || isUnused) {
          await deleteDoc(doc(db, 'drive_files', d.id));
          removed++;
        } else {
          seenUrls.add(url);
        }
      }

      await fetchAllMedia();
      setFeedback({
        type: 'success',
        text:
          removed > 0
            ? `Limpeza concluída: ${removed} link(s) ${includeUnused ? 'sem uso, duplicados ou de outros projetos' : 'antigos, duplicados ou de outros projetos'} foram removidos.`
            : 'Nenhum link antigo, duplicado ou de outro projeto encontrado. O Drive está limpo!',
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: 'Erro ao limpar links: ' + (err?.message || 'Erro inesperado') });
    } finally {
      setCleaning(false);
    }
  };

  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url).catch(() => {});
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl((curr) => (curr === url ? null : curr)), 1600);
  };

  return (
    <div className="w-full space-y-6">
      <AdminHeader title="Drive • Links de Mídias" onBack={onBack} />

      {/* Resumo de Mídias Ativas do Projeto */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4">
          <p className="text-[10px] font-oswald uppercase tracking-widest text-gray-400">Links Ativos</p>
          <p className="text-2xl font-oswald font-bold text-white mt-1">{stats.total}</p>
        </div>
        <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4">
          <p className="text-[10px] font-oswald uppercase tracking-widest text-gray-400">Imagens</p>
          <p className="text-2xl font-oswald font-bold text-[#C084FC] mt-1">{stats.images}</p>
        </div>
        <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4">
          <p className="text-[10px] font-oswald uppercase tracking-widest text-gray-400">Vídeos</p>
          <p className="text-2xl font-oswald font-bold text-[#F50080] mt-1">{stats.videos}</p>
        </div>
        <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-4">
          <p className="text-[10px] font-oswald uppercase tracking-widest text-gray-400">Em Uso no Projeto</p>
          <p className="text-2xl font-oswald font-bold text-emerald-400 mt-1">{stats.inUse}</p>
        </div>
      </div>

      {/* Formulário Somente Links + Limpeza */}
      <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="font-oswald text-lg uppercase tracking-widest text-[#C084FC] flex items-center gap-2">
              <LinkSimple size={20} weight="bold" className="text-[#F50080]" />
              Cadastrar Link de Imagem, Vídeo ou Mídia (Somente URLs)
            </h3>
            <p className="text-xs text-gray-400 font-barlow mt-0.5">
              Todas as fotos, banners, logos e vídeos em uso no Hunter Club aparecem automaticamente abaixo. Uploads locais foram desativados — utilize apenas links (https://).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleCleanLegacyLinks(false)}
              disabled={cleaning}
              className="px-3.5 py-2 rounded-lg bg-[#4934A6]/30 hover:bg-[#4934A6] border border-[#A855F7]/50 text-white font-oswald text-xs uppercase tracking-widest font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Broom size={16} />
              {cleaning
                ? 'Limpando...'
                : `Limpar Outros Projetos${legacyDriveCount > 0 ? ` (${legacyDriveCount})` : ''}`}
            </button>
            {unusedDriveCount > 0 && (
              <button
                type="button"
                onClick={() => handleCleanLegacyLinks(true)}
                disabled={cleaning}
                className="px-3.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 font-oswald text-xs uppercase tracking-widest font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Trash size={15} />
                Limpar Não Utilizados ({unusedDriveCount})
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleAddLink} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">
              Nome / Identificação
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Banner Festa Brutus"
              className="w-full bg-[#141414] border border-white/15 p-2.5 text-sm text-white rounded outline-none focus:border-[#F50080]"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">
              Link da Imagem ou Vídeo (URL) *
            </label>
            <input
              type="url"
              required
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-[#141414] border border-white/15 p-2.5 text-sm text-white rounded outline-none focus:border-[#F50080]"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">
              Categoria
            </label>
            <select
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              className="w-full bg-[#141414] border border-white/15 p-2.5 text-sm text-white rounded outline-none focus:border-[#F50080]"
            >
              {DRIVE_FOLDERS.filter((f) => f !== 'Todas').map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-1">
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">
              Tipo
            </label>
            <select
              value={newType}
              onChange={(e) => setNewType(e.target.value as 'image' | 'video')}
              className="w-full bg-[#141414] border border-white/15 p-2.5 text-sm text-white rounded outline-none focus:border-[#F50080]"
            >
              <option value="image">Imagem</option>
              <option value="video">Vídeo</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 rounded bg-[#F50080] hover:bg-[#d1006d] text-white font-oswald text-xs uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Plus size={15} weight="bold" />
              {saving ? 'Salvando...' : 'Adicionar Link'}
            </button>
          </div>
        </form>

        {feedback && (
          <div
            className={`p-3 rounded text-xs font-barlow flex items-center gap-2 border ${
              feedback.type === 'success'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200'
                : 'bg-red-950/50 border-red-500/40 text-red-200'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle size={16} weight="bold" className="shrink-0" />
            ) : (
              <WarningCircle size={16} weight="bold" className="shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* FILTROS & BUSCA */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {DRIVE_FOLDERS.map((folder) => (
              <button
                key={folder}
                type="button"
                data-trial-allow="true"
                onClick={() => setSelectedFolder(folder)}
                className={`px-3 py-1.5 rounded-lg font-oswald text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
                  selectedFolder === folder
                    ? 'bg-[#F50080] border-[#F50080] text-white font-bold'
                    : 'bg-[#141414] border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                {folder}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="flex rounded-lg border border-white/10 overflow-hidden bg-[#141414] shrink-0">
              {(['all', 'image', 'video'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  data-trial-allow="true"
                  onClick={() => setTypeFilter(t)}
                  className={`px-2.5 py-2 font-oswald text-[10px] uppercase tracking-wider cursor-pointer transition-colors ${
                    typeFilter === t ? 'bg-[#A855F7] text-white font-bold' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {t === 'all' ? 'Todos' : t === 'image' ? 'Fotos' : 'Vídeos'}
                </button>
              ))}
            </div>
            <div className="relative flex-1 md:w-64">
              <MagnifyingGlass size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar link ou nome..."
                className="w-full bg-[#141414] border border-white/15 rounded-lg pl-9 pr-3 py-2 text-sm text-white outline-none focus:border-[#F50080]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* GRADE DE LINKS ATIVOS DO PROJETO */}
      {loading ? (
        <div className="py-12 text-center text-gray-400 font-oswald uppercase tracking-widest animate-pulse">
          Escaneando todos os links de fotos e vídeos do projeto...
        </div>
      ) : filteredLinks.length === 0 ? (
        <div className="py-12 text-center text-gray-400 font-barlow bg-[#0A0A0A] border border-white/10 rounded-xl">
          Nenhum link encontrado para este filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredLinks.map((item) => {
            const isCopied = copiedUrl === item.url;
            const isConfirmingDelete = pendingDeleteId === item.id;
            return (
              <div
                key={item.id}
                className="bg-[#141414] border border-white/10 hover:border-[#A855F7]/60 rounded-xl overflow-hidden flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="relative aspect-video w-full bg-black overflow-hidden border-b border-white/10 flex items-center justify-center">
                    {item.mediaType === 'video' ? (
                      <div className="flex flex-col items-center gap-2 text-[#C084FC]">
                        <VideoCamera size={36} weight="duotone" />
                        <span className="font-oswald text-[10px] uppercase tracking-widest">Link de Vídeo</span>
                      </div>
                    ) : (
                      <img
                        src={item.url}
                        alt={item.name}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/80 border border-white/15 font-oswald text-[9px] uppercase tracking-wider text-gray-200 flex items-center gap-1">
                      {item.mediaType === 'video' ? <VideoCamera size={11} /> : <ImageIcon size={11} />}
                      {item.folder}
                    </span>
                    <span
                      className={`absolute top-2 right-2 px-2 py-0.5 rounded font-oswald text-[9px] uppercase tracking-wider border ${
                        item.source === 'system' || (item.origin || '').startsWith('Em uso')
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-[#A855F7]/20 border-[#A855F7]/50 text-[#C084FC]'
                      }`}
                    >
                      {item.source === 'system' || (item.origin || '').startsWith('Em uso') ? 'Em uso' : 'Drive'}
                    </span>
                  </div>

                  <div className="p-3 space-y-1.5">
                    <h4 className="font-oswald text-sm text-white uppercase tracking-wide line-clamp-1" title={item.name}>
                      {item.name}
                    </h4>
                    {item.origin && (
                      <p className="text-[10px] font-oswald uppercase tracking-wider text-[#C084FC]/80">
                        Origem: {item.origin}
                      </p>
                    )}
                    <p className="font-mono text-[10px] text-gray-400 break-all line-clamp-2" title={item.url}>
                      {item.url}
                    </p>
                  </div>
                </div>

                <div className="px-3 pb-3 pt-2 border-t border-white/10 flex items-center gap-2">
                  <button
                    type="button"
                    data-trial-allow="true"
                    onClick={() => handleCopy(item.url)}
                    className={`flex-1 py-1.5 px-3 rounded font-oswald text-[11px] uppercase tracking-widest font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                      isCopied
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white/10 hover:bg-[#F50080] text-white'
                    }`}
                  >
                    {isCopied ? <Check size={13} weight="bold" /> : <Copy size={13} />}
                    {isCopied ? 'Copiado!' : 'Copiar Link'}
                  </button>
                  <a
                    data-trial-allow="true"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 rounded bg-white/5 hover:bg-white/15 text-gray-300 hover:text-white transition-colors"
                    title="Abrir mídia em nova aba"
                  >
                    <ArrowSquareOut size={15} />
                  </a>
                  {item.source === 'drive' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteLink(item)}
                      className={`px-2 py-1.5 rounded font-oswald text-[10px] uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1 ${
                        isConfirmingDelete
                          ? 'bg-red-600 text-white font-bold'
                          : 'bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white'
                      }`}
                      title={isConfirmingDelete ? 'Clique novamente para confirmar exclusão' : 'Remover link do Drive'}
                    >
                      <Trash size={14} />
                      {isConfirmingDelete && <span>Confirmar</span>}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
