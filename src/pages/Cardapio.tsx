import React, { useState, useEffect } from 'react';
import { Martini } from '@phosphor-icons/react';
import { db } from '../lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { DEFAULT_MENU_DATA } from '../data/defaultMenu';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';
import {
  getPDVCategoryIcon,
  getPDVCategoryOrderIndex,
  isCardapioDrinkCategory,
  normalizePDVCategory,
} from '../utils/pdvCategories';
import { isStoreCategory } from '../data/officialStoreCatalog';

export function Cardapio() {
  const [menuCategories, setMenuCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const snap = await getDocs(collection(db, 'pdv_produtos'));
        const allProds = snap.docs.map(d => ({ id: d.id, ...d.data() } as any));

        // Mantém somente bebidas e drinks na mesma ordem do Balcão PDV (remove Sex Shop/Loja, Massagens, Snacks, Aperitivos)
        const menuProds = allProds.filter(p => {
          if (
            !p ||
            p.deletedPlaceholder ||
            !p.nome ||
            p.hideFromSite ||
            p.ativo === false ||
            p.oculto === true ||
            p.status === 'inativo' ||
            p.showOnSite === false
          ) {
            return false;
          }

          const cat = normalizePDVCategory(p.categoria || p.category || '');
          if (!cat) return false;
          if (isStoreCategory(cat)) return false;
          if (String(p.grupo || '').toLowerCase().includes('/loja') && !isCardapioDrinkCategory(cat)) return false;

          return isCardapioDrinkCategory(cat);
        });

        const grouped: Record<string, any[]> = {};

        menuProds.forEach(p => {
          const cName = normalizePDVCategory(p.categoria || p.category || '');
          if (!cName) return;
          if (!grouped[cName]) grouped[cName] = [];
          const priceVal = Number(p.venda || p.preco || 0);
          grouped[cName].push({
            name: p.nome,
            price: `R$ ${priceVal.toFixed(2).replace('.', ',')}`,
            desc: String(p.descricao || '').trim(),
            image: p.imagem || p.image || '',
          });
        });

        const formattedCategories = Object.keys(grouped).map(k => ({
          id: k.toLowerCase().replace(/\s+/g, '-'),
          title: k,
          items: grouped[k].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
        }));

        if (formattedCategories.length > 0) {
          formattedCategories.sort((a, b) => {
            const idxA = getPDVCategoryOrderIndex(a.title);
            const idxB = getPDVCategoryOrderIndex(b.title);
            if (idxA !== idxB) return idxA - idxB;
            return a.title.localeCompare(b.title, 'pt-BR');
          });
          setMenuCategories(formattedCategories);
        } else {
          const fallbackDrinks = DEFAULT_MENU_DATA
            .filter(cat => isCardapioDrinkCategory(cat.title))
            .sort((a, b) => getPDVCategoryOrderIndex(a.title) - getPDVCategoryOrderIndex(b.title));
          setMenuCategories(fallbackDrinks);
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
        const fallbackDrinks = DEFAULT_MENU_DATA
          .filter(cat => isCardapioDrinkCategory(cat.title))
          .sort((a, b) => getPDVCategoryOrderIndex(a.title) - getPDVCategoryOrderIndex(b.title));
        setMenuCategories(fallbackDrinks);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const renderPrice = (p: string | number) => {
    if (!p) return '';
    const str = String(p).trim();
    return str.startsWith('R$') ? str : `R$ ${str}`;
  };

  return (
    <div className="w-full flex-grow flex flex-col items-center">
      <SEO
        title="Cardápio | Hunter Club"
        description="Conheça o cardápio de cervejas, bebidas, doses, drinks clássicos, sofisticados, autorais, licores, gins e whiskys do Hunter Club em São Paulo."
      />

      <header className="mb-6 md:mb-10 mt-16 md:mt-20 flex flex-col items-center text-center px-4 w-full pt-6">
        <h1 className="font-alfa bg-gradient-to-r from-[#F50080] via-[#A855F7] to-[#C084FC] bg-clip-text text-transparent uppercase text-3xl md:text-5xl lg:text-[56px] tracking-wide text-glow leading-tight mb-3">
          Cardápio
        </h1>
        <p className="font-oswald text-gray-400 text-xs md:text-sm uppercase tracking-[0.2em]">
          CERVEJAS, BEBIDAS, DOSES, DRINKS, LICORES, GINS E WHISKYS • HUNTER CLUB
        </p>
      </header>

      <div className="w-full max-w-7xl mx-auto px-4 lg:px-8 pb-16 flex flex-col items-center">
        <PromoBannerRenderer page="cardapio" position="top" />

        {loading ? (
          <div className="w-full text-center py-24 text-[#F50080] font-oswald uppercase tracking-widest text-lg animate-pulse flex items-center justify-center gap-3">
            <div className="w-5 h-5 border-2 border-[#F50080] border-t-transparent rounded-full animate-spin"></div>
            Carregando cardápio...
          </div>
        ) : (
          <div className="columns-1 md:columns-2 gap-8 md:gap-12 w-full max-w-7xl mt-4 md:mt-8">
            {menuCategories.map((cat, idx) => {
              const IconComponent = getPDVCategoryIcon(cat.title) || Martini;
              return (
                <div key={idx} className="w-full break-inside-avoid mb-8 md:mb-10">
                  <div className="flex justify-start items-center gap-3 mb-4 border-b border-white/10 pb-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F50080]/20 via-[#A855F7]/20 to-[#4934A6]/30 border border-[#A855F7]/45 flex items-center justify-center shrink-0">
                      <IconComponent size={24} weight="duotone" className="text-[#F50080]" />
                    </div>
                    <h2 className="font-oswald md:font-alfa font-bold text-xl md:text-2xl text-white uppercase tracking-wider">{cat.title}</h2>
                  </div>
                  <div className="flex flex-col gap-2 bg-[#141414] border border-white/10 rounded-2xl overflow-hidden p-2">
                    {cat.items && cat.items.map((item: any, itemIdx: number) => (
                      <div key={itemIdx} className="group flex items-start gap-3.5 p-3.5 md:p-4 rounded-xl hover:bg-white/5 transition-all duration-200">
                        {item.image && (
                          <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden border border-[#A855F7]/40 bg-black shrink-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0 flex flex-col">
                          <div className="w-full flex justify-between items-baseline gap-3">
                            <h3 className="font-oswald text-base md:text-lg text-white uppercase tracking-wide group-hover:text-[#F50080] transition-colors font-bold">
                              {item.name}
                            </h3>
                            <div className="flex-grow border-b border-dashed border-white/15 relative -top-1 opacity-40"></div>
                            <span className="font-oswald text-base md:text-lg text-[#F50080] font-bold whitespace-nowrap">
                              {renderPrice(item.price)}
                            </span>
                          </div>
                          {item.desc && (
                            <p className="font-barlow text-gray-300 text-sm md:text-base mt-1.5 leading-relaxed">
                              {item.desc}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <PromoBannerRenderer page="cardapio" position="bottom" />
      </div>
    </div>
  );
}

export const Menu = Cardapio;
