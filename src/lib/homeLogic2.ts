import { initHomeLogic } from './homeLogic';
import { OFFICIAL_DAY_ESTIMATED_AUDIENCE } from '../data/officialSchedule';
import { DEFAULT_CLIPPING_ITEMS } from '../data/defaultClipping';
import { BRAND_LOGOS, IMAGES } from '../data/assets';

export function runHomeLogic() {
  const w = window as any;
  initHomeLogic();

  const NOTICIAS_DB = DEFAULT_CLIPPING_ITEMS.slice(0, 3).map((item) => ({
      title: item.title,
      url: item.url,
      img: item.img,
      excerpt: item.desc,
      portalLogo: BRAND_LOGOS.squareColor,
      date: item.date,
      portalName: item.portal,
      portalColor: "#F50080"
  }));

  w.renderNoticias = function() {
      const container = document.getElementById('noticiasScroll');
      if(!container) return;

      const defaultImg = IMAGES.banner;

      container.innerHTML = NOTICIAS_DB.map(noticia => {
          const img = noticia.img || defaultImg;
          const pName = noticia.portalName || "Guia Gay São Paulo";
          const pColor = noticia.portalColor || "#A855F7";
          const target = noticia.url.startsWith('/') ? '' : 'target="_blank"';
          
          return `
              <a href="${noticia.url}" ${target} class="relative min-w-[85vw] md:min-w-[340px] h-[360px] snap-center flex flex-col bg-[#141414] border border-[#A855F7]/35 hover:border-[#F50080] transition-colors duration-300 rounded-2xl overflow-hidden group">
                  <div class="absolute inset-0 w-full h-full bg-black">
                      <img src="${img}" class="w-full h-full object-cover grayscale opacity-50 group-hover:grayscale-0 group-hover:opacity-80 group-hover:scale-105 transition-all duration-700" alt="Capa da Matéria">
                      <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-90"></div>
                  </div>
                  <div class="relative z-10 p-6 flex flex-col h-full justify-end">
                      <div class="mt-auto text-left">
                          <div class="flex items-center gap-3 mb-4">
                              <div class="w-10 h-10 md:w-11 md:h-11 rounded-full bg-gradient-to-tr from-[#4934A6] to-[#F50080] p-[2px] flex-shrink-0 shadow-lg" style="background-image: linear-gradient(to top right, #4934A6, ${pColor}, #F50080)">
                                  <img src="${noticia.portalLogo}" class="w-full h-full rounded-full border-2 border-black object-cover bg-black" alt="Logo Portal">
                              </div>
                              <div class="flex flex-col">
                                  <span class="text-white font-oswald text-[11px] md:text-[13px] font-bold uppercase tracking-widest leading-none mb-1">${pName}</span>
                                  <span class="text-gray-400 font-barlow text-[10px] md:text-[11px] uppercase tracking-wider leading-none">${noticia.date}</span>
                              </div>
                          </div>
                          <h3 class="font-oswald font-medium text-[1.3rem] md:text-[1.5rem] text-white uppercase tracking-wide mb-3 leading-tight line-clamp-3 group-hover:text-[#F50080] transition-colors duration-300">${noticia.title}</h3>
                          <p class="font-barlow text-gray-300 text-[13px] md:text-[15px] mb-2 line-clamp-3 leading-relaxed">${noticia.excerpt}</p>
                      </div>
                  </div>
              </a>
          `;
      }).join('');
  };

  w.criarCarrosselInfinito = function(containerId: string, hideOnDesktop = false) {
      const container = document.getElementById(containerId);
      if (!container) return;
      const items = Array.from(container.children);
      if (items.length === 0) return;
      for (let i = 0; i < 4; i++) {
          items.forEach(item => {
              let clone = item.cloneNode(true) as HTMLElement;
              clone.removeAttribute('id');
              if (hideOnDesktop) clone.classList.add('lg:hidden');
              container.appendChild(clone);
          });
      }
  };

  w.appLogicStart = function() {
    if(w.updateRadarUI) w.updateRadarUI();
    if(w.loadBannerData) w.loadBannerData();
    if(w.renderCarousel) w.renderCarousel();
    if(w.renderNoticias) w.renderNoticias();
    if(w.renderGradePromos) w.renderGradePromos();

    const diaAtual = new Date().getDay();
    document.querySelectorAll('#gradeScroll .dia-card').forEach(card => {
        if (parseInt(card.getAttribute('data-dia') || '-1') === diaAtual) {
            card.classList.add('card-hoje');
        }
    });

    if (new Date() >= new Date('2026-04-01T00:00:00-03:00')) {
        document.querySelectorAll('.bloco-promo').forEach(b => b.classList.remove('hidden'));
    }

    // gradeScroll utiliza grid/flex responsivo largo sem clonagem infinita

    w.carouselCurrentAt = {};
            
    function getDetailedCountdownText(targetDate: Date, now: Date) {
        const isToday = targetDate.getFullYear() === now.getFullYear() &&
                        targetDate.getMonth() === now.getMonth() &&
                        targetDate.getDate() === now.getDate();
        const targetMidnight = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime();
        const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const diffDays = Math.round((targetMidnight - todayMidnight) / 86400000);
        const diff = targetDate.getTime() - now.getTime();

        if (diff < -18000000) return 'ENCERRADO';
        if (diff < 0) return 'EVENTO EM ANDAMENTO';

        if (isToday) {
            const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
            const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
            const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');

            return `ABRIMOS EM: ${h}:${m}:${s}`;
        } else {
            if (diffDays <= 1) return 'FALTA 1 DIA';
            return `FALTAM ${diffDays} DIAS`;
        }
    }

    const runTimerLogic = () => {
        if (w.HOME_CONFIG?.maintenanceNotice?.enabled) {
            const radarSec = document.getElementById('radar-section');
            if (radarSec) radarSec.style.display = 'none';
            const main = document.getElementById('main-content-radar');
            if (main) main.innerHTML = '';
        }

        if(!w.carouselEventsData) return;
        const now = new Date();
        
        w.updateRadarUI && w.updateRadarUI();
        
        w.carouselEventsData.forEach((event: any) => {
            const targetDate = new Date(event.dateISO);
            const timeStr = getDetailedCountdownText(targetDate, now);
            document.querySelectorAll(`[id="countdown-car-${event.id}"]`).forEach(el => (el as any).innerText = timeStr);
            
            const targetTime = targetDate.getTime();
            const dayOfWeek = targetDate.getDay();
            
            const rawAudience = event.estimatedAudience || event.rawEvent?.estimatedAudience;
            const maxAt = (rawAudience && !isNaN(Number(rawAudience)) && Number(rawAudience) > 0)
                ? Number(rawAudience)
                : (w.HOME_CONFIG?.socialProofConfig?.[dayOfWeek] ?? OFFICIAL_DAY_ESTIMATED_AUDIENCE[dayOfWeek] ?? 80);

            // REGRA OFICIAL DE PROVA SOCIAL: ativa apenas 3 dias antes do evento
            const startProof = targetTime - (3 * 86400000);
            const endProof = targetTime + 18000000;

            const isProofActive = now.getTime() >= startProof && now.getTime() <= endProof;
            document.querySelectorAll(`[id="proof-tag-car-${event.id}"]`).forEach(proofTag => {
                (proofTag as any).style.display = isProofActive ? 'flex' : 'none';
            });

            if (isProofActive) {
                const basePct = 0.60;
                let at = maxAt;
                if (now.getTime() < targetTime) {
                    const progress = Math.min(1, Math.max(0, (now.getTime() - startProof) / (targetTime - startProof)));
                    at = Math.floor(maxAt * (basePct + ((1 - basePct) * Math.pow(progress, 1.2))));
                    at = Math.min(maxAt, Math.max(Math.floor(maxAt * basePct), at));
                }
                const prevAt = w.carouselCurrentAt[event.id] || -1;
                if (at > 0 && prevAt !== at) {
                    document.querySelectorAll(`[id="p-num-car-${event.id}"]`).forEach(n => {
                        (n as any).innerText = at;
                    });
                    w.carouselCurrentAt[event.id] = at;
                }
            }
        });

        if (w.bannerEventDateISO && w.bannerEventData) {
            const targetDateBanner = new Date(w.bannerEventDateISO);
            
            const timeStrB = getDetailedCountdownText(targetDateBanner, now);

            const updateEl = (id: string) => {
                const el = document.getElementById(id);
                if (el) el.innerText = timeStrB;
            };
            updateEl('countdownBanner');
            updateEl('countdownBannerMobile');

            const dayOfWeekB = targetDateBanner.getDay();
            const targetTimeBanner = targetDateBanner.getTime();
            const rawAudienceB = w.bannerEventData?.estimatedAudience || w.bannerEventData?.rawEvent?.estimatedAudience;
            const maxAtB = (rawAudienceB && !isNaN(Number(rawAudienceB)) && Number(rawAudienceB) > 0)
                ? Number(rawAudienceB)
                : (w.HOME_CONFIG?.socialProofConfig?.[dayOfWeekB] ?? OFFICIAL_DAY_ESTIMATED_AUDIENCE[dayOfWeekB] ?? 80);

            // REGRA OFICIAL DE PROVA SOCIAL: ativa apenas 3 dias antes do evento
            const startProofB = targetTimeBanner - (3 * 86400000);
            const endProofB = targetTimeBanner + 18000000;

            const isProofActiveB = now.getTime() >= startProofB && now.getTime() <= endProofB;
            const pTag = document.getElementById('proofTagBannerWrapper');
            if (pTag) pTag.style.display = isProofActiveB ? 'flex' : 'none';

            if (isProofActiveB) {
                const basePctB = 0.60;
                let atB = maxAtB;
                if (now.getTime() < targetTimeBanner) {
                    const progressB = Math.min(1, Math.max(0, (now.getTime() - startProofB) / (targetTimeBanner - startProofB)));
                    atB = Math.floor(maxAtB * (basePctB + ((1 - basePctB) * Math.pow(progressB, 1.2))));
                    atB = Math.min(maxAtB, Math.max(Math.floor(maxAtB * basePctB), atB));
                }

                const pText = document.getElementById('proofTextBanner');
                if (pText) {
                    pText.innerHTML = `<span id="p-num-banner" style="display:inline-block; transition: transform 0.5s ease, opacity 0.5s ease;">${atB}</span> INTERESSADOS`;
                }
                w.currentBannerAt = atB;
            }
        }
    };
    
    runTimerLogic();
    setInterval(runTimerLogic, 1000);
  }
}
