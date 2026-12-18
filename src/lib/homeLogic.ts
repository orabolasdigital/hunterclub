import {
  resolveLinkedInterativos,
  getInterativoSocialDisplay,
  getInterativoPhotoUrl,
  escapeHtml,
} from '../utils/interativos';
import {
  OFFICIAL_EVENTS,
  OFFICIAL_RADAR_SCHEDULE,
  OFFICIAL_RADAR_CLOSED_DAYS,
  OFFICIAL_OPERATION_DAYS,
  OFFICIAL_DAY_ESTIMATED_AUDIENCE,
  OFFICIAL_DAY_EVENT_COLORS,
  OFFICIAL_EVENT_GRADIENT,
  getInterativosWindowForDay,
  getOfficialEventColor,
  isOfficialClosedHolidayDate,
  shortenRadarVibe,
} from '../data/officialSchedule';
import { BRAND_LOGOS } from '../data/assets';
import { isPartnerEventRecord, resolveEventLotStatus } from '../utils/eventLots';

export function initHomeLogic() {
  // CÉREBRO DE EVENTOS
  const w = window as any;

  w.SPECIAL_TAGS = {};
  w.EDITION_TAGS = {};

  w.EVENTS_DB = OFFICIAL_EVENTS.reduce((acc: Record<string, any>, ev) => {
    acc[ev.title] = {
      id: ev.id,
      emoji: ev.emoji,
      freq: ev.infoFrequencia,
      entry: ev.entryLimit,
      color: ev.color,
      price: `R$${ev.priceAdvance} | R$${ev.priceDoor}`,
      priceAdvance: ev.priceAdvance,
      priceDoor: ev.priceDoor,
      time: ev.time,
      startTime: ev.startTime,
      endTime: ev.endTime,
      img: ev.imageUrl,
      imageUrl: ev.imageUrl,
      highlight: ev.highlight,
      audience: ev.audience,
      desc: ev.description,
      promo: ev.promo,
      desafio: ev.desafio,
      interativosCount: ev.interativosCount,
      interativosSchedule: ev.interativosSchedule,
      estimatedAudience: ev.estimatedAudience,
      rawEvent: ev,
    };
    return acc;
  }, {});

  if (!w.getEventForDate) {
    w.getEventForDate = function(day: number, month: number, year: number) {
      const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      if (isOfficialClosedHolidayDate(dStr)) return null;
      const date = new Date(year, month, day, 12, 0, 0);
      const wd = date.getDay();

      const keyByDay: Record<number, string> = {
        4: 'HOTBAR CLIMAX',
        5: 'HOTBAR NAKED',
        6: 'HOTBAR FETICHE',
        0: 'HOTBAR MATCH',
      };

      const key = keyByDay[wd] || null;

      if (key && w.EVENTS_DB[key]) {
        const base = w.EVENTS_DB[key];
        return {
          title: key,
          y: year,
          m: month,
          d: day,
          ...base,
        };
      }
      return null;
    };
  }

  w.generateWixEventUrl = function(ev: any, dateObj: Date) {
      if (!ev || !ev.title) return '/agenda';
      const pad = (n: number) => n.toString().padStart(2, '0');
      const weekDays = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
      const dow = weekDays[dateObj.getDay()];
      const day = dateObj.getDate();
      const month = dateObj.getMonth();
      const year = dateObj.getFullYear();
      const yearStr = year.toString();
      const monthStr = pad(month+1);
      const dayStr = pad(day);
      const cleanTitle = ev.title.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, '');
      const slug = `${cleanTitle}${dow}${yearStr}${monthStr}${dayStr}`;
      return `/agenda/evento/${slug}`;
  };

  const radarStates = {
      MAINTENANCE: { icon: 'gear', title: 'FECHADO PARA MANUTENÇÃO', sub: '', color: '#666' },
      PREPARING: { icon: 'gear', title: 'ESTAMOS NOS PREPARANDO', sub: '', color: '#F50080' },
      OPENING: { icon: 'gear', title: 'DAQUI A POUCO ABRIMOS!', sub: '', color: '#A855F7' },
      OPERATING: { icon: 'graph', title: 'CLUBE EM OPERAÇÃO', sub: '', color: '#F50080' },
      CLOSING: { icon: 'sleep', title: 'ORGANIZANDO PARA AMANHÃ', sub: '', color: '#A855F7' },
      RESTING: { icon: 'battery', title: 'ABRIREMOS EM BREVE', sub: '', color: '#F50080' }
  };

  const radarSvgs = {
      gear: `<svg class="svg-icon rotate" viewBox="0 0 24 24" fill="currentColor"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58c.18-.14.23-.41.12-.61l-1.92-3.32c-.12-.22-.37-.29-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54c-.04-.24-.24-.41-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58c-.18.14-.23.41-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>`,
      worker: `<svg class="svg-icon pulse-icon" viewBox="0 0 24 24" fill="currentColor"><path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.5 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/></svg>`,
      battery: `<svg class="svg-icon float" viewBox="0 0 24 24" fill="currentColor"><path d="M16.67 4H7.33C6.04 4 5 5.04 5 6.33v11.34C5 18.96 6.04 20 7.33 20h9.34C17.96 20 19 18.96 19 17.67V6.33C19 5.04 17.96 4 16.67 4zM11 16v-4.5H9L13 8v4.5h2L11 16z"/></svg>`,
      sleep: `<svg class="svg-icon float" viewBox="0 0 24 24" fill="currentColor"><path d="M20.32 17.53A10.02 10.02 0 0 1 5.38 5.48a9.98 9.98 0 0 0 14.94 12.05Z"/></svg>`,
      graph: `<svg class="svg-icon pulse-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><path d="M7 17v-4"></path><path d="M12 17v-8"></path><path d="M17 17v-12"></path></svg>`
  };

  w.updateRadarUI = function() {
      // REGRA: Quando houver comunicado especial na seção Evento do Dia, o radar fica 100% oculto e nenhuma mensagem é exibida
      if (w.HOME_CONFIG?.maintenanceNotice?.enabled) {
          const radarSec = document.getElementById('radar-section');
          if (radarSec) radarSec.style.display = 'none';
          const main = document.getElementById('main-content-radar');
          if (main) main.innerHTML = '';
          return;
      }

      const parseTimeString = (tString: string) => {
          if (!tString) return 0;
          const parts = tString.split(':');
          return parseInt(parts[0], 10) + parseInt(parts[1] || '0', 10) / 60;
      };

      const formatHourLabel = (dec: number) => {
          const norm = ((dec % 24) + 24) % 24;
          const h = Math.floor(norm);
          const m = Math.round((norm - h) * 60);
          return m > 0
            ? `${String(h).padStart(2, '0')}H${String(m).padStart(2, '0')}`
            : `${String(h).padStart(2, '0')}H`;
      };

      const now = new Date();
      const rawDay = now.getDay();
      const rawDecimal = now.getHours() + (now.getMinutes() / 60);

      // Nightlife adjustment: Horas da madrugada antes das 06:00 pertencem ao expediente do dia anterior
      const day = (rawDecimal < 6) ? (rawDay === 0 ? 6 : rawDay - 1) : rawDay;
      const effectiveDecimal = (rawDecimal < 6) ? rawDecimal + 24 : rawDecimal;

      const timeEl = document.getElementById('time-display');
      if (timeEl) timeEl.innerText = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

      const dateEl = document.getElementById('date-display');
      if (dateEl) dateEl.innerText = now.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

      const main = document.getElementById('main-content-radar');
      const tag = document.getElementById('live-status-tag');
      const dot = document.getElementById('live-dot');

      if (!main) return;

      const officialHoursSummary =
        'QUI A DOM: 17H ÀS 22H (HOTBAR) • FESTAS PARCEIRAS: 22H ÀS 05H • SEG A QUA: FECHADO';

      const dayColorInfo = OFFICIAL_DAY_EVENT_COLORS[day];
      const dayOpInfo = OFFICIAL_OPERATION_DAYS.find((d) => d.dayInt === day);
      const dayAccentColor = dayColorInfo?.hex || '#F50080';

      const renderStaticState = (
        stateKey: string,
        tagText: string,
        titleText: string,
        subtitleText: string,
        iconKey: string,
        accentColor: string
      ) => {
        if (dot) dot.style.display = 'none';
        if (tag) {
          tag.classList.add('static-radar');
          tag.innerText = tagText;
          tag.style.setProperty('--status-color', accentColor);
        }

        const iconSvg = (radarSvgs as Record<string, string>)[iconKey] || radarSvgs.gear;
        if (w._lastRadarStaticKey !== stateKey || !main.querySelector('.state-content')) {
          w._lastRadarStaticKey = stateKey;
          w._lastRadarRenderSignature = null;
          main.innerHTML = `
            <div class="state-content flex flex-col items-center justify-center w-full max-w-lg mx-auto py-6">
              <div class="radar-floating-icon" style="transform: scale(1.25); margin-bottom: 22px; color: ${accentColor};">
                ${iconSvg}
              </div>
              <div class="font-oswald font-medium text-xl md:text-2xl text-center uppercase tracking-[0.16em]" style="color: #ffffff; line-height: 1.35;">
                ${escapeHtml(titleText)}
              </div>
              <div class="mt-4 font-oswald text-xs md:text-sm uppercase tracking-[0.18em] text-[#9eb0dc] text-center leading-relaxed">
                ${escapeHtml(subtitleText)}
              </div>
            </div>
          `;
        }

        w._lastRadarActiveIndex = -1;
        w.currentRadarVibeText = titleText;
      };

      const maintenanceTextCfg =
        w.HOME_CONFIG?.maintenanceText ||
        'CLUBE EM MANUTENÇÃO PROGRAMADA';

      // Hunter Club abre todos os dias (Seg–Dom), respeitando apenas override explícito se configurado
      const isClosed = w.HOME_CONFIG?.radarClosedDays
        ? !!w.HOME_CONFIG.radarClosedDays[day]
        : !!OFFICIAL_RADAR_CLOSED_DAYS[day];

      if (isClosed) {
        renderStaticState(
          `closed_${day}_${maintenanceTextCfg}`,
          'ESTAMOS FECHADOS',
          maintenanceTextCfg,
          officialHoursSummary,
          'gear',
          dayAccentColor
        );
        return;
      }

      // Verifica se existe evento extra / festa parceira após as 22h para a data de hoje
      const radarDateObj = new Date(now);
      if (effectiveDecimal >= 24) {
        radarDateObj.setDate(radarDateObj.getDate() - 1);
      }
      const todayYMD = `${radarDateObj.getFullYear()}-${String(radarDateObj.getMonth() + 1).padStart(2, '0')}-${String(radarDateObj.getDate()).padStart(2, '0')}`;
      const radarEventsPool: any[] = Array.isArray(w.RAW_EVENTS) && w.RAW_EVENTS.length > 0 ? w.RAW_EVENTS : OFFICIAL_EVENTS;
      const latePartnerEventToday = radarEventsPool.find((ev: any) => {
        if (!ev) return false;
        const startH = parseInt(String(ev.startTime || '').split(':')[0], 10);
        const isLate = isPartnerEventRecord(ev) || (!isNaN(startH) && (startH >= 22 || startH < 6));
        if (!isLate) return false;
        if (ev.frequencyType === 'especial' && ev.specificDate === todayYMD) return true;
        if (Array.isArray(ev.selectedDates) && ev.selectedDates.includes(todayYMD)) return true;
        if (ev.date === todayYMD) return true;
        return false;
      });
      const hasLateEventToday = Boolean(latePartnerEventToday);

      // Grade proporcional oficial do Hunter Club:
      // - Regular HOTBAR (Qui–Dom): 17h às 22h
      // - Com evento extra / Parceria Hunter após 22h: estende até 05h
      const baseHotbarSlots = [
        { val: 17, time: '17:00', pct: 28, vibe: 'Happy Hour • R$ 15 + 1 drink', isHappyHour: true, isHotbarPeak: false, isLateParty: false },
        { val: 18, time: '18:00', pct: 56, vibe: 'Happy Hour • Subsolo aquecendo', isHappyHour: true, isHotbarPeak: false, isLateParty: false },
        { val: 19, time: '19:00', pct: 78, vibe: 'Última hora Happy Hour • Bar cheio', isHappyHour: true, isHotbarPeak: false, isLateParty: false },
        { val: 20, time: '20:00', pct: 94, vibe: 'Pico HOTBAR • Pista & Cruising', isHappyHour: false, isHotbarPeak: true, isLateParty: false },
        { val: 21, time: '21:00', pct: 100, vibe: 'Clímax da noite • Subsolo lotado', isHappyHour: false, isHotbarPeak: true, isLateParty: false },
        { val: 22, time: '22:00', pct: hasLateEventToday ? 88 : 76, vibe: hasLateEventToday ? 'Virada p/ Parceria Hunter' : 'Reta final HOTBAR • 22h', isHappyHour: false, isHotbarPeak: true, isLateParty: false },
      ];

      const latePartySlots = hasLateEventToday
        ? [
            { val: 23, time: '23:00', pct: 74, vibe: `Parceria Hunter • ${latePartnerEventToday?.title || 'Hangar aberto'}`, isHappyHour: false, isHotbarPeak: false, isLateParty: true },
            { val: 0, time: '00:00', pct: 88, vibe: 'Pista quente • DJs no Hangar', isHappyHour: false, isHotbarPeak: false, isLateParty: true },
            { val: 1, time: '01:00', pct: 100, vibe: 'Pico da Parceria Hunter', isHappyHour: false, isHotbarPeak: false, isLateParty: true },
            { val: 2, time: '02:00', pct: 95, vibe: 'Energia máxima na pista', isHappyHour: false, isHotbarPeak: false, isLateParty: true },
            { val: 3, time: '03:00', pct: 82, vibe: 'Clima intenso • Hangar & Subsolo', isHappyHour: false, isHotbarPeak: false, isLateParty: true },
            { val: 4, time: '04:00', pct: 60, vibe: 'Reta final da madrugada', isHappyHour: false, isHotbarPeak: false, isLateParty: true },
            { val: 5, time: '05:00', pct: 34, vibe: 'Encerramento da Parceria Hunter', isHappyHour: false, isHotbarPeak: false, isLateParty: true },
          ]
        : [];

      const customRadarParams = [...baseHotbarSlots, ...latePartySlots].map((p) => {
        const sortVal = p.val < 6 ? p.val + 24 : p.val;
        return {
          ...p,
          sortVal,
          isRelaxPhase: p.isHappyHour,
          isHotPhase: p.isHotbarPeak,
          isInterativos: p.isLateParty,
        };
      }).sort((a, b) => a.sortVal - b.sortVal);

      const operStart = 17.0;
      const operEnd = hasLateEventToday ? 29.0 : 22.0;

      // Janela de preparação (padrão 2h antes da abertura; respeita duração configurada no admin)
      let prepLeadHours = 2.0;
      const beforeCfg = w.HOME_CONFIG?.radarBeforeOpen;
      if (beforeCfg?.startTime && beforeCfg?.endTime) {
        let bStart = parseTimeString(beforeCfg.startTime);
        let bEnd = parseTimeString(beforeCfg.endTime);
        if (bEnd <= bStart) bEnd += 24;
        const cfgLead = bEnd - bStart;
        if (cfgLead >= 0.5 && cfgLead <= 4.0) prepLeadHours = cfgLead;
      }
      const preStart = operStart - prepLeadHours;

      // Janela pós-fechamento (padrão 1h30 após fechar)
      let closeTailHours = 1.5;
      const afterCfg = w.HOME_CONFIG?.radarAfterClose;
      if (afterCfg?.startTime && afterCfg?.endTime) {
        let aStart = parseTimeString(afterCfg.startTime);
        let aEnd = parseTimeString(afterCfg.endTime);
        if (aEnd <= aStart) aEnd += 24;
        const cfgTail = aEnd - aStart;
        if (cfgTail >= 0.5 && cfgTail <= 3.0) closeTailHours = cfgTail;
      }
      const closingEnd = Math.min(30.0, operEnd + closeTailHours);

      const isOperatingNow = effectiveDecimal >= operStart && effectiveDecimal < operEnd;
      const isPreparingNow = effectiveDecimal >= preStart && effectiveDecimal < operStart;
      const isClosingNow = effectiveDecimal >= operEnd && effectiveDecimal < closingEnd;

      const dayHighlightShort = hasLateEventToday
        ? `PARCERIA HUNTER: ${latePartnerEventToday?.title || '22H ÀS 05H'}`
        : 'HAPPY HOUR 17H–19H (R$ 15 + 1 DRINK)';
      const dayTitlePrefix = dayOpInfo ? `${dayOpInfo.eventTitle} • ` : '';
      const todayScheduleSubtitle = dayHighlightShort
        ? `${dayTitlePrefix}ABRIMOS HOJE DAS ${formatHourLabel(operStart)} ÀS ${formatHourLabel(operEnd)} • ${dayHighlightShort}`
        : `${dayTitlePrefix}ABRIMOS HOJE DAS ${formatHourLabel(operStart)} ÀS ${formatHourLabel(operEnd)}`;

      // REGRA: O gráfico interativo só é revelado enquanto a casa estiver aberta (isOperatingNow === true)
      if (!isOperatingNow) {
        if (isPreparingNow) {
          const prepText = beforeCfg?.text || w.HOME_CONFIG?.radarText || 'ESTAMOS NOS PREPARANDO';
          const prepIcon = beforeCfg?.icon || 'gear';
          renderStaticState(
            `preparing_${day}_${prepText}_${prepIcon}`,
            prepText,
            prepText,
            todayScheduleSubtitle,
            prepIcon,
            dayAccentColor
          );
          return;
        }

        if (isClosingNow) {
          const closeText = afterCfg?.text || 'ORGANIZANDO PARA O PRÓXIMO EVENTO';
          const closeIcon = afterCfg?.icon || 'sleep';
          renderStaticState(
            `closing_${day}_${closeText}_${closeIcon}`,
            'ESTAMOS FECHADOS',
            closeText,
            officialHoursSummary,
            closeIcon,
            dayAccentColor
          );
          return;
        }

        const isAfterCloseToday = effectiveDecimal >= operEnd;
        const restingCfg = w.HOME_CONFIG?.radarResting;
        const restingText = restingCfg?.text || 'ESTAMOS FECHADOS';
        const restingIcon = isAfterCloseToday ? 'sleep' : (restingCfg?.icon || 'battery');
        const restingSub = isAfterCloseToday ? officialHoursSummary : todayScheduleSubtitle;

        renderStaticState(
          `resting_${day}_${isAfterCloseToday ? 'post' : 'pre'}_${restingText}_${restingIcon}`,
          'ESTAMOS FECHADOS',
          restingText,
          restingSub,
          restingIcon,
          dayAccentColor
        );
        return;
      }

      // Casa ABERTA: reseta estado estático e revela o gráfico interativo ao vivo
      w._lastRadarStaticKey = null;

      if (tag) tag.classList.remove('static-radar');
      if (dot) {
        dot.style.display = 'block';
        dot.style.backgroundColor = dayAccentColor;
      }

      const endT = operEnd;
      const renderSignature = `${day}_${customRadarParams.map((p: any) => `${p.time}:${p.pct}:${p.lotacao || 0}:${p.isInterativos ? 1 : 0}`).join('|')}`;
      const existingContainer = document.getElementById('radar-inner-container');

      if (!existingContainer || w._lastRadarRenderSignature !== renderSignature) {
        w._lastRadarRenderSignature = renderSignature;
        const lateTitleShort = latePartnerEventToday?.title ? String(latePartnerEventToday.title).toUpperCase() : 'PARCERIA HUNTER';
        const legendLabel = hasLateEventToday
          ? `HOTBAR 17H–22H • PARCERIA HUNTER (${lateTitleShort}) ATÉ 05H`
          : 'MOVIMENTO PREVISTO • HOTBAR 17H ÀS 22H';

        main.innerHTML = `
          <div class="radar-chart-area w-full" id="chart-bars-radar">
            <div class="radar-inner" id="radar-inner-container" style="position: relative; display: flex; align-items: stretch; gap: inherit; height: 100%; width: max-content; margin: 0 auto; min-width: 100%;">
              <div class="timeline-container" style="bottom: 0px;">
                <div class="timeline-fill" id="timeline-fill-radar" style="width: 0%;">
                  <span class="timeline-fire">🔥</span>
                </div>
              </div>
            </div>
          </div>
          <div class="radar-legend-bar">
            <span class="radar-legend-item">
              <span class="radar-legend-swatch-normal"></span>
              <span>${escapeHtml(legendLabel)}</span>
            </span>
          </div>
        `;

        // Interpola o degradê horizontal contínuo das barras:
        // Roxo (#4934A6) -> Lilás (#A855F7) -> Rosa avermelhado (#F50080) no maior pico -> volta para Roxo (#4934A6)
        const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
        const interpolateHunterColor = (intensity: number) => {
          const clamped = Math.max(0, Math.min(1, intensity));
          // 0.0 -> #4934A6 (73, 52, 166) | 0.5 -> #A855F7 (168, 85, 247) | 1.0 -> #F50080 (245, 0, 128)
          let r: number, g: number, b: number;
          if (clamped <= 0.5) {
            const k = clamped * 2;
            r = lerp(73, 168, k);
            g = lerp(52, 85, k);
            b = lerp(166, 247, k);
          } else {
            const k = (clamped - 0.5) * 2;
            r = lerp(168, 245, k);
            g = lerp(85, 0, k);
            b = lerp(247, 128, k);
          }
          return { r, g, b, rgb: `rgb(${r}, ${g}, ${b})` };
        };

        const area = document.getElementById('radar-inner-container');
        if (area) {
          const totalBars = Math.max(1, customRadarParams.length);
          const maxPct = Math.max(...customRadarParams.map((x: any) => parseFloat(x.pct) || 20), 1);

          customRadarParams.forEach((p: any, index: number) => {
            const web = document.createElement('div');
            web.className = 'radar-bar-wrapper';
            web.id = `radar-wrap-${index}`;

            const pctVal = parseFloat(p.pct) || 20;
            // Combina curva horizontal (0 nas pontas, 1 no centro) + intensidade do pico (pct / maxPct)
            const posNorm = totalBars > 1 ? index / (totalBars - 1) : 0.5;
            const arch = Math.sin(posNorm * Math.PI); // 0 -> 1 -> 0
            const peakRatio = Math.max(0, Math.min(1, pctVal / maxPct));
            const colorIntensity = Math.min(1, peakRatio * 0.65 + arch * 0.35);

            const topCol = interpolateHunterColor(colorIntensity);
            const bottomCol = interpolateHunterColor(Math.max(0, colorIntensity - 0.35));
            const barFill = `linear-gradient(to top, rgba(${bottomCol.r}, ${bottomCol.g}, ${bottomCol.b}, 0.72) 0%, ${topCol.rgb} 100%)`;
            const barBorder = `rgba(${topCol.r}, ${topCol.g}, ${topCol.b}, 0.85)`;
            const barGlow = `rgba(${topCol.r}, ${topCol.g}, ${topCol.b}, 0.55)`;

            const vibeText = escapeHtml(p.vibe || shortenRadarVibe(p.vibe, p.pct));
            web.innerHTML = `
              <div class="radar-bar-group" style="height:${pctVal}%">
                <div class="radar-tooltip">
                  <div class="tooltip-text">${vibeText}</div>
                </div>
                <div class="radar-bar" style="min-height: 10px; --bar-fill: ${barFill}; --bar-border: ${barBorder}; --bar-glow: ${barGlow};"></div>
              </div>
              <div class="radar-time-label">${escapeHtml(p.time)}</div>
            `;
            area.appendChild(web);
          });
        }
        w._lastRadarActiveIndex = -1;
      }

      let activeIndex = -1;
      if (isOperatingNow) {
        for (let i = 0; i < customRadarParams.length; i++) {
          const currentSort = customRadarParams[i].sortVal;
          const nextSort = (i + 1 < customRadarParams.length) ? customRadarParams[i + 1].sortVal : endT;
          if (effectiveDecimal >= currentSort && effectiveDecimal < nextSort) {
            activeIndex = i;
            break;
          }
        }
        if (activeIndex === -1 && effectiveDecimal >= customRadarParams[customRadarParams.length - 1].sortVal) {
          activeIndex = customRadarParams.length - 1;
        }
      }

      document.querySelectorAll('.radar-bar-wrapper').forEach((el, index) => {
        if (index === activeIndex) {
          el.classList.add('current-time');
          if (w._lastRadarActiveIndex !== activeIndex) {
            w._lastRadarActiveIndex = activeIndex;
            setTimeout(() => {
              const areaInner = document.getElementById('chart-bars-radar');
              if (areaInner && window.innerWidth <= 768) {
                const offsetLeft = (el as HTMLElement).offsetLeft;
                areaInner.scrollTo({
                  left: offsetLeft - (areaInner.clientWidth / 2) + (el.clientWidth / 2),
                  behavior: 'smooth',
                });
              }
            }, 300);
          }
        } else {
          el.classList.remove('current-time');
        }
      });

      const timelineFill = document.getElementById('timeline-fill-radar');
      if (timelineFill) {
        if (activeIndex !== -1) {
          timelineFill.style.display = 'block';
          const bars = document.querySelectorAll('.radar-bar-wrapper');
          if (bars.length > 0 && activeIndex < bars.length) {
            const currentBar = bars[activeIndex] as HTMLElement;
            const container = document.getElementById('radar-inner-container');
            if (container) {
              const containerWidth = container.clientWidth;
              const val1 = customRadarParams[activeIndex].sortVal;
              const val2 = (activeIndex + 1 < customRadarParams.length)
                ? customRadarParams[activeIndex + 1].sortVal
                : endT;
              const nextBar = (activeIndex + 1 < customRadarParams.length)
                ? (bars[activeIndex + 1] as HTMLElement)
                : null;

              const duration = Math.max(0.1, val2 - val1);
              const elapsed = effectiveDecimal - val1;
              const fraction = Math.max(0, Math.min(1, elapsed / duration));

              const center1 = currentBar.offsetLeft + currentBar.clientWidth / 2;
              const targetPx = nextBar
                ? center1 + fraction * ((nextBar.offsetLeft + nextBar.clientWidth / 2) - center1)
                : center1 + fraction * (currentBar.clientWidth / 2);

              const progress = containerWidth > 0 ? targetPx / containerWidth : 0;
              timelineFill.style.width = `${Math.max(0, Math.min(1, progress)) * 100}%`;
            }
          }
        } else {
          timelineFill.style.width = '0%';
          timelineFill.style.display = 'none';
        }
      }

      // Tag de status dinâmica do Radar (exibida apenas com a casa aberta)
      const displayTagText =
        activeIndex !== -1
          ? (customRadarParams[activeIndex].vibe || 'CLUBE EM OPERAÇÃO')
          : 'CLUBE EM OPERAÇÃO';

      if (tag) {
        tag.innerText = displayTagText;
        tag.style.setProperty('--status-color', '#F50080');
      }
      w.currentRadarVibeText = displayTagText;
  };

  w.loadBannerData = function() {
      const today = new Date();
      let targetDate = new Date(today);
      let ev = null; let diasAvanco = 0;

      while (diasAvanco < 7) {
          ev = w.getEventForDate(targetDate.getDate(), targetDate.getMonth(), targetDate.getFullYear());
          if (ev) break;
          targetDate.setDate(targetDate.getDate() + 1); diasAvanco++;
      }

      if (!ev) return;

      const m = targetDate.getMonth(); const d = targetDate.getDate();
      const dateKey = `${m}-${d}`;
      const dStr = `${targetDate.getFullYear()}-${String(m+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const special = (ev.dateTags && (ev.dateTags[dStr] || ev.dateTags[`${targetDate.getFullYear()}-${m+1}-${d}`])) ? { text: ev.dateTags[dStr] || ev.dateTags[`${targetDate.getFullYear()}-${m+1}-${d}`], anim: null } : w.SPECIAL_TAGS[dateKey];
      const edition = w.EDITION_TAGS[`${m+1}-${d}`];

      const diasNomes = ["DOMINGO", "SEGUNDA-FEIRA", "TERÇA-FEIRA", "QUARTA-FEIRA", "QUINTA-FEIRA", "SEXTA-FEIRA", "SÁBADO"];
      let textoDia = diasNomes[targetDate.getDay()];

      const resolvedEventColor = getOfficialEventColor(targetDate.getDay(), targetDate, ev.color);
      ev.color = resolvedEventColor;
      document.documentElement.style.setProperty('--evento-cor-atual', resolvedEventColor);

      const imgEv = document.getElementById('imgEvento') as HTMLImageElement; if(imgEv) imgEv.src = ev.img;
      const imgEvRev = document.getElementById('imgEventoReveal') as HTMLImageElement; if(imgEvRev) imgEvRev.src = ev.img;

      const rawBannerEventId = ev.rawEvent?.id || ev.id;
      const bannerLinkedInterativos = resolveLinkedInterativos(
          rawBannerEventId,
          dStr,
          w.RAW_EVENT_INTERATIVOS,
          w.RAW_INTERATIVOS
      );
      ev.linkedInterativos = bannerLinkedInterativos;
      ev.resolvedDateYMD = dStr;

      if (typeof w.setHomeBannerData === 'function') {
          w.setHomeBannerData({ ...ev });
      }
      // Tag PRÓXIMO EVENTO: fundo degradê vermelho -> azul com texto branco
      const proximoBadge = diasAvanco > 0 
          ? `<span class="px-2.5 py-0.5 font-oswald text-[11px] font-bold tracking-wider uppercase inline-flex items-center rounded-[4px]" style="background: ${OFFICIAL_EVENT_GRADIENT}; color: #ffffff; border: 1px solid rgba(59, 76, 255, 0.55);">PRÓXIMO EVENTO</span>` 
          : '';

      // txtDia contém apenas Data, Dia da Semana e Tag PRÓXIMO EVENTO (sem a tag da edição ao lado)
      const txtDia = document.getElementById('txtDia'); 
      if(txtDia) {
          txtDia.innerHTML = `<div class="flex items-center flex-wrap gap-x-3 gap-y-1 w-full"><span class="bg-transparent text-[15px] md:text-[16px] font-bold tracking-wider shrink-0" style="color: ${resolvedEventColor}">${String(d).padStart(2,'0')}/${String(m+1).padStart(2,'0')}</span><span class="text-white tracking-widest text-[15px] md:text-[16px] shrink-0 uppercase">${textoDia}</span>${proximoBadge}</div>`;
      }

      // Bloco EDIÇÃO ESPECIAL centralizado sobre a imagem
      const specialEditionWrapper = document.getElementById('bannerSpecialEditionWrapper');
      const specialEditionText = document.getElementById('bannerSpecialEditionText');
      const editionBadge = document.getElementById('bannerEditionBadge');

      const dTags = ev.dateTags || ev.rawEvent?.dateTags || {};
      const foundSpecialText = dTags[dStr] || dTags[`${targetDate.getFullYear()}-${m+1}-${d}`] || (special && special.text ? special.text : null);

      if (foundSpecialText && String(foundSpecialText).trim()) {
          const rawTagUpper = String(foundSpecialText).trim().toUpperCase();
          if (specialEditionWrapper) specialEditionWrapper.style.display = 'flex';
          if (specialEditionText) {
              specialEditionText.innerText = rawTagUpper;
              specialEditionText.style.color = '#ffffff';
          }
          if (editionBadge) {
              editionBadge.style.backgroundColor = 'transparent';
              editionBadge.style.color = '#ffffff';
              editionBadge.style.borderColor = '#F50080';
          }
      } else {
          if (specialEditionWrapper) specialEditionWrapper.style.display = 'none';
      }
      const txtTit = document.getElementById('txtTitulo');
      if (txtTit) {
        const dotColor = ev.color || '#F50080';
        txtTit.innerHTML = `<span class="inline-block w-3.5 h-3.5 md:w-4 md:h-4 rounded-full align-middle mr-2.5 -mt-1" style="background-color: ${dotColor}; box-shadow: 0 0 12px ${dotColor};"></span>${escapeHtml(ev.title || '')}`;
      }
      const txtDesc = document.getElementById('txtDescricao'); if(txtDesc) txtDesc.innerText = ev.desc;
      
      const txtHor = document.getElementById('txtHorario'); if(txtHor) {
          let limitTimeStr = '';
          if (ev.endTime) {
              const parts = ev.endTime.split(':');
              if (parts.length === 2) {
                  let limitH = parseInt(parts[0], 10) - 1;
                  if (limitH < 0) limitH += 24;
                  limitTimeStr = `${String(limitH).padStart(2,'0')}:${parts[1]}`;
              }
          }
          txtHor.innerHTML = `
              ${ev.time}
              ${limitTimeStr ? `<br><span class="text-gray-500 font-oswald text-[10px] md:text-[11px] uppercase tracking-wider font-normal mt-1 block leading-tight">ENTRADA PERMITIDA ATÉ AS ${limitTimeStr}</span>` : ''}
          `;
      }
      
      const pAdv = ev.priceAdvance || ev.rawEvent?.priceAdvance;
      const pDoor = ev.priceDoor || ev.rawEvent?.priceDoor;
      const defaultAdv = 25;
      const defaultDoor = 35;
      const txtVS = document.getElementById('txtValorSite'); 
      if(txtVS) {
          const valAdv = pAdv ? Number(pAdv) : defaultAdv;
          txtVS.innerHTML = `R$ ${valAdv.toFixed(2).replace('.', ',')} <span class="text-[11px] font-bold uppercase tracking-widest text-[#F50080] ml-1.5">ANTECIPADO (SITE)</span>`;
      }
      const txtVB = document.getElementById('txtValorBalcao'); 
      if(txtVB) {
          const valDoor = pDoor ? Number(pDoor) : defaultDoor;
          txtVB.innerHTML = `R$ ${valDoor.toFixed(2).replace('.', ',')} <span class="text-[10px] md:text-[11px] uppercase tracking-widest text-gray-500 ml-1 font-normal">NO BALCÃO</span>`;
      }

      const txtDest = document.getElementById('txtDestaque'); if(txtDest) txtDest.innerText = ev.highlight || '--';
      const txtPub = document.getElementById('txtPublico'); if(txtPub) txtPub.innerText = ev.audience || '--';
      
      const desafioWrap = document.getElementById('desafio-info-wrapper');
      const txtDesafio = document.getElementById('txtDesafio');
      const interativosInfo = getInterativosWindowForDay(targetDate.getDay());
      const rawSchedule = ev.interativosSchedule || ev.rawEvent?.interativosSchedule || '';
      const hasTimeRange = /\d{1,2}h|\d{1,2}:\d{2}/i.test(rawSchedule);
      const scheduleLabel = hasTimeRange
        ? rawSchedule
        : (interativosInfo.startHour && interativosInfo.endHour
            ? `${interativosInfo.startHour.replace(':00', 'h')} às ${interativosInfo.endHour.replace(':00', 'h')}`
            : interativosInfo.label);

      if (txtDesafio && desafioWrap) {
          if (bannerLinkedInterativos.length > 0) {
              desafioWrap.style.display = 'block';
              const handlesHtml = bannerLinkedInterativos
                  .map((person) => {
                      const social = getInterativoSocialDisplay(person);
                      const label = social.handle || person.apelido || person.nome || '';
                      if (!label) return '';
                      const safeLabel = escapeHtml(label);
                      if (social.url) {
                          const safeUrl = escapeHtml(social.url);
                          return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="text-white hover:text-[var(--evento-cor-atual)] underline decoration-white/30 underline-offset-2 transition-colors font-semibold">${safeLabel}</a>`;
                      }
                      return `<span class="text-white font-semibold">${safeLabel}</span>`;
                  })
                  .filter(Boolean)
                  .join(' <span class="text-gray-500 mx-1">•</span> ');

              const schedulePill = scheduleLabel
                  ? `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[5px] bg-[#F50080]/20 border border-[#F50080]/60 text-[#ff4d4d] font-oswald text-[11px] uppercase tracking-wider font-bold">★ ${escapeHtml(scheduleLabel)}</span>`
                  : '';

              txtDesafio.innerHTML = handlesHtml
                  ? `${handlesHtml} <span class="ml-2 inline-block align-middle">${schedulePill}</span>`
                  : schedulePill;
          } else {
              desafioWrap.style.display = 'none';
          }
      }

      const promoInfoWrap = document.getElementById('promo-info-wrapper');
      const txtPromo = document.getElementById('txtPromo');
      const isWeekendNoPromo = targetDate.getDay() === 5 || targetDate.getDay() === 6 || targetDate.getDay() === 0;
      const promoVal = isWeekendNoPromo ? '' : (ev.promo || ev.rawEvent?.promo);
      if (promoInfoWrap && txtPromo) {
          if (promoVal && promoVal.trim() && promoVal !== '--') {
              promoInfoWrap.style.display = 'block';
              txtPromo.innerText = promoVal;
          } else {
              promoInfoWrap.style.display = 'none';
          }
      }
      
      const promoWrapper = document.getElementById('containerPromoWrapper');
      let promoHTML = "";
      const day = targetDate.getDay();

      const tagTop = document.getElementById('tagTop');
      if (special && special.text) {
          if (tagTop) {
              tagTop.innerText = special.text;
              tagTop.style.display = 'inline-flex';
          }
      } else {
          if (tagTop) tagTop.style.display = 'none';
      }

      function makePromoItem(iconClass: string, label: string, text: string, labelColor: string) {
          return `<div class="flex items-start gap-3">
              <i class="${iconClass} text-lg md:text-xl flex-shrink-0 mt-0.5"></i>
              <span class="font-barlow text-[13px] md:text-[15px] text-gray-200 leading-snug text-left"><strong class="${labelColor} font-oswald uppercase tracking-wide font-normal text-[12px] md:text-[14px] mr-1">${label}:</strong> ${text}</span>
          </div>`;
      }

      if (day === 4 || day === 5 || day === 6 || day === 0) {
          promoHTML += makePromoItem('ph ph-martini text-[#F50080]', 'Promoção Primeira Hora (17h às 19h)', 'Pague R$ 15 na entrada e ganhe 1 drink!', 'text-[#F50080]');
      }

      if (promoHTML !== "") {
          if (promoWrapper) {
              promoWrapper.innerHTML = promoHTML;
              promoWrapper.style.display = 'flex';
          }
      } else {
          if (promoWrapper) promoWrapper.style.display = 'none';
      }
      
      const btnBanner = document.getElementById('btnBannerLink') as HTMLAnchorElement;
      if (btnBanner) {
          const generatedUrl = w.generateWixEventUrl(ev, targetDate);
          btnBanner.href = generatedUrl;
          w.CURRENT_EVENT_URL = generatedUrl;
      }

      const animContainer = document.getElementById('animacao-container');
      if (animContainer) {
          animContainer.style.display = 'none'; animContainer.innerHTML = '';
          if (special && special.anim) {
              animContainer.style.display = 'block';
              if (special.anim === 'confetti' || special.anim === 'pride') {
                  const cores = special.anim === 'pride' ? ['#FF0018', '#FFA52C', '#FFFF41', '#008018', '#0000F9', '#86007D'] : ['#F50080', '#A855F7', '#4934A6', '#4934A6', '#C084FC'];
                  for (let i = 0; i < 70; i++) {
                      const el = document.createElement('div'); el.classList.add('banner-confetti');
                      el.style.left = Math.random() * 100 + '%'; el.style.backgroundColor = cores[Math.floor(Math.random() * cores.length)];
                      el.style.animationDuration = (Math.random() * 3 + 2) + 's'; el.style.animationDelay = (Math.random() * 3) + 's';
                      animContainer.appendChild(el);
                  }
              } else if (special.anim === 'hearts') {
                  const cores = ['#A855F7', '#F50080', '#C084FC'];
                  for (let i = 0; i < 40; i++) {
                      const el = document.createElement('div'); el.classList.add('banner-heart');
                      el.innerHTML = '❤'; el.style.left = Math.random() * 100 + '%'; el.style.color = cores[Math.floor(Math.random() * cores.length)];
                      el.style.animationDuration = (Math.random() * 3 + 3) + 's'; el.style.animationDelay = (Math.random() * 3) + 's';
                      el.style.fontSize = (Math.random() * 15 + 15) + 'px';
                      animContainer.appendChild(el);
                  }
              }
          }
      }
      const startParts = String(ev.startTime || ev.rawEvent?.startTime || '15:00').split(':');
      const startH = parseInt(startParts[0], 10) || 15;
      const startM = parseInt(startParts[1], 10) || 0;
      w.bannerEventDateISO = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), startH, startM, 0).toISOString();
      w.bannerEventData = ev;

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

      // Execução imediata da contagem regressiva e prova social no banner principal
      const targetDateBanner = new Date(w.bannerEventDateISO);
      const nowB = new Date();
      const initialTimeStr = getDetailedCountdownText(targetDateBanner, nowB);

      const cdEl = document.getElementById('countdownBanner');
      if (cdEl) cdEl.innerText = initialTimeStr;
      const cdMobEl = document.getElementById('countdownBannerMobile');
      if (cdMobEl) cdMobEl.innerText = initialTimeStr;

      // Prova social imediata
      const dayOfWeekB = targetDateBanner.getDay();
      const targetTimeBanner = targetDateBanner.getTime();
      const rawAudienceB = ev.estimatedAudience || ev.rawEvent?.estimatedAudience;
      const maxAtB = (rawAudienceB && !isNaN(Number(rawAudienceB)) && Number(rawAudienceB) > 0)
          ? Number(rawAudienceB)
          : (w.HOME_CONFIG?.socialProofConfig?.[dayOfWeekB] ?? OFFICIAL_DAY_ESTIMATED_AUDIENCE[dayOfWeekB] ?? 80);

      const startProofB = targetTimeBanner - (3 * 86400000);
      const endProofB = targetTimeBanner + 18000000;
      const isProofActiveB = nowB.getTime() >= startProofB && nowB.getTime() <= endProofB;

      const pTag = document.getElementById('proofTagBannerWrapper');
      if (pTag) pTag.style.display = isProofActiveB ? 'flex' : 'none';

      if (isProofActiveB) {
          const basePctB = 0.60;
          let atB = maxAtB;
          if (nowB.getTime() < targetTimeBanner) {
              const progressB = Math.min(1, Math.max(0, (nowB.getTime() - startProofB) / (targetTimeBanner - startProofB)));
              atB = Math.floor(maxAtB * (basePctB + ((1 - basePctB) * Math.pow(progressB, 1.2))));
              atB = Math.min(maxAtB, Math.max(Math.floor(maxAtB * basePctB), atB));
          }
          const pText = document.getElementById('proofTextBanner');
          if (pText) {
              pText.innerHTML = `<span id="p-num-banner" style="display:inline-block; transition: transform 0.5s ease, opacity 0.5s ease;">${atB}</span> INTERESSADOS`;
          }
          w.currentBannerAt = atB;
      }
  };

  w.renderCarousel = function() {
      const container = document.getElementById('carousel-container');
      if(!container) return;
      
      const carouselEvents: any[] = [];
      const checkDate = new Date();
      checkDate.setHours(12, 0, 0, 0);
      
      const sourcePool: any[] = Array.isArray(w.RAW_EVENTS) && w.RAW_EVENTS.length > 0 ? w.RAW_EVENTS : OFFICIAL_EVENTS;

      // Filtra apenas eventos temáticos / festas parceiras que acontecem a partir das 22h (Parceria Hunter)
      const isAfter22Event = (ev: any): boolean => {
          if (!ev) return false;
          if (isPartnerEventRecord(ev)) return true;
          const startStr = String(ev.startTime || '').trim();
          if (startStr) {
              const h = parseInt(startStr.split(':')[0], 10);
              if (!isNaN(h) && (h >= 22 || h < 6)) return true;
          }
          return false;
      };

      const lateEvents = sourcePool.filter(isAfter22Event);

      const matchesDate = (ev: any, dateObj: Date, dStr: string): boolean => {
          if (isOfficialClosedHolidayDate(dStr)) return false;
          if (ev.frequencyType === 'especial' && ev.specificDate === dStr) return true;
          if (Array.isArray(ev.selectedDates) && ev.selectedDates.length > 0) {
              return ev.selectedDates.includes(dStr);
          }
          if (ev.date === dStr) return true;
          const dow = String(dateObj.getDay());
          const wom = String(Math.ceil(dateObj.getDate() / 7));
          if (ev.frequencyType === 'mensal') {
              const wArr = Array.isArray(ev.weekOfMonth) ? ev.weekOfMonth.map(String) : [String(ev.weekOfMonth)];
              return String(ev.dayOfWeek) === dow && wArr.includes(wom);
          }
          if (ev.frequencyType === 'semanal') {
              return String(ev.dayOfWeek) === dow;
          }
          return false;
      };

      const targetLimit = 4;
      let advanceLimit = 0;
      while (carouselEvents.length < targetLimit && advanceLimit < 65) {
          const m = checkDate.getMonth();
          const d = checkDate.getDate();
          const dStr = `${checkDate.getFullYear()}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          const dow = checkDate.getDay();

          for (const rawEv of lateEvents) {
              if (carouselEvents.length >= targetLimit) break;
              if (!matchesDate(rawEv, checkDate, dStr)) continue;
              const uniqKey = `${rawEv.id}_${dStr}`;
              if (carouselEvents.find((existing: any) => existing._uniqKey === uniqKey)) continue;

              const cStartParts = String(rawEv.startTime || '22:00').split(':');
              const cStartH = parseInt(cStartParts[0], 10);
              const cStartM = parseInt(cStartParts[1], 10) || 0;
              const lotSummary = resolveEventLotStatus(rawEv, dStr);

              carouselEvents.push({
                  _uniqKey: uniqKey,
                  id: `${rawEv.id}_${checkDate.getTime()}`,
                  rawEventId: rawEv.id,
                  rawEvent: rawEv,
                  title: rawEv.title,
                  emoji: rawEv.emoji || '⚡',
                  freq: rawEv.infoFrequencia || 'Festa Parceira • 22h às 05h',
                  time: rawEv.time || `${rawEv.startTime || '22:00'} às ${rawEv.endTime || '05:00'}`,
                  startTime: rawEv.startTime || '22:00',
                  endTime: rawEv.endTime || '05:00',
                  img: rawEv.imageUrl || rawEv.socialShareImage || BRAND_LOGOS.squareColor,
                  color: rawEv.color || getOfficialEventColor(dow, checkDate, rawEv.color),
                  dateISO: new Date(checkDate.getFullYear(), m, d, isNaN(cStartH) ? 22 : cStartH, cStartM, 0).toISOString(),
                  dateYMD: dStr,
                  dateStr: `${String(d).padStart(2, '0')} DE ${["JANEIRO", "FEVEREIRO", "MARÇO", "ABRIL", "MAIO", "JUNHO", "JULHO", "AGOSTO", "SETEMBRO", "OUTUBRO", "NOVEMBRO", "DEZEMBRO"][m]}`,
                  specialTag: (rawEv.dateTags && (rawEv.dateTags[dStr] || rawEv.dateTags[`${checkDate.getFullYear()}-${m+1}-${d}`]))
                      ? { text: rawEv.dateTags[dStr] || rawEv.dateTags[`${checkDate.getFullYear()}-${m+1}-${d}`] }
                      : null,
                  editionTag: w.EDITION_TAGS[`${m+1}-${d}`],
                  lotSummary,
              });
          }
          checkDate.setDate(checkDate.getDate() + 1);
          advanceLimit++;
      }
      
      w.carouselEventsData = carouselEvents;

      if (carouselEvents.length === 0) {
          container.innerHTML = `
              <div class="col-span-full w-full py-12 px-6 rounded-2xl bg-[#141414] border border-white/10 text-center">
                  <p class="font-oswald text-sm uppercase tracking-[0.2em] text-[#C084FC] mb-2">PARCERIA HUNTER • APÓS AS 22H</p>
                  <p class="font-barlow text-gray-300 text-base">Novos eventos temáticos e festas parceiras (22h às 05h) serão anunciados em breve.</p>
              </div>
          `;
          return;
      }

      container.innerHTML = carouselEvents.map((event: any) => {
          const special = event.editionTag ? `EDIÇÃO ${event.editionTag}` : null;
          const eventUrl = w.generateWixEventUrl(event, new Date(event.dateISO));
          const evColor = escapeHtml(event.color || '#FF0080');
          const freqStr = event.freq || 'Festa Parceira • 22h às 05h';
          const specialTagText = event.specialTag?.text ? String(event.specialTag.text).trim() : '';
          const validSpecialTag = specialTagText && specialTagText.toUpperCase() !== 'MENSAL' && specialTagText.toUpperCase() !== 'BIMESTRAL' ? specialTagText : null;
          const cardImg = event.img || event.rawEvent?.imageUrl || BRAND_LOGOS.squareColor;
          const lotBadge = event.lotSummary?.activeLot
              ? `PARCERIA • ${event.lotSummary.activeLot.name} R$ ${event.lotSummary.activeLot.price}`
              : 'PARCERIA • 22H ÀS 05H';
          const partnerIg = event.rawEvent?.partnerInstagram ? String(event.rawEvent.partnerInstagram).trim() : '';
          const partnerTw = event.rawEvent?.partnerTwitter ? String(event.rawEvent.partnerTwitter).trim() : '';
          const partnerSocialLine = [partnerIg, partnerTw].filter(Boolean).join(' • ');

          return `
              <div class="group relative min-w-[80vw] w-[80vw] shrink-0 md:min-w-0 md:w-auto h-[380px] md:h-[420px] snap-center flex flex-col event-neon-card overflow-hidden transition-all duration-300" style="border-color: ${evColor}55;">
                  <div class="absolute inset-0 w-full h-[55%] md:h-[60%] overflow-hidden bg-black flex-1">
                      <img src="${cardImg}" onError="this.src='${BRAND_LOGOS.squareColor}'" class="w-full h-full object-cover transition-transform duration-700 ease-in-out group-hover:scale-105" />
                      <div class="absolute inset-0 pointer-events-none mix-blend-color" style="background: ${evColor}; opacity: 0.45;"></div>
                      <div class="absolute inset-0 pointer-events-none" style="background: linear-gradient(to bottom, ${evColor}33 0%, #050505 92%);"></div>
                      
                      <div class="absolute top-3 left-0 right-3 flex justify-between gap-2 z-20 pointer-events-none">
                          <div id="proof-tag-car-${event.id}" class="bg-[#0c0c0c]/90 backdrop-blur-sm border border-white/10 px-2.5 py-1.5 flex items-center gap-2 ml-3" style="display: flex">
                              <span class="w-1.5 h-1.5 rounded-full bg-[#FF0080] animate-pulse"></span>
                              <span class="font-oswald text-[9px] text-[#C084FC] tracking-wider uppercase mt-[1px]">⚡ ${escapeHtml(lotBadge)}</span>
                          </div>
                          <div class="bg-[#0c0c0c]/90 backdrop-blur-sm border border-white/5 px-2.5 py-1.5 flex items-center gap-2 ml-auto">
                              <span class="w-1.5 h-1.5 rounded-full animate-pulse" style="background: ${evColor}"></span>
                              <span id="countdown-car-${event.id}" class="font-oswald text-[9px] text-white tracking-wider uppercase mt-[1px]">--</span>
                          </div>
                      </div>
                      ${special ? `<div class="absolute bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 border px-3 py-1 font-alfa text-[10px] uppercase z-20 whitespace-nowrap rounded-[6px]" style="border-color: ${evColor}; color: #ffffff; background: rgba(2,4,10,0.85)">${special}</div>` : ''}
                  </div>
                  
                  <div class="flex flex-col h-full relative z-20 justify-end pb-5 pt-[100px] md:pt-[140px]">
                      <div class="flex flex-col items-center w-full px-5 pb-0">
                          ${validSpecialTag ? `
                              <div class="flex items-center gap-1.5 mb-1.5 flex-wrap justify-center">
                                  <span class="px-2 py-0.5 bg-black/60 font-oswald text-[9px] tracking-widest uppercase border inline-block whitespace-nowrap" style="border-color: ${evColor}; color: white; border-width: 0.5px;">${escapeHtml(validSpecialTag)}</span>
                              </div>
                          ` : ''}
                          <span class="font-oswald text-gray-400 text-[10px] uppercase tracking-[0.15em] mb-1">${event.dateStr} • ${event.time}</span>
                          <h3 class="font-alfa text-[1.4rem] md:text-[1.6rem] tracking-tighter text-center leading-none uppercase mb-1" style="color: ${evColor}">${escapeHtml(event.title)}</h3>
                          <span class="font-oswald text-[9px] md:text-[10px] uppercase tracking-wider text-center mb-1 text-white/80">${escapeHtml(freqStr)}</span>
                          ${partnerSocialLine ? `<span class="font-barlow text-[11px] font-semibold tracking-wide text-[#C084FC] text-center">${escapeHtml(partnerSocialLine)}</span>` : ''}
                      </div>
                      <div class="mt-4 px-5 flex flex-col gap-2 relative z-30">
                          <a href="${eventUrl}" class="w-full btn-ingresso-hover text-center py-4 font-oswald text-[14px] md:text-[15px] font-bold uppercase tracking-widest rounded-[10px] flex items-center justify-center gap-2" style="border-width: 1px;">
                              VER EVENTO &rarr;
                          </a>
                      </div>
                  </div>
              </div>
          `;
      }).join('');
  };

  w.renderGradePromos = function() {
      // As promoções diárias do Hunter Club já são exibidas diretamente nos cards da seção Funcionamento
  };

  w.scrollCarousel = function(id: string, dir: number) {
      const el = document.getElementById(id);
      if (el) {
          const scrollAmount = el.clientWidth * 0.8;
          el.scrollBy({ left: dir * scrollAmount, behavior: 'smooth' });
      }
  };
}
