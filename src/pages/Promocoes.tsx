import React, { useEffect, useState } from 'react';
import {
  Lightning,
  Ticket,
  Cake,
  Crown,
  CalendarCheck,
  Coins,
  Tag,
  Sparkle,
  Star,
  UserPlus,
  ArrowsClockwise,
  VinylRecord,
  BeerBottle,
  Martini,
} from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { collection, doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useWhatsApp } from '../hooks/useWhatsApp';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import { getOfficialPromotions, OfficialPromotion } from '../utils/promocoes';

const renderBlockIcon = (iconName: string, color: string = '#F50080', size: number = 32) => {
  switch ((iconName || '').toLowerCase()) {
    case 'arrows-clockwise':
    case 'replay':
      return <ArrowsClockwise size={size} weight="bold" color={color} />;
    case 'lightning':
      return <Lightning size={size} weight="fill" color={color} />;
    case 'vinyl-record':
    case 'dj':
      return <VinylRecord size={size} weight="fill" color={color} />;
    case 'ticket':
      return <Ticket size={size} weight="fill" color={color} />;
    case 'cake':
      return <Cake size={size} weight="fill" color={color} />;
    case 'crown':
      return <Crown size={size} weight="fill" color={color} />;
    case 'coins':
      return <Coins size={size} weight="fill" color={color} />;
    case 'calendar':
    case 'calendar-check':
      return <CalendarCheck size={size} weight="fill" color={color} />;
    case 'star':
      return <Star size={size} weight="fill" color={color} />;
    case 'user-plus':
    case 'novatos':
      return <UserPlus size={size} weight="fill" color={color} />;
    case 'tag':
      return <Tag size={size} weight="fill" color={color} />;
    default:
      return <Sparkle size={size} weight="fill" color={color} />;
  }
};

export function Promocoes() {
  const { config: wppConfig } = useWhatsApp();
  const wppNum = (wppConfig?.centralNumber || '5511921858990').replace(/\D/g, '');

  const [promos, setPromos] = useState<OfficialPromotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [seoConfig, setSeoConfig] = useState<any>(null);

  useEffect(() => {
    const unsubPromos = onSnapshot(
      collection(db, 'promocoes'),
      (snapshot) => {
        const dbDocsMap = new Map<string, any>();
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          dbDocsMap.set(docSnap.id, data);
          if (data.nome) dbDocsMap.set(String(data.nome).toUpperCase(), data);
        });

        // Exclui o Happy Hour do grid de 6 boxes (pois já está em destaque principal no topo)
        // Todas as 6 promoções/programas abaixo ficam 100% ATIVAS na ordem exata:
        // Linha 1: VIP Aniversário | Residência de DJs | Seja um Interativo
        // Linha 2: Faça sua festa com a gente | Junte e Ganhe | Top Membros
        const officialList = getOfficialPromotions(wppNum)
          .filter((item) => item.id !== 'promo_happy_hour' && item.id !== 'promo_primeira_hora')
          .map((item) => {
            const dbMatch = dbDocsMap.get(item.id) || dbDocsMap.get(item.nomePDV.toUpperCase());
            if (!dbMatch) return item;
            return {
              ...item,
              status: dbMatch.status || item.status,
              valor: dbMatch.valor !== undefined ? Number(dbMatch.valor) : item.valor,
            };
          })
          .filter((item) => item.status !== 'Inativa')
          .sort((a, b) => (a.order || 0) - (b.order || 0));

        setPromos(officialList);
        setLoading(false);
      },
      (error) => {
        console.error('Erro ao carregar promoções:', error);
        setPromos(getOfficialPromotions(wppNum).filter((i) => i.id !== 'promo_happy_hour' && i.id !== 'promo_primeira_hora'));
        setLoading(false);
      }
    );

    getDoc(doc(db, 'settings', 'promocoes_config'))
      .then((snap) => {
        if (snap.exists()) setSeoConfig(snap.data());
      })
      .catch(() => {});

    return () => unsubPromos();
  }, [wppNum]);

  return (
    <div className="w-full flex-grow flex flex-col items-center">
      <SEO
        title={seoConfig?.seoTitle || 'Promoções Vigentes e Vantagens para Membros | Hunter Club'}
        description={
          seoConfig?.seoDescription ||
          'Conheça a promoção Primeira Hora (das 17h às 19h, pague R$ 15 e ganhe 1 drink) e as vantagens vigentes do Hunter Club em São Paulo.'
        }
        keywords={
          seoConfig?.seoKeywords ||
          'promoções hunter club, primeira hora hunter club, vantagens membros hunter club, santa cecília sp'
        }
        image={seoConfig?.seoImage}
        ogTitle={seoConfig?.ogTitle || 'Promoções Vigentes | Hunter Club'}
        ogDescription={seoConfig?.ogDescription}
      />

      <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 py-10 md:py-16 flex flex-col items-center">
        <PromoBannerRenderer page="promocoes" position="top" />

        {/* 1. CABEÇALHO DA PÁGINA */}
        <div className="text-center max-w-3xl mb-12 animate-in fade-in">
          <h1 className="font-alfa text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-[#F50080] via-[#A855F7] to-[#C084FC] bg-clip-text text-transparent uppercase tracking-wider mb-4">
            Vantagens Hunter Club
          </h1>
          <p className="font-barlow font-normal text-gray-300 text-sm md:text-base leading-relaxed">
            Quem frequenta o Hunter Club tem ainda mais vantagens! Confira nossa promoção vigente em destaque e as inscrições abertas para DJs e Interativos.
          </p>
        </div>

        {loading ? (
          <div className="min-h-[30vh] flex items-center justify-center">
            <div className="text-[#F50080] animate-pulse font-oswald text-lg uppercase tracking-widest">
              Carregando promoções...
            </div>
          </div>
        ) : (
          <section className="w-full mb-16 flex flex-col gap-6 md:gap-8">
            {/* LINHA 1 (DESTAQUE PRINCIPAL): HAPPY HOUR (ÚNICO BOX COM CTA PARA /voucher) */}
            <div className="relative overflow-hidden p-6 md:p-8 lg:p-10 rounded-[10px] border border-[#A855F7]/60 bg-[#141414]">
              <div
                className="absolute top-0 left-0 right-0 h-[3px]"
                style={{ background: 'var(--gradient-brand)' }}
              />
              <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
                <div className="space-y-3 max-w-3xl text-left">
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="w-11 h-11 rounded-[8px] bg-[#F50080] flex items-center justify-center shrink-0">
                      <Martini size={24} weight="fill" color="#FAFAFA" />
                    </div>
                    <div>
                      <span className="block font-oswald text-[11px] uppercase tracking-[0.2em] text-[#C084FC] font-bold">
                        Promoção Vigente em Destaque • Quinta a Domingo • 17h às 19h
                      </span>
                      <h2 className="font-alfa text-2xl sm:text-3xl md:text-4xl uppercase tracking-wide text-[#FAFAFA] leading-tight">
                        HAPPY HOUR
                      </h2>
                    </div>
                  </div>

                  <p className="font-barlow text-[#FAFAFA] text-base md:text-lg leading-relaxed">
                    Resgate seu <strong>Voucher Happy Hour</strong> e entre no Hunter Club das <strong>17h às 19h</strong> pagando apenas <strong>R$ 15,00 com 1 drink incluso</strong> e <strong>armário reservado automaticamente no PDV</strong>. Você pode fazer o cadastro e emitir o voucher quantas vezes quiser!
                  </p>
                  <p className="font-barlow text-[#A3A3A3] text-sm leading-relaxed">
                    <strong>Importante:</strong> caso chegue ou abra a comanda após as 19h, você paga o valor normal da entrada, <strong>mas continua ganhando o seu drink!</strong>
                  </p>
                </div>

                <div className="flex flex-col gap-2.5 shrink-0 lg:min-w-[270px]">
                  <Button
                    href="/voucher"
                    variant="primary"
                    size="lg"
                    fullWidth
                    className="py-4 text-base font-bold"
                  >
                    RESGATAR VOUCHER HAPPY HOUR
                  </Button>
                  <span className="font-oswald text-[11px] uppercase tracking-widest text-center text-[#C084FC]">
                    R$ 15 + 1 DRINK • ARMÁRIO RESERVADO (17H–19H)
                  </span>
                </div>
              </div>
            </div>

            {/* BOXES DE PROMOÇÕES & PROGRAMAS (TODOS ATIVOS) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 w-full">
              {promos.map((p, idx) => {
                const isComingSoon = false;
                const isMain = !isComingSoon && Boolean(p.destaque);
                const accentColor = isComingSoon ? '#9ca3af' : (p.color || '#F50080');

                return (
                  <div
                    key={p.id || idx}
                    className={`relative overflow-hidden p-6 md:p-8 flex flex-col justify-between transition-all duration-300 rounded-2xl ${
                      isComingSoon
                        ? 'bg-[#0b0b0e] border border-white/15 grayscale opacity-75'
                        : isMain
                        ? 'group hover:-translate-y-1 border-2 border-[#F50080] bg-gradient-to-br from-[#230710] via-[#13060d] to-[#0b0612] shadow-[0_0_38px_rgba(245, 0, 128,0.32)] ring-1 ring-[#A855F7]/60'
                        : 'group hover:-translate-y-1 neon-box'
                    }`}
                  >
                    {isComingSoon && (
                      <div className="relative z-20 mb-4 flex items-center justify-between">
                        <span className="inline-flex items-center px-3 py-1 rounded-full bg-white text-black font-oswald text-[10px] font-bold uppercase tracking-widest">
                          Em breve
                        </span>
                        <span className="font-oswald text-[10px] uppercase tracking-widest text-gray-400">
                          Temporariamente inativa
                        </span>
                      </div>
                    )}

                    <div className="relative z-10">
                      <div className="flex justify-between items-center mb-5 gap-2">
                        <div className="flex items-center shrink-0">
                          {renderBlockIcon(p.icon || 'tag', accentColor, 32)}
                        </div>
                        {p.tag && (
                          <span
                            className="font-oswald text-[10px] md:text-xs px-3 py-1 tracking-wider uppercase rounded-[8px] ml-auto font-bold text-right"
                            style={{
                              backgroundColor: `${accentColor}1c`,
                              color: accentColor,
                              border: `1px solid ${accentColor}55`,
                            }}
                          >
                            {p.tag}
                          </span>
                        )}
                      </div>

                      <h2 className="font-alfa text-xl md:text-2xl mb-3 uppercase tracking-wide text-white">
                        {p.nome}
                      </h2>

                      {p.id === 'promo_primeira_hora' && (
                        <div className="mb-4 p-3 rounded-xl bg-black/55 border border-white/15 flex items-center justify-between gap-3">
                          <div className="font-oswald text-xs uppercase tracking-wider text-gray-300 leading-tight">
                            <span className="block text-white font-bold">SEGUNDA A QUINTA</span>
                            <span className="text-gray-400">CHEGANDO DAS 15H ÀS 17H</span>
                          </div>
                          <span className="font-alfa text-2xl text-white shrink-0">R$ 35</span>
                        </div>
                      )}

                      <div className="font-barlow font-normal text-[#d4ddf4] text-sm md:text-base leading-relaxed mb-4">
                        {p.descricao}
                      </div>

                      {p.destaqueHtml && (
                        <div
                          className="mb-6"
                          dangerouslySetInnerHTML={{ __html: p.destaqueHtml }}
                        />
                      )}
                    </div>

                    {p.buttonText && p.buttonLink && (
                      <div className="relative z-10 mt-auto pt-4 border-t border-white/10">
                        {isComingSoon ? (
                          <div className="w-full text-center tracking-wider uppercase text-xs font-oswald font-bold py-3 rounded-[10px] border border-white/15 bg-white/5 text-gray-400 cursor-not-allowed select-none">
                            EM BREVE
                          </div>
                        ) : (
                          <Button
                            href={p.buttonLink}
                            variant="outline"
                            className="w-full tracking-wider uppercase text-xs font-oswald font-bold py-3"
                          >
                            {p.buttonText}
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <PromoBannerRenderer page="promocoes" position="bottom" />
      </div>
    </div>
  );
}
