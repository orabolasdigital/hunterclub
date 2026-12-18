import React, { useEffect, useState, useRef } from 'react';
import { useParams, Navigate, Link } from 'react-router-dom';
import { collection, query, getDocs, doc, updateDoc, increment, addDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { SEO } from '../components/seo/SEO';
import { CaretLeft, Heart, ShareNetwork, WhatsappLogo, FacebookLogo, TwitterLogo, CopySimple, MapPin, Clock, EnvelopeSimple, Globe } from '@phosphor-icons/react';
import { useTranslation } from '../contexts/LanguageContext';
import { createPortal } from 'react-dom';
import { ClubGalleryCarousel } from '../components/ClubGalleryCarousel';
import { ClubFrequencyChart } from '../components/ClubFrequencyChart';
import { HankyCodeTable } from '../components/HankyCodeTable';
import { BRAND_LOGOS } from '../data/assets';
import { mergeWithOfficialGuides } from '../data/officialGuides';

interface Guide {
  id: string;
  title: string;
  excerpt?: string;
  content: string;
  html?: string;
  imageUrl?: string;
  createdAt: number;
  dataPublicacaoOriginal?: number;
  dataUltimaAtualizacao?: number;
  author?: string;
  authors?: string[];
  slug?: string;
  slugHistory?: string[];
  category?: string;
  seoTitle?: string;
  seoDescription?: string;
  keywords?: string;
  tags?: string[];
  hashtags?: string[];
  relatedPosts?: string[];
  likes?: number;
  status?: string;
  visible?: boolean;
  isOfficialDefault?: boolean;
}

export function GuideDetails() {
  const { slug } = useParams<{ slug: string }>();
  const [rawGuide, setRawGuide] = useState<Guide | null>(null);
  const [allGuides, setAllGuides] = useState<Guide[]>([]);
  const [loading, setLoading] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [user, setUser] = useState<any>(null);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  const { translateDoc, translateList, t } = useTranslation();
  const guide = rawGuide ? translateDoc(rawGuide, ['title', 'content', 'excerpt', 'html', 'category']) : null;
  const translatedAllGuides = translateList(allGuides, ['title', 'excerpt']);

  const isProtectedGuide = Boolean(
    rawGuide?.id === 'sfyI8PNLphMzDwSWinko' || 
    rawGuide?.slug === 'guiaatualizadodeclubesgaysdesaopaulo' || 
    rawGuide?.slug === 'guiaatualizadoclubesgayssp2027' ||
    (rawGuide?.title && rawGuide.title.toLowerCase().includes('clubes gays'))
  );

  // Proteção Anti-Cópia, Anti-Print e Anti-Screenshot para o Guia de Clubes Gays
  useEffect(() => {
    if (!isProtectedGuide) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      return false;
    };

    const handleCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      return false;
    };

    const handleCut = (e: ClipboardEvent) => {
      e.preventDefault();
      return false;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      // Bloquear atalhos de cópia, corte, salvar, inspecionar e imprimir
      if ((e.ctrlKey || e.metaKey) && ['c', 'x', 'p', 's', 'u', 'a'].includes(key)) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Bloquear DevTools (F12, Ctrl+Shift+I/J/C)
      if (e.key === 'F12' || ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key))) {
        e.preventDefault();
        e.stopPropagation();
        return false;
      }
      // Bloquear tecla PrintScreen limpando clipboard
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText('');
          }
        } catch (err) {}
        return false;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'PrintScreen') {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText('');
          }
        } catch (err) {}
      }
    };

    window.addEventListener('contextmenu', handleContextMenu, { capture: true });
    window.addEventListener('copy', handleCopy, { capture: true });
    window.addEventListener('cut', handleCut, { capture: true });
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    window.addEventListener('keyup', handleKeyUp, { capture: true });

    const styleEl = document.createElement('style');
    styleEl.id = 'guide-anti-copy-protection';
    styleEl.innerHTML = `
      @media print {
        body, html { display: none !important; opacity: 0 !important; visibility: hidden !important; }
      }
      .guide-protected-content {
        -webkit-user-select: none !important;
        -moz-user-select: none !important;
        -ms-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none !important;
      }
    `;
    document.head.appendChild(styleEl);

    return () => {
      window.removeEventListener('contextmenu', handleContextMenu, { capture: true } as any);
      window.removeEventListener('copy', handleCopy, { capture: true } as any);
      window.removeEventListener('cut', handleCut, { capture: true } as any);
      window.removeEventListener('keydown', handleKeyDown, { capture: true } as any);
      window.removeEventListener('keyup', handleKeyUp, { capture: true } as any);
      const existing = document.getElementById('guide-anti-copy-protection');
      if (existing) existing.remove();
    };
  }, [isProtectedGuide]);

  const renderGuideBody = () => {
    if (!guide) return null;
    const content = guide.content || '';

    // Interatividade 1: Gráfico de Frequência do Clube
    if (guide.slug === 'osmelhoresdiasehorarios' || guide.id === 'LyNieoNDlhLov4ZQr2bv' || content.includes('rgFrequencyChartPortal')) {
      const chartRegex = /<\s*div[^>]*id=["']rgFrequencyChartPortal["'][^>]*>[\s\S]*?<\s*\/\s*div\s*>/i;
      const match = content.match(chartRegex);
      let partBefore = '';
      let partAfter = '';

      if (match && match.index !== undefined) {
        partBefore = content.substring(0, match.index);
        partAfter = content.substring(match.index + match[0].length);
      } else {
        const firstP = content.indexOf('</p>');
        const secondP = firstP !== -1 ? content.indexOf('</p>', firstP + 4) : -1;
        const splitPoint = secondP !== -1 ? secondP + 4 : (firstP !== -1 ? firstP + 4 : 0);
        partBefore = content.substring(0, splitPoint);
        partAfter = content.substring(splitPoint);
      }

      return (
        <>
          <div 
            className="mt-2 custom-wysiwyg-content"
            dangerouslySetInnerHTML={{ __html: partBefore }} 
          />
          <div className="my-8 w-full">
            <ClubFrequencyChart />
          </div>
          {partAfter && (
            <div 
              className="custom-wysiwyg-content"
              dangerouslySetInnerHTML={{ __html: partAfter }} 
            />
          )}
        </>
      );
    }

    // Interatividade 2: Carrossel Oficial da Galeria
    if (guide.slug === 'pordentrodorgbarclub' || guide.id === 'BnTPYsEIzCk5TUMTXtrb' || content.includes('rgClubGalleryCarousel')) {
      const carouselRegex = /<\s*div[^>]*id=["']rgClubGalleryCarousel["'][^>]*>[\s\S]*?<\s*\/\s*div\s*>/i;
      const match = content.match(carouselRegex);
      let partBefore = '';
      let partAfter = '';

      if (match && match.index !== undefined) {
        partBefore = content.substring(0, match.index);
        partAfter = content.substring(match.index + match[0].length);
      } else {
        const markerHeading = 'CONHEÇA OS AMBIENTES';
        const hIdx = content.indexOf(markerHeading);
        if (hIdx !== -1) {
          const nextTag = content.indexOf('>', hIdx);
          const splitPoint = nextTag !== -1 ? nextTag + 1 : hIdx;
          partBefore = content.substring(0, splitPoint);
          partAfter = content.substring(splitPoint);
        } else {
          partBefore = content;
          partAfter = '';
        }
      }

      return (
        <>
          <div 
            className="mt-2 custom-wysiwyg-content"
            dangerouslySetInnerHTML={{ __html: partBefore }} 
          />
          <div className="my-8 w-full">
            <ClubGalleryCarousel />
          </div>
          {partAfter && (
            <div 
              className="custom-wysiwyg-content"
              dangerouslySetInnerHTML={{ __html: partAfter }} 
            />
          )}
        </>
      );
    }

    // Interatividade 3: Tabela do Código Hanky
    if (guide.slug === 'codigohankylinguagemsecreta' || guide.id === 'wlVam7tbatiDCF9QDhvD' || content.includes('rgHankyTablePortal')) {
      const hankyRegex = /<\s*div[^>]*id=["']rgHankyTablePortal["'][^>]*>[\s\S]*?<\s*\/\s*div\s*>/i;
      const match = content.match(hankyRegex);
      let partBefore = '';
      let partAfter = '';

      if (match && match.index !== undefined) {
        partBefore = content.substring(0, match.index);
        partAfter = content.substring(match.index + match[0].length);
      } else {
        const markerHeading = 'A TABELA OFICIAL DO CÓDIGO HANKY';
        const hIdx = content.indexOf(markerHeading);
        if (hIdx !== -1) {
          const nextP = content.indexOf('</p>', hIdx);
          const splitPoint = nextP !== -1 ? nextP + 4 : hIdx;
          partBefore = content.substring(0, splitPoint);
          partAfter = content.substring(splitPoint);
        } else {
          partBefore = content;
          partAfter = '';
        }
      }

      return (
        <>
          <div 
            className="mt-2 custom-wysiwyg-content"
            dangerouslySetInnerHTML={{ __html: partBefore }} 
          />
          <div className="my-8 w-full">
            <HankyCodeTable />
          </div>
          {partAfter && (
            <div 
              className="custom-wysiwyg-content"
              dangerouslySetInnerHTML={{ __html: partAfter }} 
            />
          )}
        </>
      );
    }

    return (
      <div 
        className="mt-2 custom-wysiwyg-content"
        dangerouslySetInnerHTML={{ __html: content }} 
      />
    );
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    async function fetchGuide() {
      try {
        if (!slug) return;
        
        const q = query(collection(db, 'guides'));
        const querySnapshot = await getDocs(q);
        const rawDocs = querySnapshot.docs.map(d => ({
          id: d.id,
          ...d.data()
        })) as Guide[];
        const guidesData = mergeWithOfficialGuides(rawDocs) as Guide[];

        setAllGuides(guidesData);

        const found = guidesData.find(g => {
            if (g.id === slug) return true;
            if (g.slug === slug) return true;
            if (g.slugHistory && g.slugHistory.includes(slug)) return true;
            if (!g.title) return false;
            const generated = g.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase();
            return generated === slug;
        });

        if (found) {
            setRawGuide(found);
            setLikesCount(found.likes || 0);
            const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '[]');
            if (likedPosts.includes(found.id)) {
               setHasLiked(true);
            }
            
            // Increment views without triggering PERMISSION_DENIED for non-admin visitors
            const viewedPosts = JSON.parse(localStorage.getItem('viewedPosts') || '[]');
            if (!viewedPosts.includes(found.id)) {
               try {
                  localStorage.setItem('viewedPosts', JSON.stringify([...viewedPosts, found.id]));
                  const currentAuthUser = auth.currentUser;
                  if (!found.isOfficialDefault && currentAuthUser?.emailVerified && currentAuthUser.email === 'ocristianogarcia@gmail.com') {
                    const guideRef = doc(db, 'guides', found.id);
                    await updateDoc(guideRef, { views: increment(1) }).catch(() => {});
                  } else {
                    await addDoc(collection(db, 'page_views'), {
                      page: `/guias/${slug}`,
                      guideId: found.id,
                      timestamp: new Date().toISOString()
                    }).catch(() => {});
                  }
               } catch (e) {
                  // Ignorar falhas não críticas de contagem de visualização
               }
            }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    fetchGuide();
  }, [slug]);

  useEffect(() => {
    const handleScroll = () => {
       const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
       const progress = totalHeight > 0 ? (window.scrollY / totalHeight) * 100 : 0;
       setScrollProgress(Math.min(100, Math.max(0, progress)));
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Tabela do Código Hanky agora gerenciada nativamente via componente React HankyCodeTable

  const handleLike = async () => {
     if (!guide || hasLiked) return;
     try {
        const currentAuthUser = auth.currentUser;
        if (!guide.isOfficialDefault && currentAuthUser?.emailVerified && currentAuthUser.email === 'ocristianogarcia@gmail.com') {
          const guideRef = doc(db, 'guides', guide.id);
          await updateDoc(guideRef, { likes: increment(1) }).catch(() => {});
        }
        setHasLiked(true);
        setLikesCount(prev => prev + 1);
        const likedPosts = JSON.parse(localStorage.getItem('likedPosts') || '[]');
        localStorage.setItem('likedPosts', JSON.stringify([...likedPosts, guide.id]));
     } catch (e) {
        console.error("Erro ao curtir:", e);
     }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !guide) return;
    
    setSendingComment(true);
    try {
      const currentAuthUser = auth.currentUser;
      if (currentAuthUser?.emailVerified) {
        await addDoc(collection(db, 'guides_comments'), {
          guideId: guide.id,
          content: commentText.trim(),
          userId: currentAuthUser.uid,
          userName: currentAuthUser.displayName || currentAuthUser.email || 'Membro',
          createdAt: Date.now(),
          approved: false
        }).catch(() => {});
      }
      
      const text = `Olá! Vim pelo post "${guide.title}" no site do Hunter Club.\n\nMeu comentário:\n${commentText}`;
      const url = `https://wa.me/5511921858990?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');
      setCommentText('');
    } catch (err) {
      console.error("Erro ao enviar comentário", err);
    } finally {
      setSendingComment(false);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyLink = () => {
     navigator.clipboard.writeText(shareUrl).then(() => {
       setCopiedLink(true);
       setTimeout(() => setCopiedLink(false), 2500);
     }).catch(() => {});
  };

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-black flex items-center justify-center">
        <div className="font-alfa text-[#F50080] animate-pulse">CARREGANDO CURIOSIDADE...</div>
      </div>
    );
  }

  if (!guide) {
    return <Navigate to="/guias" replace />;
  }

  if (slug && guide.slug && slug !== guide.slug && guide.slugHistory?.includes(slug)) {
    return <Navigate to={`/guias/${guide.slug}`} replace />;
  }

  if (slug && slug.includes('-') && !guide.slug) {
    const newSlug = slug.replace(/-/g, '').toLowerCase();
    return <Navigate to={`/guias/${newSlug}`} replace />;
  }

  const metaTitle = (guide as any).socialShareTitle || guide.seoTitle || `${guide.title} | Hunter Club`;
  const metaDesc = (guide as any).socialShareDesc || guide.seoDescription || guide.excerpt || `Saiba mais sobre ${guide.title} no Hunter Club em São Paulo.`;
  const metaImage = (guide as any).socialShareImage || guide.imageUrl || BRAND_LOGOS.squareColor;
  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://hunterclub.vercel.app';
  const canonicalSlug = guide.slug || slug || guide.id;
  const currentUrl = `${siteOrigin}/guias/${canonicalSlug}`;
  const plainTextContent = (guide.content || '').replace(/<[^>]*>?/gm, ' ').replace(/\s+/g, ' ').trim();
  const wordCount = plainTextContent ? plainTextContent.split(' ').length : 200;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));
  const publishedIso = new Date(guide.dataPublicacaoOriginal || guide.createdAt || Date.now()).toISOString();
  const modifiedIso = new Date(guide.dataUltimaAtualizacao || guide.createdAt || Date.now()).toISOString();
  const articleAuthorName = guide.author || guide.authors?.[0] || 'Portal Hunter Club';

  const schemaOrgJSONLD = [
    {
      "@type": ["BlogPosting", "Article"],
      "@id": `${currentUrl}#article`,
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": currentUrl
      },
      "headline": guide.title,
      "name": metaTitle,
      "description": metaDesc,
      "image": [metaImage],
      "inLanguage": "pt-BR",
      "articleSection": guide.category || "Curiosidades",
      "wordCount": wordCount,
      "keywords": guide.keywords || (Array.isArray(guide.tags) ? guide.tags.join(', ') : "hunter club, sauna masculina brasília, clube gay df, eventos brasília"),
      "author": {
        "@type": "Organization",
        "name": articleAuthorName,
        "url": "https://hunterclub.vercel.app"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Hunter Club",
        "url": "https://hunterclub.vercel.app",
        "logo": {
          "@type": "ImageObject",
          "url": BRAND_LOGOS.squareColor
        }
      },
      "datePublished": publishedIso,
      "dateModified": modifiedIso,
      "isAccessibleForFree": guide.status !== 'subscriber',
      "contentLocation": {
        "@type": "Place",
        "name": "Hunter Club",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "SCS QD 5 BLOCO A, Loja 18, Ed. Nicolas Caminha",
          "addressLocality": "São Paulo",
          "addressRegion": "DF",
          "postalCode": "70305-919",
          "addressCountry": "BR"
        },
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": -15.7975,
          "longitude": -47.8898
        }
      }
    },
    {
      "@type": "BreadcrumbList",
      "itemListElement": [
        { "@type": "ListItem", "position": 1, "name": "Início", "item": `${siteOrigin}/` },
        { "@type": "ListItem", "position": 2, "name": "Curiosidades e Soho Trends", "item": `${siteOrigin}/guias` },
        { "@type": "ListItem", "position": 3, "name": guide.title, "item": currentUrl }
      ]
    }
  ];

  return (
    <>
      <SEO 
         title={metaTitle}
         description={metaDesc}
         keywords={guide.keywords}
         image={metaImage}
         ogTitle={metaTitle}
         ogDescription={metaDesc}
         type="article"
         url={currentUrl}
         jsonLd={schemaOrgJSONLD}
         noindex={false}
         articlePublishedTime={publishedIso}
         articleModifiedTime={modifiedIso}
         articleSection={guide.category || 'Curiosidades'}
         articleAuthor={articleAuthorName}
         articleTags={guide.tags}
         geoRegion={(guide as any).geoRegion || "BR-DF"}
         geoPlacename={(guide as any).geoPlacename || "São Paulo, Setor Comercial Sul"}
         geoPosition={(guide as any).geoPosition || "-15.7975;-47.8898"}
      />

      {/* Reading Progress Bar */}
      <div className="fixed top-0 left-0 h-1 bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] z-50 transition-all duration-100 ease-out" style={{ width: `${scrollProgress}%` }}></div>

      <article className="w-full flex-grow flex flex-col items-center bg-[#050505] min-h-screen text-white pb-20">
        
        {/* Banner Hero */}
        <div className="w-full min-h-[46vh] md:min-h-[54vh] xl:min-h-[60vh] relative border-b border-[#A855F7]/30 flex items-end">
          {guide.imageUrl ? (
            <img src={guide.imageUrl} alt={guide.title} className="absolute inset-0 w-full h-full object-cover object-top opacity-60" />
          ) : (
            <div className="absolute inset-0 w-full h-full bg-gradient-to-br from-[#4934A6]/60 via-[#141414] to-[#4934A6]/55 flex items-center justify-center">
               <i className="ph-duotone ph-flame text-7xl text-[#F50080]/40"></i>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/70 to-black/30"></div>
          
          <div className="relative z-10 p-6 pt-28 md:p-12 md:pt-32 w-full max-w-[960px] mx-auto flex flex-col items-center text-center">
            <span className="font-oswald uppercase tracking-[0.2em] text-xs font-bold text-[#ff9db4] mb-4 px-4 py-1 border border-[#A855F7]/55 bg-[#4934A6]/40 backdrop-blur-sm rounded-full">
               {guide.category || 'BLOG'}
            </span>
            <h1 className="font-alfa text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-white uppercase tracking-tight drop-shadow-lg leading-[1.12] mb-4 max-w-4xl">
               {guide.title}
            </h1>
            {guide.excerpt && (
              <p className="font-barlow text-sm sm:text-base md:text-lg text-zinc-300 max-w-2xl leading-relaxed mb-5">
                {guide.excerpt}
              </p>
            )}
            <div className="font-oswald text-xs md:text-sm text-gray-300 uppercase tracking-widest flex flex-wrap items-center justify-center gap-3 bg-black/50 backdrop-blur-md border border-white/10 px-4 py-2 rounded-full">
               <span>{new Date(guide.dataPublicacaoOriginal || guide.createdAt).toLocaleDateString('pt-BR')}</span>
               <span className="w-1.5 h-1.5 rounded-full bg-[#F50080]"></span>
               <span>{guide.author || guide.authors?.[0] || 'Portal Hunter Club'}</span>
               <span className="w-1.5 h-1.5 rounded-full bg-[#F50080]"></span>
               <span>{readingTime} min de leitura</span>
            </div>
          </div>
        </div>

        {/* Barra de Voltar */}
        <div className="w-full border-b border-white/5 bg-[#141414]/95 backdrop-blur-md sticky top-0 z-40">
           <div className="max-w-[960px] mx-auto px-4 lg:px-8 py-3 flex items-center justify-between">
              <Link to="/guias" className="flex items-center gap-2 text-gray-300 hover:text-[#F50080] font-oswald text-xs md:text-sm uppercase tracking-widest transition-colors w-fit">
                 <CaretLeft size={16} />
                 VOLTAR PARA O BLOG
              </Link>
              <span className="hidden sm:inline-block font-oswald text-xs uppercase tracking-[0.18em] text-[#ff9db4]/80 truncate max-w-[55%]">
                {guide.category || 'CURIOSIDADES'}
              </span>
           </div>
        </div>

        {/* Corpo Editorial do Artigo */}
        <div 
           className={`w-full max-w-[960px] mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 relative ${isProtectedGuide ? 'guide-protected-content select-none' : ''}`} 
           ref={contentRef}
           onContextMenu={isProtectedGuide ? (e) => e.preventDefault() : undefined}
           onCopy={isProtectedGuide ? (e) => e.preventDefault() : undefined}
           onCut={isProtectedGuide ? (e) => e.preventDefault() : undefined}
        >
            {(guide.status === 'subscriber' && !user) ? (
                <div className="relative">
                   <div 
                      className="mt-2 custom-wysiwyg-content blur-sm select-none"
                      dangerouslySetInnerHTML={{ __html: guide.content.substring(0, 1000) + '...' }} 
                   />
                   <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-md rounded-lg border border-[#F50080]/30 p-8 text-center mt-20">
                      <i className="ph ph-lock-key text-5xl text-[#F50080] mb-4"></i>
                      <h3 className="font-oswald text-2xl uppercase text-white mb-2">Conteúdo Exclusivo</h3>
                      <p className="font-barlow text-gray-300 mb-6 max-w-md">
                         Este artigo contém conteúdo sensível e é reservado para membros cadastrados. Faça o login ou cadastre-se gratuitamente para liberar a leitura.
                      </p>
                      <Link to="/login" className="bg-[#F50080] text-white font-oswald uppercase tracking-widest font-bold py-3 px-8 rounded hover:bg-[#b00808] hover:text-white transition-colors inline-block">
                         FAZER LOGIN OU CADASTRO
                      </Link>
                   </div>
                </div>
            ) : (
                <>
                   {renderGuideBody()}
                   {guide.html && (
                      <div className="mt-8 pt-8 border-t border-white/10" dangerouslySetInnerHTML={{ __html: guide.html }} />
                   )}
                </>
            )}
        </div>

        {/* Data Atualizada e Comentários */}
        <div className="w-full max-w-[1000px] mx-auto px-4 lg:px-8 pb-6 mt-8">
           {(guide.dataUltimaAtualizacao && guide.dataUltimaAtualizacao !== guide.dataPublicacaoOriginal) && (
             <p className="font-barlow text-xs text-gray-500 mb-6 italic">
                Este texto foi atualizado em {new Date(guide.dataUltimaAtualizacao).toLocaleDateString('pt-BR')}.
             </p>
           )}
           <div className="flex flex-col md:flex-row items-stretch gap-6">
               {/* Coluna Esquerda: Envie seu Comentário */}
               <div className="flex-1 w-full bg-zinc-950/80 border border-white/10 rounded-xl p-5 flex flex-col justify-between shadow-lg">
                   <div>
                       <h3 className="font-oswald text-lg text-[#F50080] uppercase tracking-widest mb-1">Envie seu comentário</h3>
                       <p className="font-barlow text-sm text-gray-400 mb-4">
                          Sua mensagem será enviada para o nosso WhatsApp e registrada.
                       </p>
                   </div>
                   <form onSubmit={handleCommentSubmit} className="flex items-center gap-2 w-full max-w-sm mt-2">
                       <input 
                         type="text" 
                         value={commentText}
                         onChange={e => setCommentText(e.target.value)}
                         placeholder="Escreva sua sugestão ou comentário..." 
                         required
                         className="flex-1 bg-transparent border-b border-white/20 px-2 py-1 text-sm text-white font-barlow outline-none focus:border-[#F50080] transition-colors"
                       />
                       <button 
                         type="submit" 
                         disabled={sendingComment}
                         className="text-[#25D366] hover:text-white transition-colors flex items-center gap-1 p-1 disabled:opacity-50 font-oswald uppercase text-xs cursor-pointer"
                         title="Enviar WhatsApp"
                       >
                         <WhatsappLogo size={20} /> ENVIAR
                       </button>
                   </form>
               </div>
               
               {/* Coluna Direita: Contatos Oficiais Hunter Club */}
               <div className="md:w-5/12 w-full bg-[#141414] border border-[#A855F7]/35 rounded-2xl p-5 flex flex-col gap-3 shadow-lg">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                     <span className="font-oswald text-base text-[#F50080] uppercase font-bold tracking-wider">HUNTER CLUB</span>
                     <span className="text-[11px] font-mono text-[#C084FC] bg-[#4934A6]/25 px-2.5 py-0.5 rounded-full border border-[#A855F7]/35">São Paulo • DF</span>
                  </div>

                  <div className="flex flex-col gap-3 font-barlow text-sm text-zinc-300 py-1">
                     <a href="https://wa.me/5511921858990" target="_blank" rel="noreferrer" className="flex items-center gap-2.5 text-zinc-200 hover:text-[#F50080] transition-colors group">
                        <WhatsappLogo size={20} className="text-[#25D366] shrink-0" weight="fill" />
                        <span className="font-mono text-sm group-hover:underline">+55 61 98163-0364</span>
                     </a>
                     <a href="mailto:sohoclube@gmail.com" className="flex items-center gap-2.5 text-zinc-200 hover:text-[#F50080] transition-colors group">
                        <EnvelopeSimple size={20} className="text-[#F50080] shrink-0" weight="fill" />
                        <span className="text-xs break-all group-hover:underline">sohoclube@gmail.com</span>
                     </a>
                     <div className="flex items-start gap-2.5 text-zinc-300">
                        <MapPin size={20} className="text-[#F50080] shrink-0 mt-0.5" weight="fill" />
                        <span className="text-xs leading-relaxed">
                          SCS Qd. 5, Bloco A, Loja 18
                          <br />
                          Ed. Nicolas Caminha — São Paulo/SP
                        </span>
                     </div>
                  </div>
               </div>
           </div>
        </div>

        {/* Tags, Compartilhamento e Curtidas */}
        {((guide.status !== 'subscriber') || user) && (
        <div className="w-full max-w-[960px] mx-auto px-4 lg:px-8 pb-10">
           <div className="flex flex-wrap gap-4 items-center justify-between border-t border-b border-white/10 py-6">
              
              <div className="flex flex-col gap-2">
                 {(Array.isArray(guide.tags) && guide.tags.length > 0) && (
                    <div className="flex flex-wrap items-center gap-2">
                       <span className="text-gray-500 font-oswald text-sm uppercase mr-1">Tags:</span>
                       {guide.tags.map((tag, i) => (
                          <span key={i} className="text-xs font-barlow text-[#ff9db4] bg-[#4934A6]/25 border border-[#A855F7]/35 px-2.5 py-1 rounded-full">{tag}</span>
                       ))}
                    </div>
                 )}
                 {(Array.isArray(guide.hashtags) && guide.hashtags.length > 0) && (
                    <div className="flex flex-wrap items-center gap-2">
                       <span className="text-gray-500 font-oswald text-sm uppercase mr-1">Hashtags:</span>
                       {guide.hashtags.map((ht, i) => (
                          <span key={i} className="text-xs font-barlow text-gray-400">{ht}</span>
                       ))}
                    </div>
                 )}
              </div>

              <div className="flex items-center gap-6 mt-4 md:mt-0">
                 <button 
                    onClick={handleLike}
                    className={`flex items-center gap-2 font-oswald uppercase tracking-widest text-sm transition-colors ${hasLiked ? 'text-[#F50080]' : 'text-gray-400 hover:text-[#F50080]'}`}
                 >
                    <Heart size={24} weight={hasLiked ? "fill" : "regular"} className={hasLiked ? 'animate-bounce' : ''} />
                    <span>{likesCount} curtidas</span>
                 </button>

                 <div className="flex items-center gap-3">
                    <span className="text-gray-500 font-oswald text-sm uppercase mr-1 flex items-center gap-1"><ShareNetwork size={16}/> Compartilhar:</span>
                    <a href={`https://api.whatsapp.com/send?text=${encodeURIComponent(guide.title + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#25D366] transition-colors">
                       <WhatsappLogo size={24} />
                    </a>
                    <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#1877F2] transition-colors">
                       <FacebookLogo size={24} />
                    </a>
                    <a href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(guide.title)}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#1DA1F2] transition-colors">
                       <TwitterLogo size={24} />
                    </a>
                    <button onClick={copyLink} className="text-gray-400 hover:text-white transition-colors flex items-center gap-1 text-xs font-oswald uppercase" title="Copiar link">
                       <CopySimple size={24} />
                       {copiedLink && <span className="text-[#C084FC]">Copiado!</span>}
                    </button>
                 </div>
              </div>
           </div>
        </div>
        )}

        {/* Posts Relacionados */}
        {guide.relatedPosts && guide.relatedPosts.length > 0 && (
           <div className="w-full max-w-[960px] mx-auto px-4 lg:px-8 py-10 border-t border-white/10">
              <h3 className="font-alfa text-2xl bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase mb-8">{t("Posts Relacionados") || "Posts Relacionados"}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                 {guide.relatedPosts.map(id => {
                    const rel = translatedAllGuides.find(g => g.id === id);
                    if (!rel) return null;
                    const relSlug = rel.slug || (rel.title ? rel.title.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]/g, "").toLowerCase() : rel.id);
                    return (
                       <Link key={rel.id} to={`/guias/${relSlug}`} className="bg-[#141414] border border-white/10 rounded-2xl overflow-hidden group hover:border-[#A855F7]/60 transition-colors flex flex-col h-full">
                          <div className="w-full h-36 bg-black overflow-hidden relative">
                              {rel.imageUrl ? (
                                <img src={rel.imageUrl} alt={rel.title} className="w-full h-full object-cover object-top opacity-70 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center bg-[#050505]">
                                  <i className="ph ph-article text-3xl text-[#F50080]/30"></i>
                                </div>
                              )}
                          </div>
                          <div className="p-4 flex flex-col flex-grow">
                             <div className="font-oswald text-[10px] text-gray-500 mb-2 uppercase tracking-widest flex justify-between">
                               <span>{new Date(rel.dataPublicacaoOriginal || rel.createdAt).toLocaleDateString('pt-BR')}</span>
                               <span className="text-[#ff9db4]">{rel.category || 'CURIOSIDADES'}</span>
                             </div>
                             <h4 className="font-oswald font-bold text-lg uppercase mb-2 text-white group-hover:text-[#F50080] transition-colors line-clamp-2">{rel.title}</h4>
                             <p className="font-barlow text-xs text-gray-400 line-clamp-2 flex-grow">
                                {(rel.excerpt || (rel.content ? rel.content.replace(/<[^>]*>?/gm, '') : ''))}
                             </p>
                          </div>
                       </Link>
                    );
                 })}
              </div>
           </div>
        )}

      </article>
    </>
  );
}
