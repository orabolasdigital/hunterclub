import React, { useEffect, useMemo, useState } from 'react';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from '../../lib/pdvDb';
import { db } from '../../lib/firebase';
import { AdminHeader } from './ui/AdminHeader';
import { BRAND_LOGOS, IMAGES, STOCK_NIGHTCLUB_MEN_IMAGES } from '../../data/assets';
import { OFFICIAL_EVENTS } from '../../data/officialSchedule';
import { STORE_EXAMPLE_PRODUCTS } from '../../data/officialStoreCatalog';
import { OFFICIAL_UPGRADE_GUIDES } from '../../data/officialGuides';
import { LinkSimple, Trash, Copy, Check, Broom, VideoCamera, Image as ImageIcon, Plus, MagnifyingGlass } from '@phosphor-icons/react';

interface MediaLinkItem {
  id: string;
  name: string;
  url: string;
  mediaType: 'image' | 'video';
  folder: string;
  source: 'system' | 'drive';
  createdAt: number;
}

const DRIVE_FOLDERS = [
  'Todas',
  'Marca & Logos',
  'Equipe',
  'Ambientes',
  'Eventos',
  'Loja Parceira',
  'Guias',
  'Vídeos',
  'Outros',
];

const LEGACY_PROJECT_MARKERS = [
  'clubesoho',
  'rgbarclub',
  'upgradeclub',
  'upgrade-club',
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
];

function isLegacyOrUnusedUrl(url?: string): boolean {
  const clean = String(url || '').trim().toLowerCase();
  if (!clean) return true;
  if (!clean.startsWith('http://') && !clean.startsWith('https://') && !clean.startsWith('/favicon')) {
    return true;
  }
  return LEGACY_PROJECT_MARKERS.some((marker) => clean.includes(marker));
}

function detectMediaType(url: string, explicit?: string): 'image' | 'video' {
  if (explicit === 'video') return 'video';
  const low = url.toLowerCase();
  if (/\.(mp4|webm|mov|m3u8)(\?|$)/i.test(low) || low.includes('youtube.com') || low.includes('youtu.be') || low.includes('vimeo.com')) {
    return 'video';
  }
  return 'image';
}

function collectActiveSystemMediaLinks(): MediaLinkItem[] {
  const seen = new Set<string>();
  const list: MediaLinkItem[] = [];
  const push = (id: string, name: string, url: string | undefined, folder: string, mediaType?: 'image' | 'video') => {
    const clean = String(url || '').trim();
    if (!clean || isLegacyOrUnusedUrl(clean) || seen.has(clean)) return;
    seen.add(clean);
    list.push({
      id,
      name,
      url: clean,
      mediaType: detectMediaType(clean, mediaType),
      folder,
      source: 'system',
      createdAt: 0,
    });
  };

  push('sys_logo_white', 'Logotipo Branco Hunter Club (Header / Footer)', BRAND_LOGOS.horizontalWhite, 'Marca & Logos');
  push('sys_logo_icon', 'Logomarca / Ícone / Favicon / Maioridade (+18)', BRAND_LOGOS.squareColor, 'Marca & Logos');
  push('sys_team_adino', 'Proprietário — Adino Cardoso', IMAGES.team.adino, 'Equipe');
  push('sys_team_hygor', 'Atendente Virtual WhatsApp — Hygor Castro', IMAGES.assistant.photo, 'Equipe');

  Object.entries(STOCK_NIGHTCLUB_MEN_IMAGES).forEach(([key, url]) => {
    push(`sys_stock_${key}`, `Ambiente / Atmosfera (${key})`, url, 'Ambientes');
  });

  OFFICIAL_EVENTS.forEach((ev) => {
    push(`sys_ev_${ev.id}`, `Evento — ${ev.title}`, ev.imageUrl, 'Eventos');
  });

  STORE_EXAMPLE_PRODUCTS.forEach((p) => {
    push(`sys_store_${p.id}`, `Loja (${p.partnerName}) — ${p.nome}`, p.imagem, 'Loja Parceira');
  });

  OFFICIAL_UPGRADE_GUIDES.forEach((g) => {
    push(`sys_guide_${g.id}`, `Guia — ${g.category}`, g.imageUrl, 'Guias');
  });

  return list;
}

export function AdminMediaLibrary({ onBack }: { onBack: () => void }) {
  const [driveDocs, setDriveDocs] = useState<MediaLinkItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [selectedFolder, setSelectedFolder] = useState('Todas');
  const [search, setSearch] = useState('');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Novo link
  const [newName, setNewName] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newFolder, setNewFolder] = useState('Outros');
  const [newType, setNewType] = useState<'image' | 'video'>('image');

  const systemMedia = useMemo(() => collectActiveSystemMediaLinks(), []);

  const fetchDriveLinks = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'drive_files'), orderBy('createdAt', 'desc'));
      const snap = await getDocs(q);
      const valid: MediaLinkItem[] = [];
      snap.docs.forEach((d) => {
        const raw = d.data() as any;
        const url = String(raw?.url || '').trim();
        if (!url || isLegacyOrUnusedUrl(url)) return;
        valid.push({
          id: d.id,
          name: raw.name || 'Mídia sem título',
          url,
          mediaType: detectMediaType(url, raw.type),
          folder: raw.folder && DRIVE_FOLDERS.includes(raw.folder) ? raw.folder : 'Outros',
          source: 'drive',
          createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : Date.now(),
        });
      });
      setDriveDocs(valid);
    } catch (err) {
      console.error('Erro ao carregar links do Drive:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDriveLinks();
  }, []);

  const allLinks = useMemo(() => {
    const map = new Map<string, MediaLinkItem>();
    driveDocs.forEach((item) => map.set(item.url, item));
    systemMedia.forEach((item) => {
      if (!map.has(item.url)) {
        map.set(item.url, item);
      }
    });
    return Array.from(map.values());
  }, [driveDocs, systemMedia]);

  const filteredLinks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allLinks.filter((item) => {
      if (selectedFolder !== 'Todas') {
        if (selectedFolder === 'Vídeos') {
          if (item.mediaType !== 'video' && item.folder !== 'Vídeos') return false;
        } else if (item.folder !== selectedFolder) {
          return false;
        }
      }
      if (!q) return true;
      return item.name.toLowerCase().includes(q) || item.url.toLowerCase().includes(q) || item.folder.toLowerCase().includes(q);
    });
  }, [allLinks, selectedFolder, search]);

  const handleAddLink = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUrl = newUrl.trim();
    if (!cleanUrl || (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://'))) {
      alert('Informe uma URL válida começando com https://');
      return;
    }
    if (isLegacyOrUnusedUrl(cleanUrl)) {
      alert('Este link pertence a um projeto antigo e não pode ser cadastrado no Hunter Club.');
      return;
    }
    setSaving(true);
    setFeedback(null);
    try {
      await addDoc(collection(db, 'drive_files'), {
        name: newName.trim() || 'Mídia Hunter Club',
        url: cleanUrl,
        type: detectMediaType(cleanUrl, newType),
        folder: newFolder,
        createdAt: Date.now(),
      });
      setNewName('');
      setNewUrl('');
      setFeedback('Link adicionado ao Drive com sucesso!');
      await fetchDriveLinks();
    } catch (err: any) {
      alert('Erro ao salvar link: ' + (err?.message || 'Erro inesperado'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLink = async (item: MediaLinkItem) => {
    if (item.source !== 'drive') return;
    if (!window.confirm(`Remover o link "${item.name}" do Drive?`)) return;
    try {
      await deleteDoc(doc(db, 'drive_files', item.id));
      setDriveDocs((prev) => prev.filter((d) => d.id !== item.id));
      setFeedback('Link removido do Drive.');
    } catch (err: any) {
      alert('Erro ao remover: ' + (err?.message || 'Erro inesperado'));
    }
  };

  const handleCleanLegacyLinks = async () => {
    setCleaning(true);
    setFeedback(null);
    try {
      const snap = await getDocs(collection(db, 'drive_files'));
      let removed = 0;
      for (const d of snap.docs) {
        const raw = d.data() as any;
        const url = String(raw?.url || '').trim();
        if (!url || isLegacyOrUnusedUrl(url)) {
          await deleteDoc(doc(db, 'drive_files', d.id));
          removed++;
        }
      }
      await fetchDriveLinks();
      setFeedback(
        removed > 0
          ? `Limpeza concluída: ${removed} link(s) antigo(s) ou de outros projetos foram removidos do banco.`
          : 'Nenhum link antigo ou de outro projeto encontrado no banco. Tudo limpo!'
      );
    } catch (err: any) {
      alert('Erro ao limpar links antigos: ' + (err?.message || 'Erro inesperado'));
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

      <div className="bg-[#0A0A0A] border border-white/10 rounded-xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="font-oswald text-lg uppercase tracking-widest text-[#C084FC] flex items-center gap-2">
              <LinkSimple size={20} weight="bold" className="text-[#F50080]" />
              Cadastrar Novo Link de Imagem ou Vídeo
            </h3>
            <p className="text-xs text-gray-400 font-barlow mt-0.5">
              O Drive do Hunter Club trabalha exclusivamente com links (URLs) para manter o sistema leve e exibir todas as mídias ativas do projeto.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCleanLegacyLinks}
            disabled={cleaning}
            className="px-4 py-2 rounded-lg bg-[#4934A6]/30 hover:bg-[#4934A6] border border-[#A855F7]/50 text-white font-oswald text-xs uppercase tracking-widest font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Broom size={16} />
            {cleaning ? 'Limpando...' : 'Limpar Links Antigos / Outros Projetos'}
          </button>
        </div>

        <form onSubmit={handleAddLink} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">Nome / Identificação</label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Ex: Banner Festa Brutus"
              className="w-full bg-[#141414] border border-white/15 p-2.5 text-sm text-white rounded outline-none focus:border-[#F50080]"
            />
          </div>
          <div className="md:col-span-4">
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">Link da Imagem ou Vídeo (URL) *</label>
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
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">Categoria</label>
            <select
              value={newFolder}
              onChange={(e) => setNewFolder(e.target.value)}
              className="w-full bg-[#141414] border border-white/15 p-2.5 text-sm text-white rounded outline-none focus:border-[#F50080]"
            >
              {DRIVE_FOLDERS.filter((f) => f !== 'Todas').map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-1">
            <label className="block text-[10px] font-oswald uppercase tracking-widest text-gray-400 mb-1">Tipo</label>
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
          <div className="p-3 rounded bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs font-barlow">
            {feedback}
          </div>
        )}
      </div>

      {/* FILTROS & BUSCA */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {DRIVE_FOLDERS.map((folder) => (
            <button
              key={folder}
              type="button"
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

        <div className="relative w-full md:w-72">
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

      {/* GRADE DE LINKS ATIVOS DO PROJETO */}
      {loading ? (
        <div className="py-12 text-center text-gray-400 font-oswald uppercase tracking-widest animate-pulse">
          Carregando links de mídia...
        </div>
      ) : filteredLinks.length === 0 ? (
        <div className="py-12 text-center text-gray-400 font-barlow bg-[#0A0A0A] border border-white/10 rounded-xl">
          Nenhum link encontrado para este filtro.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredLinks.map((item) => {
            const isCopied = copiedUrl === item.url;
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
                        item.source === 'system'
                          ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                          : 'bg-[#A855F7]/20 border-[#A855F7]/50 text-[#C084FC]'
                      }`}
                    >
                      {item.source === 'system' ? 'Em uso' : 'Drive'}
                    </span>
                  </div>

                  <div className="p-3 space-y-1.5">
                    <h4 className="font-oswald text-sm text-white uppercase tracking-wide line-clamp-1" title={item.name}>
                      {item.name}
                    </h4>
                    <p className="font-mono text-[10px] text-gray-400 break-all line-clamp-2" title={item.url}>
                      {item.url}
                    </p>
                  </div>
                </div>

                <div className="px-3 pb-3 pt-2 border-t border-white/10 flex items-center gap-2">
                  <button
                    type="button"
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
                  {item.source === 'drive' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteLink(item)}
                      className="p-1.5 rounded bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white transition-colors cursor-pointer"
                      title="Remover link do Drive"
                    >
                      <Trash size={15} />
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
