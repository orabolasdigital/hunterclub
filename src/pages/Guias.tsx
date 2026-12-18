import React, { useEffect, useState } from 'react';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import { collection, query, getDocs, orderBy, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Link } from 'react-router-dom';
import { useTranslation } from '../contexts/LanguageContext';
import { DEFAULT_CLIPPING_ITEMS, isLegacyRgClippingList } from '../data/defaultClipping';
import { mergeWithOfficialGuides } from '../data/officialGuides';

interface Guide {
  id: string;
  title: string;
  excerpt?: string;
  content: string;
  imageUrl?: string;
  createdAt: number;
  dataPublicacaoOriginal?: number;
  author?: string;
  authors?: string[];
  slug?: string;
  type: 'guide';
  category?: string;
  status?: string;
  visible?: boolean;
}

interface NewsItem {
  id: string;
  title: string;
  source: string;
  link: string;
  imageUrl: string;
  desc?: string;
  createdAt: number; // To sort with guides
  type: 'news';
}

const CLIPPING_TAB_ONLY_NOTE = true;

export function Guias() {
  const [activeTab, setActiveTab] = useState<'guias'|'clipping'>('guias');
  const [guides, setGuides] = useState<Guide[]>([]);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);

  const { translateList, t } = useTranslation();
  const translatedGuides = translateList(guides, ['title', 'excerpt', 'category']);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch Guides
        const q = query(collection(db, 'guides')); // removing orderBy from query to sort manually in memory
        const querySnapshot = await getDocs(q);
        const rawFirestoreGuides = querySnapshot.docs.map(d => ({
          id: d.id,
          ...(d.data() as Omit<Guide, 'id' | 'type'>),
          type: 'guide' as const
        }));
        const fetchedGuides = mergeWithOfficialGuides(rawFirestoreGuides) as Guide[];

        // Fetch Clipping collection & home_config fallback
        const [homeDoc, clippingSnap] = await Promise.all([
          getDoc(doc(db, 'settings', 'home_config')),
          getDocs(collection(db, 'clipping')).catch(() => null),
        ]);
        let fetchedNews: NewsItem[] = [];

        const dbClippingItems = clippingSnap
          ? clippingSnap.docs
              .filter((d) => d.id !== '_init' && d.id !== '_schema_init')
              .map((d) => ({ id: d.id, ...(d.data() as any) }))
              .filter((n) => n.status !== 'Inativo' && Boolean(n.title))
              .sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999))
          : [];

        if (dbClippingItems.length > 0 && !isLegacyRgClippingList(dbClippingItems)) {
          fetchedNews = dbClippingItems.map((n: any, idx: number) => ({
            id: n.id || `news_${idx}`,
            title: n.title,
            source: n.portal || n.source || '',
            link: n.url || n.link || '',
            imageUrl: n.img || n.image || '',
            desc: n.desc || '',
            createdAt: n.date ? new Date(n.date).getTime() : (n.createdAt || (Date.now() - idx * 1000)),
            type: 'news',
          }));
        }

        if (homeDoc.exists()) {
           const data = homeDoc.data();
           if (fetchedNews.length === 0 && (data.news || data.mediaLinks)) {
              const rawNews = (data.mediaLinks && Array.isArray(data.mediaLinks) && data.mediaLinks.length > 0) ? data.mediaLinks.filter((n: any) => n.status !== 'Inativo') : (data.news || []);
              if (!isLegacyRgClippingList(rawNews)) {
                fetchedNews = rawNews.map((n: any, idx: number) => ({
                   id: n.id || `news_${idx}`,
                   title: n.title,
                   source: n.portal || n.source || '',
                   link: n.url || n.link || '',
                   imageUrl: n.img || n.image || '',
                   desc: n.desc || '',
                   createdAt: n.date ? new Date(n.date).getTime() : (n.createdAt || (Date.now() - idx * 1000)),
                   type: 'news'
                }));
              }
           }
        }
        if (fetchedNews.length === 0) {
           fetchedNews = DEFAULT_CLIPPING_ITEMS.map((n, idx) => ({
              id: n.id || `news_${idx}`,
              title: n.title,
              source: n.portal,
              link: n.url,
              imageUrl: n.img,
              desc: n.desc,
              createdAt: n.date ? new Date(n.date).getTime() : (Date.now() - idx * 1000),
              type: 'news'
           }));
        }

        // Keep Guides sorted by publication/creation date and News sorted
        setGuides(fetchedGuides);
        setNews(fetchedNews.sort((a, b) => b.createdAt - a.createdAt));

      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const getSlug = (guide: Guide) => {
      if (guide.slug) return guide.slug;
      if (!guide.title) return guide.id || "";
      return guide.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
  };

  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://hunterclub.vercel.app';

  const blogJsonLd = [
    {
      '@type': 'CollectionPage',
      '@id': `${siteOrigin}/guias#webpage`,
      url: `${siteOrigin}/guias`,
      name: 'Curiosidades, Soho Trends e Clipping | Hunter Club',
      description:
        'Acompanhe a Programação 2026/27, matérias Soho Trends com os DJs residentes, novidades, dicas de bem-estar, massagens e clipping do Hunter Club em São Paulo.',
      inLanguage: 'pt-BR',
      isPartOf: { '@id': `${siteOrigin}/#website` },
    },
    {
      '@type': 'Blog',
      '@id': `${siteOrigin}/guias#blog`,
      name: 'Portal Hunter Club • Curiosidades & Soho Trends',
      url: `${siteOrigin}/guias`,
      inLanguage: 'pt-BR',
      publisher: {
        '@type': 'Organization',
        name: 'Hunter Club',
        url: siteOrigin,
      },
      blogPost: guides.map((g) => ({
        '@type': 'BlogPosting',
        headline: g.title,
        url: `${siteOrigin}/guias/${getSlug(g)}`,
        image: g.imageUrl,
        datePublished: new Date(g.dataPublicacaoOriginal || g.createdAt || Date.now()).toISOString(),
        author: {
          '@type': 'Organization',
          name: g.author || 'Portal Hunter Club',
        },
        articleSection: g.category || 'Curiosidades',
      })),
    },
    {
      '@type': 'ItemList',
      name: 'Artigos e Matérias Soho Trends do Hunter Club',
      numberOfItems: guides.length,
      itemListElement: guides.map((g, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: g.title,
        url: `${siteOrigin}/guias/${getSlug(g)}`,
      })),
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Início', item: `${siteOrigin}/` },
        { '@type': 'ListItem', position: 2, name: 'Curiosidades e Soho Trends', item: `${siteOrigin}/guias` },
      ],
    },
  ];

  return (
    <div className="w-full flex-grow flex flex-col items-center bg-[#050505] min-h-screen text-white">
      <SEO 
         title="Curiosidades, Soho Trends e Clipping | Hunter Club" 
         description="Confira a Programação 2026/27, matérias Soho Trends dos DJs residentes, novidades, dicas de bem-estar, massagens e matérias na mídia sobre o Hunter Club em São Paulo." 
         keywords="blog hunter club, soho trends, djs hunter club brasília, programação 2026 27 hunter club, clube dos cuecas, sauna masculina brasília, curiosidades hunter club"
         url={`${siteOrigin}/guias`}
         jsonLd={blogJsonLd}
         noindex={false}
      />
      <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-10 md:py-20 flex flex-col items-center">
          <PromoBannerRenderer page="guias" position="top" />

          {/* TABS */}
          <div className="flex gap-4 mb-10 overflow-x-auto w-full justify-start md:justify-center border-b border-white/10 pb-2">
             <button onClick={() => setActiveTab('guias')} className={`uppercase font-oswald tracking-widest px-5 py-2 rounded-t-lg transition-colors whitespace-nowrap cursor-pointer ${activeTab === 'guias' ? 'text-[#F50080] border-b-2 border-[#F50080] font-bold' : 'text-gray-400 hover:text-white'}`}>Curiosidades</button>
             <button onClick={() => setActiveTab('clipping')} className={`uppercase font-oswald tracking-widest px-5 py-2 rounded-t-lg transition-colors whitespace-nowrap cursor-pointer ${activeTab === 'clipping' ? 'text-[#F50080] border-b-2 border-[#F50080] font-bold' : 'text-gray-400 hover:text-white'}`}>Clipping</button>
          </div>
          
          {loading ? (
            <div className="font-alfa text-[#F50080] animate-pulse">CARREGANDO...</div>
          ) : (
            <div className="w-full">
              {activeTab === 'guias' && (
                  translatedGuides.length === 0 ? (
                    <div className="font-barlow text-gray-400 text-center py-10">{t("Nenhuma curiosidade publicada ainda.")}</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
                      {translatedGuides.map(item => {
                        const itemSlug = getSlug(item as Guide);
                        return (
                        <article key={item.id} itemScope itemType="https://schema.org/BlogPosting" className="neon-box bg-[#141414] border border-white/10 group hover:border-[#A855F7]/70 transition-all duration-300 flex flex-col overflow-hidden">
                          <Link to={`/guias/${itemSlug}`} className="block w-full h-52 bg-gradient-to-br from-[#4934A6]/55 via-[#141414] to-[#4934A6]/55 overflow-hidden relative">
                              {item.imageUrl ? (
                                <img src={item.imageUrl} alt={item.title} loading="lazy" itemProp="image" className="w-full h-full object-cover object-top opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                              ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center gap-2 px-4 text-center">
                                  <i className="ph-duotone ph-flame text-5xl text-[#F50080]/70"></i>
                                  <span className="font-oswald text-[11px] uppercase tracking-[0.25em] text-[#C084FC]/80">HUNTER CLUB • CURIOSIDADES</span>
                                </div>
                              )}
                          </Link>
                          <div className="p-6 flex flex-col flex-grow">
                            <div className="font-oswald text-xs text-gray-400 mb-2 uppercase tracking-widest flex justify-between items-center gap-2">
                              <div className="flex gap-2 items-center min-w-0">
                                 <span itemProp="author" className="truncate">{(item as Guide).author || (item as Guide).authors?.[0] || 'Hunter Club'}</span>
                                 <span className="w-1 h-1 rounded-full bg-gray-500 shrink-0"></span>
                                 <span className="shrink-0">{Math.max(1, Math.ceil(((item as Guide).content || '').length / 1000))} {t("min de leitura") || "min de leitura"}</span>
                              </div>
                              <span itemProp="articleSection" className="px-2.5 py-0.5 rounded-full bg-[#A855F7]/25 border border-[#A855F7]/50 text-[#ff9db4] font-bold text-[10px] shrink-0">{item.category || 'CURIOSIDADES'}</span>
                            </div>
                            <h2 itemProp="headline" className="font-alfa guias-blog-title font-normal text-xl md:text-2xl uppercase mb-3 text-white group-hover:text-[#F50080] transition-colors leading-snug tracking-wide">
                              <Link to={`/guias/${itemSlug}`} itemProp="url" className="hover:text-[#F50080] transition-colors">
                                {item.title}
                              </Link>
                            </h2>
                            <p itemProp="description" className="font-barlow text-sm text-gray-300 line-clamp-3 mb-6 flex-grow">
                               {(item as Guide).excerpt || (item as Guide).content.replace(/<[^>]*>?/gm, '')}
                            </p>
                            <Link to={`/guias/${itemSlug}`} className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F50080] to-[#A855F7] text-white font-oswald font-bold text-xs uppercase tracking-widest hover:brightness-110 transition-all mt-auto w-fit">
                              {t("LER MAIS")} <i className="ph ph-arrow-right"></i>
                            </Link>
                          </div>
                        </article>
                      );})}
                    </div>
                  )
              )}

              {activeTab === 'clipping' && (
                  news.length === 0 ? (
                    <div className="font-barlow text-gray-400 text-center py-10">Nenhuma matéria de clipping publicada ainda.</div>
                  ) : (
                    <div className="flex flex-col gap-4 w-full">
                      {news.map(item => (
                        <div 
                          key={item.id} 
                          className="neon-box bg-[#141414] border border-white/10 hover:border-[#A855F7] transition-all duration-300 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 group shadow-lg"
                        >
                          <div className="flex flex-col gap-2 flex-grow">
                            <div className="flex flex-wrap items-center gap-3">
                              <span className="inline-flex items-center gap-1.5 font-oswald text-xs font-black tracking-widest px-3 py-1 rounded-full uppercase bg-gradient-to-r from-[#F50080] to-[#A855F7] text-white shadow-[0_0_12px_rgba(245, 0, 128,0.4)]">
                                <i className="ph ph-newspaper-clipping text-sm"></i>
                                {item.source || 'Clipping'}
                              </span>
                              <span className="font-oswald text-xs text-gray-400 tracking-wider uppercase">
                                {new Date(item.createdAt).toLocaleDateString('pt-BR')}
                              </span>
                              <span className="text-[11px] font-oswald tracking-widest uppercase text-gray-500">
                                • CLIPPING OFICIAL DA IMPRENSA
                              </span>
                            </div>
                            <h2 className="font-oswald font-bold text-xl md:text-2xl uppercase text-white group-hover:text-[#F50080] transition-colors leading-tight">
                              &ldquo;{item.title}&rdquo;
                            </h2>
                            {item.desc && (
                              <p className="font-barlow text-sm text-gray-300 leading-relaxed max-w-4xl">
                                {item.desc}
                              </p>
                            )}
                          </div>
                          <div className="shrink-0 flex items-center">
                            <a 
                              href={(item as NewsItem).link} 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="w-full md:w-auto btn-rg text-white font-oswald font-bold text-xs md:text-sm uppercase tracking-widest flex items-center justify-center gap-2 rounded-full px-6 py-3 transition-all duration-300 whitespace-nowrap"
                            >
                              LER NO PORTAL <i className="ph ph-arrow-square-out text-base"></i>
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )
              )}

            </div>
          )}

      <PromoBannerRenderer page="guias" position="bottom" />
      </div>
    </div>
  );
}
