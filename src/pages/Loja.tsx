import React, { useEffect, useMemo, useState } from 'react';
import { doc, getDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { StoreCheckoutModal } from '../components/StoreCheckoutModal';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import {
  OFFICIAL_STORE_PARTNERS,
  STORE_EXAMPLE_PRODUCTS,
  StorePartner,
  belongsToStoreGroup,
  isStoreProductRecord,
  resolveStoreProductImage,
  seedStoreExampleProductsIfNeeded
} from '../data/officialStoreCatalog';
import {
  ShoppingBag,
  ShoppingCart,
  MagnifyingGlass,
  Plus,
  Minus,
  Trash,
  X,
  Package,
  ArrowRight,
  Check,
  Storefront,
  WhatsappLogo,
  InstagramLogo,
  TwitterLogo,
  MapPin,
  Sparkle
} from '@phosphor-icons/react';
import { useWhatsApp } from '../hooks/useWhatsApp';

interface StoreCatalogProduct {
  id: string;
  nome: string;
  descricao?: string;
  categoria?: string;
  partnerId?: string;
  partnerName?: string;
  embalagem?: string;
  especificacao?: string;
  variacoes?: string;
  venda: number;
  imagem?: string;
  image?: string;
  imagemPDV?: string;
  images?: string[];
  estoqueAtual?: number;
  tipo_produto?: string;
  grupo?: string;
  ativo?: boolean;
  oculto?: boolean;
  status?: string;
  showOnSite?: boolean;
  pickupOnly?: boolean;
  deletedPlaceholder?: boolean;
}

interface CartItem {
  cartKey: string;
  id: string;
  name: string;
  title: string;
  price: number;
  quantity: number;
  size: string;
  color: string;
  image: string;
}

function cleanHandle(raw?: string): string {
  return String(raw || '')
    .trim()
    .replace(/^@/, '')
    .replace(/^https?:\/\/(www\.)?(instagram\.com|twitter\.com|x\.com)\//i, '')
    .replace(/\/.*$/, '');
}

export function Loja() {
  const { config: wppConfig } = useWhatsApp();
  const wppNum = (wppConfig?.centralNumber || '5511921858990').replace(/\D/g, '');
  const [loading, setLoading] = useState(true);
  const [storeConfig, setStoreConfig] = useState<any>(null);
  const [shippingConfig, setShippingConfig] = useState<any>(null);
  const [partners, setPartners] = useState<StorePartner[]>(OFFICIAL_STORE_PARTNERS);
  const [products, setProducts] = useState<StoreCatalogProduct[]>([]);

  const [selectedPartnerId, setSelectedPartnerId] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});

  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchStoreData();
  }, []);

  const fetchStoreData = async () => {
    try {
      const [configSnap, partnersSnap, shippingSnap, produtosSnap, lojaSnap] = await Promise.all([
        getDoc(doc(db, 'system_settings', 'store-config')),
        getDoc(doc(db, 'system_settings', 'store-partners')),
        getDoc(doc(db, 'system_settings', 'store_shipping')),
        getDocs(collection(db, 'pdv_produtos')),
        getDocs(collection(db, 'loja'))
      ]);

      const configData = configSnap.exists() ? configSnap.data() : {};
      if (configSnap.exists()) {
        setStoreConfig(configData);
      }

      if (partnersSnap.exists() && Array.isArray(partnersSnap.data()?.partners) && partnersSnap.data().partners.length > 0) {
        const dbPartners = (partnersSnap.data().partners as StorePartner[])
          .filter(p => p && p.active !== false && p.name)
          .sort((a, b) => (a.order || 99) - (b.order || 99));
        if (dbPartners.length > 0) {
          setPartners(dbPartners);
        }
      }

      if (shippingSnap.exists() && shippingSnap.data().shipping) {
        setShippingConfig(shippingSnap.data().shipping);
      }

      const lojaMap = new Map<string, StoreCatalogProduct & { updatedAt?: number }>();
      lojaSnap.docs.forEach(d => {
        if (d.id === '_schema_init' || d.id === '_init' || d.id.startsWith('soho_loja_')) return;
        const raw = d.data() as any;
        if (!raw || raw.deletedPlaceholder || !raw.nome) return;
        lojaMap.set(d.id, {
          id: d.id,
          ...raw,
          grupo: raw.grupo || '/loja',
          ativo: raw.ativo ?? true,
          showOnSite: raw.showOnSite ?? true
        });
      });

      const mergedMap = new Map<string, StoreCatalogProduct & { updatedAt?: number }>();
      lojaMap.forEach((item, id) => {
        mergedMap.set(id, item);
      });

      produtosSnap.docs.forEach(d => {
        if (d.id.startsWith('soho_loja_')) return;
        const item = { id: d.id, ...(d.data() as any) } as StoreCatalogProduct & { updatedAt?: number };
        if (!belongsToStoreGroup(item) && !lojaMap.has(d.id)) return;
        if (item.deletedPlaceholder) {
          mergedMap.delete(d.id);
          return;
        }
        const existingLoja = mergedMap.get(d.id);
        if (!existingLoja || Number(item.updatedAt || 0) >= Number(existingLoja.updatedAt || 0)) {
          mergedMap.set(d.id, item);
        }
      });

      let loadedProducts: StoreCatalogProduct[];
      if (mergedMap.size === 0) {
        if (configData?.hunterPartnerCatalogSeeded !== true) {
          void seedStoreExampleProductsIfNeeded();
        }
        loadedProducts = STORE_EXAMPLE_PRODUCTS as StoreCatalogProduct[];
      } else {
        loadedProducts = Array.from(mergedMap.values())
          .filter(p => isStoreProductRecord(p))
          .sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'));
      }

      setProducts(loadedProducts);

      const initialVariants: Record<string, string> = {};
      loadedProducts.forEach(p => {
        const opts = parseVariants(p.variacoes);
        if (opts.length > 0) {
          initialVariants[p.id] = opts[0];
        }
      });
      setSelectedVariants(initialVariants);
    } catch (err) {
      console.error('Erro ao carregar loja:', err);
      setProducts(STORE_EXAMPLE_PRODUCTS as StoreCatalogProduct[]);
    } finally {
      setLoading(false);
    }
  };

  const parseVariants = (raw?: string): string[] => {
    if (!raw || typeof raw !== 'string') return [];
    return raw
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
  };

  const partnerGroups = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();

    const matchesSearch = (p: StoreCatalogProduct, partner?: StorePartner) => {
      if (!q) return true;
      return (
        (p.nome || '').toLowerCase().includes(q) ||
        (p.descricao || '').toLowerCase().includes(q) ||
        (p.categoria || '').toLowerCase().includes(q) ||
        (partner?.name || '').toLowerCase().includes(q) ||
        (partner?.tagline || '').toLowerCase().includes(q)
      );
    };

    const groups: Array<{ partner: StorePartner; items: StoreCatalogProduct[] }> = [];
    const assignedIds = new Set<string>();

    for (const partner of partners) {
      if (selectedPartnerId !== 'ALL' && partner.id !== selectedPartnerId) continue;

      const partnerProducts = products.filter(p => {
        const linked =
          p.partnerId === partner.id ||
          (p.partnerName && p.partnerName.toUpperCase() === partner.name.toUpperCase()) ||
          (p.especificacao && p.especificacao.toUpperCase() === partner.name.toUpperCase());
        if (!linked) return false;
        assignedIds.add(p.id);
        return matchesSearch(p, partner);
      });

      if (partnerProducts.length > 0 || (!q && selectedPartnerId === partner.id)) {
        groups.push({
          partner,
          items: partnerProducts.slice(0, 4)
        });
      }
    }

    // Produtos sem partnerId explícito (se o admin cadastrar novos avulsos no futuro)
    if (selectedPartnerId === 'ALL') {
      const unassigned = products.filter(p => !assignedIds.has(p.id) && matchesSearch(p));
      if (unassigned.length > 0) {
        groups.push({
          partner: {
            id: 'partner_hunter_oficial',
            name: 'HUNTER CLUB STORE',
            tagline: 'Produtos Oficiais da Casa',
            description: 'Seleção oficial Hunter Club disponível para compra online e retirada no balcão em Santa Cecília.',
            monogram: 'HC',
            accentColor: '#F50080',
            instagram: '@hunterclubsp',
            twitter: '@HunterbarSP',
            whatsapp: wppNum,
            whatsappDisplay: '(11) 92185-8990',
            badge: 'LOJA OFICIAL',
            order: 99,
            active: true
          },
          items: unassigned
        });
      }
    }

    return groups;
  }, [partners, products, selectedPartnerId, searchTerm, wppNum]);

  const handleAddToCart = (product: StoreCatalogProduct, partnerName?: string, openCartDrawer = false) => {
    const variants = parseVariants(product.variacoes);
    const chosenVariant =
      variants.length > 0
        ? selectedVariants[product.id] || variants[0]
        : product.embalagem || 'Unidade';

    const cartKey = `${product.id}__${chosenVariant}`;
    const img = resolveStoreProductImage(product);
    const labelWithPartner = partnerName ? `[${partnerName}] ${product.nome}` : product.nome;
    const displayName = variants.length > 0 ? `${labelWithPartner} (${chosenVariant})` : labelWithPartner;

    setCart(prev => {
      const existing = prev.find(item => item.cartKey === cartKey);
      if (existing) {
        return prev.map(item =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: displayName,
          title: displayName,
          price: Number(product.venda || 0),
          quantity: 1,
          size: chosenVariant,
          color: '',
          image: img
        }
      ];
    });

    setAddedFeedbackId(product.id);
    setTimeout(() => {
      setAddedFeedbackId(curr => (curr === product.id ? null : curr));
    }, 1500);

    if (openCartDrawer) {
      setIsCartOpen(true);
    }
  };

  const updateCartQuantity = (cartKey: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeFromCart = (cartKey: string) => {
    setCart(prev => prev.filter(item => item.cartKey !== cartKey));
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartTotal = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const partnerInquiryUrl = `https://wa.me/${wppNum}?text=${encodeURIComponent(
    'Olá! Sou lojista e tenho interesse em anunciar meus produtos na vitrine de parceiros do Hunter Club.'
  )}`;

  if (loading) {
    return (
      <div className="w-full flex-grow flex items-center justify-center bg-[#050505] text-[#F50080] font-alfa text-xl uppercase animate-pulse pt-32 pb-32">
        Carregando Loja Parceira...
      </div>
    );
  }

  return (
    <div className="w-full flex-grow flex flex-col items-center bg-[#050505] min-h-[75vh] loja-primary-font pt-24 md:pt-28">
      <SEO
        title={storeConfig?.seoTitle || 'Loja & Lojistas Parceiros | Hunter Club'}
        description={
          storeConfig?.seoDescription ||
          'Vitrine de lojistas parceiros do Hunter Club em São Paulo. Compre online produtos leather, fetiche e clubwear e retire exclusivamente no clube ou no dia do evento.'
        }
        keywords={storeConfig?.seoKeywords || 'loja hunter club, fetiche sp, leather sp, jockstrap, harness, santa cecília'}
        noindex={storeConfig?.seoNoindex}
        ogTitle={storeConfig?.ogTitle || 'Loja & Lojistas Parceiros | Hunter Club'}
        ogDescription={storeConfig?.ogDescription}
        image={storeConfig?.seoImage}
      />

      <div className="w-full max-w-[1440px] mx-auto px-4 lg:px-8">
        <PromoBannerRenderer page="loja" position="top" />
      </div>

      {/* ÁREA PRINCIPAL DA VITRINE DE PARCEIROS */}
      <section className="w-full max-w-[1440px] mx-auto px-4 lg:px-8 pt-6 pb-24 flex-grow">
        {/* BANNER INSTITUCIONAL: RETIRADA EXCLUSIVA NO LOCAL / DIA DO EVENTO */}
        <div
          className="mb-8 p-5 md:p-6 rounded-xl border border-[#A855F7]/50 relative overflow-hidden"
          style={{
            background:
              'linear-gradient(135deg, rgba(73,52,166,0.28) 0%, rgba(20,20,20,0.96) 55%, rgba(245,0,128,0.2) 100%)'
          }}
        >
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 relative z-10">
            <div className="flex items-start gap-4">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 text-white shadow-lg"
                style={{ background: 'linear-gradient(135deg, #4934A6 0%, #A855F7 50%, #F50080 100%)' }}
              >
                <Storefront size={26} weight="fill" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F50080]/20 border border-[#F50080]/60 text-[#F50080] font-oswald text-[10px] font-bold uppercase tracking-widest">
                    ⚡ VITRINE DE LOJISTAS APOIADORES
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-oswald text-[10px] font-bold uppercase tracking-widest">
                    SOMENTE RETIRADA NO LOCAL • SEM ENTREGA
                  </span>
                </div>
                <h1 className="font-alfa text-xl md:text-2xl text-white uppercase tracking-wide leading-tight">
                  {storeConfig?.pageTitle || 'LOJA HUNTER • MARCAS PARCEIRAS'}
                </h1>
                <p className="font-barlow text-sm md:text-[15px] text-gray-200 max-w-3xl leading-relaxed">
                  Compre online com <strong>Pix ou Cartão</strong> produtos selecionados dos nossos lojistas parceiros de couro, fetiche e clubwear e{' '}
                  <strong className="text-white">retire exclusivamente no Hunter Club ou no dia do seu evento / festa parceira</strong>. Não realizamos entregas.
                </p>
                <div className="flex items-center gap-1.5 text-xs font-oswald uppercase tracking-wider text-[#C084FC] pt-0.5">
                  <MapPin size={14} weight="fill" />
                  <span>Retirada: Av. São João, 1570 — Loja 05 • Santa Cecília, São Paulo</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 w-full lg:w-auto">
              <a
                href={partnerInquiryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 lg:flex-none px-4 py-2.5 rounded-[8px] border border-[#C084FC]/60 bg-black/40 hover:bg-[#A855F7]/20 text-white font-oswald text-xs uppercase tracking-widest font-bold transition-colors flex items-center justify-center gap-2"
              >
                <Sparkle size={15} weight="fill" className="text-[#C084FC]" />
                <span>Seja um Lojista Parceiro</span>
              </a>

              {cartCount > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="flex-1 lg:flex-none bg-[#F50080] hover:bg-[#d1006d] text-white font-oswald text-xs uppercase tracking-widest font-bold px-4 py-2.5 rounded-[8px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart size={16} weight="fill" />
                  <span>Carrinho ({cartCount})</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* FILTROS POR LOJISTA PARCEIRO + BUSCA */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 border-b border-[#242424] pb-5 mb-8">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedPartnerId('ALL')}
              className={`px-4 py-2 rounded-[8px] font-oswald text-xs uppercase tracking-widest transition-all cursor-pointer border ${
                selectedPartnerId === 'ALL'
                  ? 'bg-[#F50080] border-[#F50080] text-white font-bold'
                  : 'bg-[#141414] border-[#242424] text-gray-300 hover:border-[#A855F7] hover:text-white'
              }`}
            >
              Todos os Parceiros ({partners.length})
            </button>
            {partners.map(partner => {
              const active = selectedPartnerId === partner.id;
              return (
                <button
                  key={partner.id}
                  type="button"
                  onClick={() => setSelectedPartnerId(partner.id)}
                  className={`px-4 py-2 rounded-[8px] font-oswald text-xs uppercase tracking-widest transition-all cursor-pointer border flex items-center gap-2 ${
                    active
                      ? 'text-white font-bold'
                      : 'bg-[#141414] border-[#242424] text-gray-300 hover:text-white'
                  }`}
                  style={
                    active
                      ? { backgroundColor: partner.accentColor, borderColor: partner.accentColor }
                      : { borderColor: '#242424' }
                  }
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: active ? '#ffffff' : partner.accentColor }}
                  />
                  <span>{partner.name}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <MagnifyingGlass size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Buscar marca ou produto..."
              className="w-full bg-[#141414] border border-[#242424] focus:border-[#F50080] rounded-[8px] pl-10 pr-8 py-2.5 text-sm text-white placeholder-gray-500 outline-none font-barlow"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* LINHAS DE GRUPO POR LOJISTA PARCEIRO (1 BOX DA LOJA + 4 BOXES DE PRODUTOS) */}
        {partnerGroups.length === 0 ? (
          <div className="py-16 text-center text-gray-400 font-barlow bg-[#141414] border border-[#242424] rounded-xl">
            Nenhum lojista ou produto encontrado para este filtro.
          </div>
        ) : (
          <div className="space-y-10">
            {partnerGroups.map(({ partner, items }) => {
              const igClean = cleanHandle(partner.instagram);
              const twClean = cleanHandle(partner.twitter);
              const partnerWppClean = String(partner.whatsapp || '').replace(/\D/g, '');
              const accent = partner.accentColor || '#F50080';

              return (
                <div key={partner.id} className="space-y-4">
                  {/* Linha divisória em degradê do grupo */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: accent, boxShadow: `0 0 12px ${accent}` }}
                      />
                      <h2 className="font-alfa text-lg md:text-xl uppercase tracking-wide text-white">
                        {partner.name}
                      </h2>
                      <span className="hidden sm:inline-block font-oswald text-xs uppercase tracking-widest text-gray-400">
                        • {partner.tagline}
                      </span>
                    </div>
                    <span className="font-oswald text-[11px] uppercase tracking-widest text-[#C084FC] shrink-0">
                      {items.length} {items.length === 1 ? 'produto' : 'produtos'} em parceria
                    </span>
                  </div>

                  {/* GRID 5 COLUNAS: BOX 1 = LOJA PARCEIRA | BOXES 2-5 = 4 PRODUTOS */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-5 items-stretch">
                    {/* BOX 1 (ESQUERDA): CARTÃO DA LOJA PARCEIRA */}
                    <aside
                      className="rounded-[10px] border overflow-hidden flex flex-col justify-between p-5 relative shadow-xl"
                      style={{
                        borderColor: `${accent}88`,
                        background: `linear-gradient(165deg, ${accent}24 0%, #141414 48%, #0D0D0D 100%)`
                      }}
                    >
                      {/* Barra superior neon */}
                      <div
                        className="absolute top-0 left-0 right-0 h-1"
                        style={{ background: `linear-gradient(90deg, #4934A6 0%, ${accent} 100%)` }}
                      />

                      <div className="space-y-4">
                        {/* Badge Parceiro */}
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full font-oswald text-[10px] font-bold uppercase tracking-widest text-white"
                            style={{ backgroundColor: `${accent}33`, border: `1px solid ${accent}88` }}
                          >
                            ⚡ {partner.badge || 'LOJISTA PARCEIRO'}
                          </span>
                        </div>

                        {/* Logo ou Monograma */}
                        <div className="flex items-center gap-3.5 pt-1">
                          {partner.logoUrl ? (
                            <div
                              className="w-16 h-16 rounded-xl overflow-hidden border bg-black shrink-0 flex items-center justify-center p-1.5"
                              style={{ borderColor: `${accent}77` }}
                            >
                              <img
                                src={partner.logoUrl}
                                alt={partner.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                          ) : (
                            <div
                              className="w-16 h-16 rounded-xl flex items-center justify-center shrink-0 font-alfa text-2xl text-white tracking-tight shadow-lg border border-white/20"
                              style={{
                                background: `linear-gradient(135deg, #4934A6 0%, ${accent} 100%)`
                              }}
                            >
                              {partner.monogram || partner.name.slice(0, 2)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <h3 className="font-alfa text-lg text-white uppercase leading-tight">
                              {partner.name}
                            </h3>
                            <p
                              className="font-oswald text-[11px] uppercase tracking-wider font-semibold mt-0.5"
                              style={{ color: accent }}
                            >
                              {partner.tagline}
                            </p>
                          </div>
                        </div>

                        {/* Descrição da Loja */}
                        <p className="font-barlow text-xs md:text-[13px] text-gray-300 leading-relaxed">
                          {partner.description}
                        </p>

                        {/* Redes Sociais e Contato */}
                        <div className="space-y-2 pt-2 border-t border-white/10">
                          <span className="block font-oswald text-[10px] uppercase tracking-widest text-gray-400">
                            Redes & Contato da Marca
                          </span>

                          {igClean && (
                            <a
                              href={`https://instagram.com/${igClean}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full px-3 py-2 rounded-[8px] bg-black/50 hover:bg-black/80 border border-white/10 hover:border-[#F50080] text-white font-oswald text-xs tracking-wider transition-colors flex items-center gap-2"
                            >
                              <InstagramLogo size={16} weight="fill" style={{ color: accent }} />
                              <span className="truncate">@{igClean}</span>
                            </a>
                          )}

                          {twClean && (
                            <a
                              href={`https://x.com/${twClean}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full px-3 py-2 rounded-[8px] bg-black/50 hover:bg-black/80 border border-white/10 hover:border-[#A855F7] text-white font-oswald text-xs tracking-wider transition-colors flex items-center gap-2"
                            >
                              <TwitterLogo size={16} weight="fill" className="text-[#C084FC]" />
                              <span className="truncate">@{twClean}</span>
                            </a>
                          )}

                          {partnerWppClean && (
                            <a
                              href={`https://wa.me/${partnerWppClean}?text=${encodeURIComponent(
                                `Olá ${partner.name}! Vi seus produtos na vitrine parceira do Hunter Club.`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full px-3 py-2 rounded-[8px] bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-oswald text-xs tracking-wider transition-colors flex items-center gap-2"
                            >
                              <WhatsappLogo size={16} weight="fill" />
                              <span className="truncate">{partner.whatsappDisplay || partner.whatsapp}</span>
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Aviso de retirada no clube */}
                      <div className="mt-4 pt-3 border-t border-white/10 flex items-start gap-2 text-[11px] font-barlow text-gray-300">
                        <Storefront size={15} weight="fill" className="text-emerald-400 shrink-0 mt-0.5" />
                        <span>
                          Compre online e retire no <strong className="text-white">Hunter Club</strong> ou no dia do evento.
                        </span>
                      </div>
                    </aside>

                    {/* BOXES 2 A 5 (DIREITA): OS 4 PRODUTOS DA LOJA PARCEIRA */}
                    {items.map(product => {
                      const imgUrl = resolveStoreProductImage(product);
                      const variants = parseVariants(product.variacoes);
                      const isOutOfStock = product.estoqueAtual !== undefined && Number(product.estoqueAtual) <= 0;
                      const chosenVariant =
                        variants.length > 0
                          ? selectedVariants[product.id] || variants[0]
                          : product.embalagem || 'Unidade';
                      const encomendaMsg = `Olá! Tenho interesse no item "${product.nome}" da loja parceira ${partner.name}${
                        chosenVariant ? ` (Opção: ${chosenVariant})` : ''
                      } para retirada no Hunter Club.`;
                      const encomendaUrl = `https://wa.me/${partnerWppClean || wppNum}?text=${encodeURIComponent(encomendaMsg)}`;
                      const isAdded = addedFeedbackId === product.id;

                      return (
                        <article
                          key={product.id}
                          className="bg-[#141414] border border-[#242424] hover:border-[#A855F7]/80 rounded-[10px] overflow-hidden flex flex-col justify-between transition-all duration-300 group shadow-lg"
                        >
                          {/* IMAGEM DO PRODUTO */}
                          <div>
                            <div className="relative aspect-square w-full bg-[#0D0D0D] overflow-hidden border-b border-[#242424]">
                              {imgUrl ? (
                                <img
                                  src={imgUrl}
                                  alt={product.nome}
                                  loading="lazy"
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-600">
                                  <Package size={42} weight="duotone" />
                                </div>
                              )}

                              {product.categoria && (
                                <span
                                  className="absolute top-2.5 left-2.5 bg-black/85 backdrop-blur-sm border text-gray-100 font-oswald text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-md max-w-[82%] truncate"
                                  style={{ borderColor: `${accent}66` }}
                                >
                                  {product.categoria}
                                </span>
                              )}

                              {isOutOfStock && (
                                <span className="absolute top-2.5 right-2.5 bg-zinc-900/95 border border-white/20 text-zinc-300 font-oswald text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                                  Esgotado
                                </span>
                              )}
                            </div>

                            {/* DETALHES DO PRODUTO */}
                            <div className="p-3.5 space-y-2 text-left">
                              <h3 className="font-alfa font-normal text-sm md:text-[15px] text-white uppercase tracking-wide leading-snug line-clamp-2 min-h-[2.4rem]">
                                {product.nome}
                              </h3>

                              {product.descricao && (
                                <p className="font-barlow text-xs text-[#A3A3A3] leading-relaxed line-clamp-2">
                                  {product.descricao}
                                </p>
                              )}

                              {variants.length > 0 && (
                                <div className="pt-1 space-y-1">
                                  <span className="block font-oswald text-[9px] uppercase tracking-widest text-gray-400">
                                    Opção:
                                  </span>
                                  <div className="flex flex-wrap gap-1">
                                    {variants.map(opt => {
                                      const activeOpt = (selectedVariants[product.id] || variants[0]) === opt;
                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() =>
                                            setSelectedVariants(prev => ({ ...prev, [product.id]: opt }))
                                          }
                                          className={`px-2 py-0.5 rounded text-[10px] font-oswald uppercase tracking-wider border transition-colors cursor-pointer ${
                                            activeOpt
                                              ? 'bg-[#F50080] border-[#F50080] text-white font-bold'
                                              : 'bg-black/60 border-[#242424] text-gray-300 hover:border-white/40'
                                          }`}
                                        >
                                          {opt}
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* PREÇO + COMPRA ONLINE + RETIRADA EXCLUSIVA NO LOCAL */}
                          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#242424] flex flex-col gap-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-barlow text-xl font-extrabold text-white">
                                R$ {Number(product.venda || 0).toFixed(2).replace('.', ',')}
                              </span>
                              <span className="inline-flex items-center gap-1 font-oswald text-[9px] uppercase tracking-wider text-emerald-400">
                                <Storefront size={12} weight="fill" />
                                <span>Retira no local</span>
                              </span>
                            </div>

                            {isOutOfStock ? (
                              <a
                                href={encomendaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full py-2.5 px-3 rounded-[8px] font-oswald text-[11px] uppercase tracking-wider font-bold bg-zinc-900 border border-white/15 hover:border-[#F50080] text-white transition-all flex items-center justify-center gap-1.5"
                              >
                                <WhatsappLogo size={14} weight="fill" color="#FFFFFF" />
                                <span>Encomendar</span>
                              </a>
                            ) : (
                              <div className="flex flex-col gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(product, partner.name, true)}
                                  className="w-full py-2.5 px-3 rounded-[8px] font-oswald text-[11px] uppercase tracking-wider font-bold bg-[#F50080] hover:bg-[#d1006d] text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                                >
                                  <ShoppingBag size={14} weight="fill" />
                                  <span>Comprar Online</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleAddToCart(product, partner.name, false)}
                                  className={`w-full py-2 px-3 rounded-[8px] font-oswald text-[10px] uppercase tracking-wider font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                                    isAdded
                                      ? 'bg-emerald-600/20 border-emerald-500 text-emerald-300'
                                      : 'bg-transparent border-[#A855F7]/50 hover:border-[#A855F7] text-[#C084FC] hover:text-white'
                                  }`}
                                >
                                  {isAdded ? (
                                    <>
                                      <Check size={13} weight="bold" />
                                      <span>Adicionado!</span>
                                    </>
                                  ) : (
                                    <>
                                      <ShoppingCart size={13} weight="bold" />
                                      <span>+ Carrinho</span>
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* BARRA FLUTUANTE DO CARRINHO */}
      {cartCount > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl">
          <div className="bg-[#141414] border border-[#F50080] rounded-xl px-5 py-3.5 shadow-[0_12px_40px_rgba(0,0,0,0.9)] flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-[#F50080] text-white flex items-center justify-center shrink-0">
                <ShoppingCart size={20} weight="fill" />
              </div>
              <div>
                <div className="font-oswald text-xs uppercase tracking-widest text-gray-300">
                  {cartCount} {cartCount === 1 ? 'item no carrinho' : 'itens no carrinho'}
                </div>
                <div className="font-barlow text-xl font-extrabold text-white">
                  R$ {cartTotal.toFixed(2).replace('.', ',')}
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="bg-[#F50080] hover:bg-[#d1006d] text-white font-oswald text-xs uppercase tracking-widest font-bold px-5 py-3 rounded-[8px] transition-colors flex items-center gap-2 cursor-pointer shrink-0"
            >
              <span>Ver Carrinho</span>
              <ArrowRight size={15} weight="bold" />
            </button>
          </div>
        </div>
      )}

      {/* GAVETA DO CARRINHO */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-[#0D0D0D] border-l border-[#242424] h-full flex flex-col text-white">
            <div className="p-5 border-b border-[#242424] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingCart size={20} className="text-[#F50080]" weight="fill" />
                <h3 className="font-alfa font-normal text-lg uppercase tracking-wider">Seu Carrinho</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center text-gray-400 font-barlow py-12">
                  Seu carrinho está vazio.
                </div>
              ) : (
                cart.map(item => (
                  <div
                    key={item.cartKey}
                    className="bg-[#141414] border border-[#242424] rounded-xl p-3.5 flex items-center gap-3.5"
                  >
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg border border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg border border-white/10 bg-zinc-900 flex items-center justify-center text-gray-600 shrink-0">
                        <Package size={24} />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <h4 className="font-alfa font-normal text-xs md:text-sm text-white uppercase line-clamp-2">
                        {item.name}
                      </h4>
                      <div className="font-barlow text-base text-[#F50080] font-extrabold mt-0.5">
                        R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                      </div>

                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartKey, -1)}
                          className="w-7 h-7 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="font-mono text-xs px-1">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.cartKey, 1)}
                          className="w-7 h-7 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => removeFromCart(item.cartKey)}
                      className="text-gray-500 hover:text-red-400 p-1.5 cursor-pointer"
                      title="Remover"
                    >
                      <Trash size={18} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-[#242424] space-y-4 bg-[#141414]">
                <div className="flex items-start gap-2.5 px-3 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-barlow">
                  <Storefront size={16} weight="fill" className="shrink-0 mt-0.5" />
                  <span>
                    <strong>Somente retirada no local (sem entrega):</strong> pague online e retire seu pedido no balcão do{' '}
                    <strong>Hunter Club</strong> ou no dia do seu evento.
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-oswald text-xs uppercase tracking-widest text-gray-400">
                    Total
                  </span>
                  <span className="font-barlow text-2xl font-extrabold text-white">
                    R$ {cartTotal.toFixed(2).replace('.', ',')}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCartOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="w-full bg-[#F50080] hover:bg-[#d1006d] text-white font-oswald text-sm uppercase tracking-widest font-bold py-3.5 px-6 rounded-[8px] transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Pagar Online e Retirar no Clube</span>
                  <ArrowRight size={16} weight="bold" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHECKOUT MERCADO PAGO (INTACTO) */}
      {isCheckoutOpen && (
        <StoreCheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
          cartItems={cart}
          shippingConfig={shippingConfig}
          onClearCart={() => {
            setCart([]);
            setIsCheckoutOpen(false);
          }}
        />
      )}
    </div>
  );
}
