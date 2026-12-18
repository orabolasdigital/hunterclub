import React, { useState, useEffect, useMemo } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Fire, Clock, Sparkle, Users } from '@phosphor-icons/react';
import {
  OFFICIAL_RADAR_SCHEDULE,
  OFFICIAL_DAY_EVENT_COLORS,
  OFFICIAL_DAY_ESTIMATED_AUDIENCE,
  getInterativosWindowForDay,
  shortenRadarVibe,
} from '../data/officialSchedule';

interface ChartHourData {
  time: string;
  hourVal: number;
  lotacao: number;
  vibe?: string;
  isInterativos?: boolean;
  isRelaxPhase?: boolean;
}

interface DayEventInfo {
  nome: string;
  horario: string;
  pico: string;
  destaqueTag: string;
  cor: string;
  corNome: string;
  perfil: string;
  tema: string;
  publicoEstimado: number;
  descricao: string;
  aberto: boolean;
}

// Ordem semanal completa do Hunter Club (Segunda a Domingo — aberto todos os dias)
const DIAS_TABS = ['segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];

const DIA_TO_JS_INDEX: Record<string, number> = {
  domingo: 0,
  segunda: 1,
  terça: 2,
  quarta: 3,
  quinta: 4,
  sexta: 5,
  sábado: 6,
};

const EVENTOS_INFO: Record<string, DayEventInfo> = {
  segunda: {
    nome: 'SEGUNDONA — Relaxante',
    horario: '15:00 às 22:00 (Entrada até 21:00)',
    pico: 'Média de 50 pessoas • Auge das 19h às 20h',
    destaqueTag: 'Karaokê + Cerveja e Refri liberada (19h às 20h)',
    cor: OFFICIAL_DAY_EVENT_COLORS[1].hex,
    corNome: 'Azul',
    perfil: 'Maduros',
    tema: 'Tema Retrô',
    publicoEstimado: OFFICIAL_DAY_ESTIMATED_AUDIENCE[1],
    descricao: 'Valores: R$50 (no balcão) | R$40 (antecipado pelo site) • Karaokê + Rodadas de cerveja e refri liberada das 19h às 20h!',
    aberto: true,
  },
  terça: {
    nome: 'RELAXXX — Universitários',
    horario: '15:00 às 22:00 (Entrada até 21:00)',
    pico: 'Média de 60 pessoas • Auge no Happy Hour (18h às 20h)',
    destaqueTag: 'Happy Hour das 18h às 20h',
    cor: OFFICIAL_DAY_EVENT_COLORS[2].hex,
    corNome: 'Verde',
    perfil: 'Misto',
    tema: 'Tema Colegial',
    publicoEstimado: OFFICIAL_DAY_ESTIMATED_AUDIENCE[2],
    descricao: 'Valores: R$50 (no balcão) | R$40 (antecipado pelo site) • Happy Hour das 18h às 20h.',
    aberto: true,
  },
  quarta: {
    nome: 'KARALHOKE — Karaokê',
    horario: '15:00 às 23:00 (Entrada até 22:00)',
    pico: 'Média de 80 pessoas • Auge das 19h às 21h',
    destaqueTag: 'Happy Hour das 18h às 20h',
    cor: OFFICIAL_DAY_EVENT_COLORS[3].hex,
    corNome: 'Roxo',
    perfil: 'Maduros',
    tema: 'Tema Musical',
    publicoEstimado: OFFICIAL_DAY_ESTIMATED_AUDIENCE[3],
    descricao: 'Valores: R$50 (no balcão) | R$40 (antecipado pelo site) • Happy Hour das 18h às 20h.',
    aberto: true,
  },
  quinta: {
    nome: 'QUINTAS INTENÇÕES — Ursos',
    horario: '15:00 às 23:00 (Entrada até 22:00)',
    pico: 'Média de 80 pessoas • Auge das 19h às 21h',
    destaqueTag: 'Happy Hour das 18h às 20h',
    cor: OFFICIAL_DAY_EVENT_COLORS[4].hex,
    corNome: 'Amarelo',
    perfil: 'Misto',
    tema: 'Tema Ursos',
    publicoEstimado: OFFICIAL_DAY_ESTIMATED_AUDIENCE[4],
    descricao: 'Valores: R$50 (no balcão) | R$40 (antecipado pelo site) • Happy Hour das 18h às 20h.',
    aberto: true,
  },
  sexta: {
    nome: 'SEXTA HOT — Bingo',
    horario: '15:00 às 00:00 (Entrada até 23:00)',
    pico: 'Média de 100 pessoas • Auge das 19h às 22h',
    destaqueTag: 'Bingo Recreativo + Interativo',
    cor: OFFICIAL_DAY_EVENT_COLORS[5].hex,
    corNome: 'Laranja',
    perfil: 'Maduros',
    tema: 'Tema Bingo',
    publicoEstimado: OFFICIAL_DAY_ESTIMATED_AUDIENCE[5],
    descricao: 'Valores: R$60 (no balcão) | R$50 (antecipado pelo site) • Bingo Recreativo + Interativo.',
    aberto: true,
  },
  sábado: {
    nome: 'CLUBE DOS CUECAS',
    horario: '15:00 às 00:00 (Entrada até 23:00)',
    pico: 'Média de 150 pessoas • Auge das 20h às 23h',
    destaqueTag: 'Com DJ + Interativo',
    cor: OFFICIAL_DAY_EVENT_COLORS[6].hex,
    corNome: 'Vermelho',
    perfil: 'Jovens',
    tema: 'Tema Balada',
    publicoEstimado: OFFICIAL_DAY_ESTIMATED_AUDIENCE[6],
    descricao: 'Valores: R$60 (no balcão) | R$50 (antecipado pelo site) • Com DJ + Interativo até a meia-noite.',
    aberto: true,
  },
  domingo: {
    nome: 'DOMINGAYRA — Domingueira',
    horario: '15:00 às 22:00 (Entrada até 21:00)',
    pico: 'Média de 130 pessoas • Auge das 18h às 20h',
    destaqueTag: 'Com DJ + Interativo',
    cor: OFFICIAL_DAY_EVENT_COLORS[0].hex,
    corNome: 'Rosa',
    perfil: 'Jovens',
    tema: 'Tema Balada',
    publicoEstimado: OFFICIAL_DAY_ESTIMATED_AUDIENCE[0],
    descricao: 'Valores: R$60 (no balcão) | R$50 (antecipado pelo site) • Com DJ + Interativo.',
    aberto: true,
  },
};

export function ClubFrequencyChart() {
  const diaHoje = useMemo(() => {
    try {
      const weekday = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',
        timeZone: 'America/Sao_Paulo',
      })
        .format(new Date())
        .toLowerCase()
        .replace('-feira', '')
        .trim();
      return DIAS_TABS.includes(weekday) ? weekday : 'sábado';
    } catch {
      return 'sábado';
    }
  }, []);

  const [activeDia, setActiveDia] = useState<string>(diaHoje);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [customWeeklySchedule, setCustomWeeklySchedule] = useState<any>(null);

  useEffect(() => {
    try {
      const unsub = onSnapshot(
        doc(db, 'settings', 'home_config'),
        (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            if (data?.radarWeeklySchedule) {
              setCustomWeeklySchedule(data.radarWeeklySchedule);
            }
          }
        },
        (err) => {
          console.warn('Erro ao sincronizar radar com home_config:', err);
        }
      );
      return () => unsub();
    } catch (e) {
      console.warn('Falha na inscrição do radar:', e);
    }
  }, []);

  const diaIndex = DIA_TO_JS_INDEX[activeDia] ?? 6;
  const eventInfo = EVENTOS_INFO[activeDia] || EVENTOS_INFO['sábado'];

  const chartData = useMemo<ChartHourData[]>(() => {
    const scheduleFromConfig = customWeeklySchedule
      ? customWeeklySchedule[diaIndex.toString()] || customWeeklySchedule[diaIndex]
      : null;

    const source =
      Array.isArray(scheduleFromConfig) && scheduleFromConfig.length > 0
        ? scheduleFromConfig
        : OFFICIAL_RADAR_SCHEDULE[diaIndex] || [];

    const dayPeak = OFFICIAL_DAY_ESTIMATED_AUDIENCE[diaIndex] || 100;
    const djWin = getInterativosWindowForDay(diaIndex);
    const hasInterativosToday = djWin.isOpen && (diaIndex === 4 || diaIndex === 5 || diaIndex === 6 || diaIndex === 0);
    const djStart = hasInterativosToday && djWin.startHour ? parseInt(djWin.startHour.split(':')[0], 10) : -1;
    const djEnd = hasInterativosToday && djWin.endHour ? parseInt(djWin.endHour.split(':')[0], 10) : -1;

    return source.map((item: any) => {
      const timeStr = String(item.time || item.start_time || '');
      const parsedHour = typeof item.val === 'number' ? item.val : parseInt(timeStr.replace(/\D/g, ''), 10) || 15;
      const sortHour = parsedHour < 6 ? parsedHour + 24 : parsedHour;
      const isRelaxPhase = sortHour >= 15 && sortHour < 18;
      const isInterativos = hasInterativosToday && sortHour >= djStart && sortHour < djEnd;

      let lot = 0;
      if (item.lotacao !== undefined && item.lotacao !== null) {
        lot = Number(item.lotacao);
      } else if (item.pct !== undefined) {
        lot = Math.round((Number(item.pct) / 100) * dayPeak);
      }

      return {
        time: timeStr,
        hourVal: sortHour,
        lotacao: lot,
        vibe: isRelaxPhase
          ? (sortHour < 16 ? 'Sauna & Relax' : sortHour < 17 ? 'Clima tranquilo' : 'Relax na sauna')
          : shortenRadarVibe(item.vibe, item.pct),
        isInterativos,
        isRelaxPhase,
      };
    });
  }, [diaIndex, customWeeklySchedule]);

  const yTicks = [150, 120, 90, 60, 30];
  const maxY = 155;

  return (
    <div className="w-full my-8 flex flex-col items-center">
      {/* Abas dos 7 dias da semana (Segunda a Domingo) */}
      <div
        id="tabs"
        className="w-full max-w-[1000px] flex justify-between items-center gap-1.5 sm:gap-2 my-4 px-1 box-border select-none overflow-x-auto"
      >
        {DIAS_TABS.map((dia) => {
          const isActive = dia === activeDia;
          const info = EVENTOS_INFO[dia];
          return (
            <button
              key={dia}
              type="button"
              data-dia={dia}
              onClick={() => {
                setActiveDia(dia);
                setHoveredIdx(null);
              }}
              style={
                isActive
                  ? {
                      backgroundColor: info.cor,
                      borderColor: info.cor,
                      color: dia === 'quinta' ? '#000000' : '#ffffff',
                    }
                  : undefined
              }
              className={`flex-1 py-2 sm:py-2.5 px-2 text-center cursor-pointer font-oswald text-xs sm:text-sm uppercase font-bold rounded-[8px] transition-all duration-200 select-none whitespace-nowrap border ${
                isActive
                  ? ''
                  : 'bg-black text-white border-white/15 hover:border-white/40 hover:bg-white/5'
              }`}
            >
              {dia.charAt(0).toUpperCase() + dia.slice(1)}
            </button>
          );
        })}
      </div>

      {/* Container do Gráfico */}
      <div
        id="chartContainer"
        className="w-full max-w-[1000px] min-h-[380px] sm:min-h-[440px] p-4 sm:p-6 bg-[#050505] rounded-[14px] border border-white/15 relative flex flex-col justify-between"
      >
        {/* Cabeçalho do Dia */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-3 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="font-oswald uppercase text-xs tracking-widest font-bold"
                style={{ color: eventInfo.cor }}
              >
                {activeDia === diaHoje ? '📍 HOJE NO CLUBE • ' : ''}
                {activeDia.toUpperCase()} • {eventInfo.perfil} • {eventInfo.tema}
              </span>
              {eventInfo.destaqueTag && (
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-[5px] font-oswald text-[11px] uppercase font-bold tracking-wider border"
                  style={{
                    backgroundColor: `${eventInfo.cor}22`,
                    borderColor: `${eventInfo.cor}99`,
                    color: '#ffffff',
                  }}
                >
                  <Sparkle size={12} weight="fill" style={{ color: eventInfo.cor }} />
                  {eventInfo.destaqueTag}
                </span>
              )}
            </div>
            <h4 className="font-oswald font-bold uppercase text-base sm:text-lg text-white tracking-wide mt-1">
              {eventInfo.nome}
            </h4>
          </div>

          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            <div className="flex items-center gap-1.5 text-xs font-oswald uppercase text-white bg-white/5 border border-white/10 px-3 py-1.5 rounded-[8px]">
              <Users size={15} style={{ color: eventInfo.cor }} weight="bold" />
              <span>{eventInfo.publicoEstimado} pessoas</span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-oswald uppercase text-gray-300 bg-white/5 border border-white/10 px-3 py-1.5 rounded-[8px]">
              <Clock size={15} style={{ color: eventInfo.cor }} weight="bold" />
              <span>{eventInfo.horario}</span>
            </div>
          </div>
        </div>

        {/* Gráfico Visual de Barras */}
        <div className="relative w-full h-[260px] sm:h-[300px] flex items-stretch mt-2 mb-2">
          <div className="w-8 sm:w-10 flex flex-col justify-between text-right pr-2 text-[10px] sm:text-xs font-mono text-gray-400 select-none pb-7">
            {yTicks.map((val) => (
              <span key={val} className="leading-none">
                {val}
              </span>
            ))}
            <span className="leading-none">0</span>
          </div>

          <div className="relative flex-1 flex flex-col justify-between pb-7">
            <div className="absolute inset-0 bottom-7 pointer-events-none flex flex-col justify-between">
              {yTicks.map((val) => (
                <div key={val} className="w-full border-b border-white/10 border-dashed" />
              ))}
              <div className="w-full border-b border-white/20" />
            </div>

            <div className="relative z-10 w-full h-full flex items-end justify-between gap-1.5 sm:gap-3 px-1 sm:px-3">
              {chartData.map((bar, idx) => {
                const isHovered = hoveredIdx === idx;
                const heightPct = Math.min(
                  100,
                  Math.max(bar.lotacao > 0 ? 8 : 0, (bar.lotacao / maxY) * 100)
                );
                const isFirstHighlight =
                  bar.isInterativos && (idx === 0 || !chartData[idx - 1]?.isInterativos);

                return (
                  <div
                    key={`${bar.time}-${idx}`}
                    className="relative flex-1 h-full flex flex-col items-center justify-end group cursor-pointer"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    onClick={() => setHoveredIdx(isHovered ? null : idx)}
                  >
                    {/* Tooltip */}
                    <div
                      className={`absolute bottom-full mb-2 z-30 transition-all duration-150 pointer-events-none whitespace-nowrap ${
                        isHovered
                          ? 'opacity-100 translate-y-0 scale-100'
                          : 'opacity-0 translate-y-1 scale-95'
                      }`}
                    >
                      <div
                        className="px-3 py-1.5 rounded-[8px] bg-black/95 border text-center"
                        style={{ borderColor: eventInfo.cor }}
                      >
                        <span
                          className="block font-oswald text-xs sm:text-sm uppercase font-bold"
                          style={{ color: eventInfo.cor }}
                        >
                          {bar.time} • ~{bar.lotacao} pessoas
                        </span>
                        {bar.vibe && (
                          <span className="block font-barlow text-[11px] sm:text-xs text-gray-200 mt-0.5">
                            {bar.vibe}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Micro-tag acima da faixa de destaque */}
                    {isFirstHighlight && (
                      <span
                        className="mb-1 px-1.5 py-0.5 rounded text-white font-oswald text-[9px] font-bold uppercase tracking-wider whitespace-nowrap border"
                        style={{
                          backgroundColor: eventInfo.cor,
                          borderColor: eventInfo.cor,
                          color: activeDia === 'quinta' ? '#000000' : '#ffffff',
                        }}
                      >
                        ★ PICO
                      </span>
                    )}

                    {/* Barra */}
                    <div
                      className="w-full max-w-[36px] sm:max-w-[46px] rounded-t-[6px] transition-all duration-200 relative"
                      style={{
                        height: `${heightPct}%`,
                        minHeight: bar.lotacao > 0 ? '6px' : '0px',
                        background: bar.isInterativos
                          ? 'linear-gradient(to top, #A855F7 0%, #F50080 40%, #C084FC 80%, #ffd166 100%)'
                          : bar.isRelaxPhase
                            ? 'linear-gradient(to top, rgba(30, 58, 95, 0.72) 0%, rgba(56, 138, 178, 0.78) 58%, rgba(103, 198, 218, 0.88) 100%)'
                            : 'linear-gradient(to top, #7f0d2b 0%, #A855F7 45%, #F50080 84%, #ff5a36 100%)',
                        border: bar.isInterativos
                          ? '1.5px solid #ffd166'
                          : bar.isRelaxPhase
                            ? '1px solid rgba(125, 211, 252, 0.35)'
                            : '1px solid rgba(245, 0, 128, 0.45)',
                        borderBottom: 'none',
                        opacity: isHovered ? 1 : bar.isInterativos ? 1 : bar.isRelaxPhase ? 0.75 : 0.88,
                      }}
                    />

                    {/* Rótulo de Horário */}
                    <span
                      className={`absolute -bottom-6 font-oswald text-[10px] sm:text-xs uppercase tracking-wider transition-colors ${
                        bar.isInterativos || isHovered ? 'text-white font-bold' : 'text-gray-300'
                      }`}
                    >
                      {bar.time}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Legenda e Rodapé */}
        <div className="mt-7 pt-3.5 border-t border-white/10 flex flex-col gap-3 text-xs font-barlow text-gray-400">
          <div className="flex flex-wrap items-center gap-4 font-oswald uppercase tracking-wider text-[11px]">
            <span className="inline-flex items-center gap-2 text-gray-300">
              <span
                className="w-3 h-3 rounded-sm inline-block"
                style={{ backgroundColor: `${eventInfo.cor}aa` }}
              />
              Fluxo por Horário (em pessoas)
            </span>
            <span className="inline-flex items-center gap-2 text-white font-bold">
              <span
                className="w-3 h-3 rounded-sm inline-block border"
                style={{ backgroundColor: eventInfo.cor, borderColor: eventInfo.cor }}
              />
              ★ {eventInfo.destaqueTag}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Fire size={18} style={{ color: eventInfo.cor }} weight="fill" />
              <span className="text-gray-300">
                <strong className="text-white">Horário de Pico:</strong> {eventInfo.pico}
              </span>
            </div>
            <div className="text-gray-400">{eventInfo.descricao}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
