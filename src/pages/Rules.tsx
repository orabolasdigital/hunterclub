import React, { useState, useEffect } from 'react';
import * as PhosphorIcons from '@phosphor-icons/react';
import { Button } from '../components/ui/Button';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEFAULT_RULES_DATA } from '../data/defaultRules';
import { PromoBannerRenderer } from '../components/PromoBannerRenderer';
import { SEO } from '../components/seo/SEO';

function stripTextDashes(value: string): string {
  return String(value || '')
    .replace(/\s*[—–]\s*/g, ', ')
    .replace(/\s+-\s+/g, ', ');
}

function isLegacyUpgradeRules(rawBlocks: any[]): boolean {
  if (!Array.isArray(rawBlocks) || rawBlocks.length === 0) return true;
  const joined = rawBlocks.map((b) => `${b?.title || ''} ${b?.content || ''}`).join(' ').toLowerCase();
  return (
    joined.includes('upgrade club') ||
    joined.includes('upgrade boys') ||
    joined.includes('hunter club') ||
    joined.includes('brasília') ||
    joined.includes('400m²')
  );
}

function normalizeRuleBlocks(rawBlocks: any[]): any[] {
  const sourceBlocks = isLegacyUpgradeRules(rawBlocks) ? DEFAULT_RULES_DATA : rawBlocks;

  return (sourceBlocks || []).map((block) => {
    const titleLower = String(block?.title || '').toLowerCase();
    const isScheduleBlock =
      titleLower.includes('horários de entrada') ||
      titleLower.includes('horarios de entrada') ||
      titleLower.includes('horários de funcionamento') ||
      titleLower.includes('horarios de funcionamento');

    let updated = {
      ...block,
      title: stripTextDashes(block?.title || ''),
      content: stripTextDashes(block?.content || ''),
    };

    if (isScheduleBlock) {
      updated = {
        ...updated,
        buttonText: block?.buttonText || 'Ver Agenda e Horários',
        buttonLink: block?.buttonLink || '/agenda',
      };
    }

    return updated;
  });
}

function formatRuleContent(rawContent: string): string {
  if (!rawContent) return '';
  const cleanedRaw = stripTextDashes(rawContent);

  if (
    cleanedRaw.includes('<div') ||
    cleanedRaw.includes('<h3') ||
    (cleanedRaw.includes('<p') && cleanedRaw.includes('class='))
  ) {
    return cleanedRaw;
  }

  const lines = cleanedRaw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const sections: { title?: string; paragraphs: string[] }[] = [];
  let currentSection: { title?: string; paragraphs: string[] } = { paragraphs: [] };

  for (const line of lines) {
    if (line.startsWith('*') || line.startsWith('•') || line.startsWith('-')) {
      if (currentSection.title || currentSection.paragraphs.length > 0) {
        sections.push(currentSection);
      }
      const rawTitle = line.replace(/^[\*\•\-]\s*/, '').replace(/:$/, '').trim();
      currentSection = { title: rawTitle, paragraphs: [] };
    } else {
      currentSection.paragraphs.push(line);
    }
  }
  if (currentSection.title || currentSection.paragraphs.length > 0) {
    sections.push(currentSection);
  }

  return sections
    .map((sec) => {
      let html = '<div class="space-y-3.5 pt-1">';
      if (sec.title) {
        html += `<h3 class="font-alfa font-normal text-[#F50080] text-lg md:text-xl uppercase tracking-wide flex items-center gap-2.5 mb-3">
        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background: linear-gradient(135deg, #C084FC 0%, #F50080 45%, #A855F7 100%); box-shadow: 0 0 8px rgba(245, 0, 128,0.55);"></span>
        ${sec.title}
      </h3>`;
      }
      for (const p of sec.paragraphs) {
        const sentences = p.split(/(?<=[.!?])\s+(?=[A-Z0-9ÁÉÍÓÚÀÂÊÔÃÕ"“'])/).filter(Boolean);
        for (const s of sentences) {
          html += `<p class="text-gray-200 font-barlow text-lg md:text-xl leading-relaxed mb-3">${s.trim()}</p>`;
        }
      }
      html += '</div>';
      return html;
    })
    .join('<div class="my-6 border-b border-white/10"></div>');
}

export function Rules() {
  const [blocks, setBlocks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<any>({});

  useEffect(() => {
    const fetchRules = async () => {
      try {
        const docRef = doc(db, 'system_settings', 'rules');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.blocks && data.blocks.length > 0) {
            setBlocks(normalizeRuleBlocks(data.blocks));
          } else {
            setBlocks(normalizeRuleBlocks(DEFAULT_RULES_DATA));
          }
          setConfig(data);
        } else {
          setBlocks(normalizeRuleBlocks(DEFAULT_RULES_DATA));
        }
      } catch (error) {
        console.error('Error fetching rules:', error);
        setBlocks(normalizeRuleBlocks(DEFAULT_RULES_DATA));
      } finally {
        setLoading(false);
      }
    };
    fetchRules();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center text-[#F50080] font-alfa uppercase tracking-widest text-xl animate-pulse">
        Carregando Regras...
      </div>
    );
  }

  return (
    <div className="w-full flex-grow flex flex-col items-center">
      <SEO
        title={config.seoTitle || 'Regras de Convivência e Segurança | Hunter Club São Paulo'}
        description={
          config.seoDescription ||
          'Conheça as regras oficiais do Hunter Club em Santa Cecília, São Paulo: entrada 18+, privacidade, vestimentas, consentimento, chapelaria, ambientes Hangar e Subsolo, ingressos e horários.'
        }
        keywords={config.seoKeywords || 'regras hunter club, normas hunter club são paulo, privacidade cruising sp, consentimento'}
        image={config.seoImage}
        ogTitle={config.ogTitle}
        noindex={config?.seoNoindex || false}
        ogDescription={config.ogDescription}
      />

      {/* Gradiente neon Hunter Club (Laranja Fogo -> Vermelho Fogo -> Rosa Queimado -> Vinho) */}
      <svg width="0" height="0" className="absolute pointer-events-none opacity-0" aria-hidden="true">
        <defs>
          <linearGradient id="rg-rules-icon-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C084FC" />
            <stop offset="35%" stopColor="#F50080" />
            <stop offset="72%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#4934A6" />
          </linearGradient>
        </defs>
      </svg>

      <section className="rules-primary-font w-full max-w-7xl mx-auto px-4 lg:px-8 pt-20 md:pt-24 pb-12 flex flex-col gap-8">
        <PromoBannerRenderer page="regras" position="top" />

        <div className="text-center max-w-4xl mx-auto mb-2">
          <span className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-[#141414] border border-[#A855F7]/50 font-oswald text-xs uppercase tracking-[0.25em] text-[#C084FC] mb-4">
            <i className="ph-fill ph-shield-check text-[#F50080]"></i>
            HUNTER CLUB • SÃO PAULO
          </span>
          <h1 className="font-alfa text-3xl sm:text-4xl md:text-5xl bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent uppercase tracking-wide mb-4">
            REGRAS DE CONVIVÊNCIA E SEGURANÇA
          </h1>
          <p className="font-oswald text-white text-base md:text-xl uppercase tracking-[0.12em] mb-3">
            A liberdade faz parte da nossa identidade. O respeito faz parte das nossas regras.
          </p>
          <p className="font-barlow text-gray-300 text-base md:text-lg max-w-3xl mx-auto leading-relaxed">
            Para proporcionar uma experiência agradável a todos os frequentadores, o Hunter Club estabelece normas de convivência, privacidade e segurança que devem ser respeitadas em seus ambientes e eventos.
          </p>
        </div>

        {blocks.length === 0 ? (
          <div className="text-center font-barlow text-gray-500 py-20">
            Nenhuma regra configurada no momento.
          </div>
        ) : (
          blocks.map((block) => {
            const IconComponent = (PhosphorIcons as any)[block.icon] || PhosphorIcons.Info;
            return (
              <article
                key={block.id}
                className="neon-box bg-[#141414] border border-white/10 hover:border-[#A855F7]/60 shadow-2xl hover:shadow-[0_0_30px_rgba(245, 0, 128,0.18)] transition-all duration-300 p-6 md:p-10 flex flex-col gap-6 rounded-2xl text-left"
              >
                <div className="flex flex-row items-center gap-3.5 border-b border-white/10 pb-5 w-full justify-start">
                  <div className="flex items-center justify-center shrink-0">
                    <IconComponent
                      className="w-7 h-7 md:w-9 md:h-9"
                      weight="duotone"
                      style={{ fill: 'url(#rg-rules-icon-grad)' }}
                    />
                  </div>
                  <h2 className="font-alfa font-normal text-xl md:text-2xl text-white uppercase leading-snug tracking-wide">
                    {block.title}
                  </h2>
                </div>

                <div
                  className="text-gray-200 font-barlow text-lg md:text-xl leading-relaxed flex flex-col w-full text-left"
                  dangerouslySetInnerHTML={{ __html: formatRuleContent(block.content) }}
                />

                {block.buttonText && block.buttonLink && (
                  <div className="mt-4 pt-4 border-t border-white/5 flex justify-start">
                    <Button
                      href={block.buttonLink}
                      variant="primary"
                      className="w-full sm:w-auto !py-4 !px-8 !text-base md:!text-lg font-bold font-oswald uppercase tracking-wider rounded-full transition-all duration-300 shadow-lg whitespace-nowrap"
                    >
                      {block.buttonText}
                    </Button>
                  </div>
                )}
              </article>
            );
          })
        )}

        <PromoBannerRenderer page="regras" position="bottom" />
      </section>
    </div>
  );
}
