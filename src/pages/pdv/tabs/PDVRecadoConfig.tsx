import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  Clock,
  FloppyDisk,
  Megaphone,
  Power,
  Sparkle,
  WarningCircle,
} from '@phosphor-icons/react';
import { doc, getDoc, setDoc } from '../../../lib/pdvDb';
import { db } from '../../../lib/firebase';
import { MaintenanceNoticeBox } from '../../../components/home/MaintenanceNoticeBox';
import { HUNTER_CLUB_COMPANY_INFO } from '../../../data/companyInfo';

export interface RecadoConfigState {
  enabled: boolean;
  theme: 'amber' | 'red' | 'hunter';
  mode: 'always';
  startAt: string; // ISO string or empty
  endAt: string; // ISO string or empty
  activatedAt?: string;
  durationHours?: number;
  badgeDate: string;
  badgeStatus: string;
  title: string;
  highlightWord: string;
  subtitle: string;
  message: string;
  showAgendaButton: boolean;
  agendaButtonText: string;
  agendaUrl: string;
  showWhatsappButton: boolean;
  whatsappButtonText: string;
  whatsappNumber: string;
  whatsappUrl: string;
  footerLine1: string;
  footerLine2: string;
}

const DEFAULT_RECADO: RecadoConfigState = {
  enabled: false,
  theme: 'amber',
  mode: 'always',
  startAt: '',
  endAt: '',
  badgeDate: 'COMUNICADO • 23/12 A 02/01',
  badgeStatus: 'CLUBE EM RECESSO',
  title: 'CLUBE EM',
  highlightWord: 'RECESSO',
  subtitle: '23/12 A 02/01 — SEM EVENTOS',
  message:
    'Do dia 23 de dezembro até o dia 02 de janeiro não teremos programação em função do recesso de fim de ano. Retornaremos em breve e notificaremos a todos através dos nossos canais oficiais e grupos de WhatsApp sobre a retomada do clube.',
  showAgendaButton: true,
  agendaButtonText: 'VER PRÓXIMA AGENDA →',
  agendaUrl: '/agenda',
  showWhatsappButton: true,
  whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
  whatsappNumber: HUNTER_CLUB_COMPANY_INFO.whatsapp || '+5511921858990',
  whatsappUrl: '',
  footerLine1: 'SEM PROGRAMAÇÃO DE 23/12 A 02/01',
  footerLine2: 'ACOMPANHE A RETOMADA NOS CANAIS OFICIAIS DE WHATSAPP',
};

interface RecadoPreset {
  id: string;
  label: string;
  shortDesc: string;
  defaultHours: number;
  data: Partial<RecadoConfigState>;
}

const RECADO_PRESETS: RecadoPreset[] = [
  {
    id: 'recesso',
    label: 'Recesso de Fim de Ano',
    shortDesc: 'Pausa nas festas de fim de ano (estilo do print)',
    defaultHours: 24 * 10,
    data: {
      theme: 'amber',
      badgeDate: 'COMUNICADO • 23/12 A 02/01',
      badgeStatus: 'CLUBE EM RECESSO',
      title: 'CLUBE EM',
      highlightWord: 'RECESSO',
      subtitle: '23/12 A 02/01 — SEM EVENTOS',
      message:
        'Do dia 23 de dezembro até o dia 02 de janeiro não teremos programação em função do recesso de fim de ano. Retornaremos em breve e notificaremos a todos através dos nossos canais oficiais e grupos de WhatsApp sobre a retomada do clube.',
      showAgendaButton: true,
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      showWhatsappButton: true,
      whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
      footerLine1: 'SEM PROGRAMAÇÃO DE 23/12 A 02/01',
      footerLine2: 'ACOMPANHE A RETOMADA NOS CANAIS OFICIAIS DE WHATSAPP',
    },
  },
  {
    id: 'manutencao',
    label: 'Manutenção do Espaço',
    shortDesc: 'Reforma, som, iluminação ou melhorias técnicas',
    defaultHours: 24,
    data: {
      theme: 'amber',
      badgeDate: 'COMUNICADO • MANUTENÇÃO',
      badgeStatus: 'PAUSA PROGRAMADA',
      title: 'FECHADO PARA',
      highlightWord: 'MANUTENÇÃO',
      subtitle: 'MELHORIAS NO ESPAÇO',
      message:
        'Estamos realizando ajustes técnicos e melhorias estruturais no Hangar e no Subsolo para oferecer uma experiência ainda melhor. Nossa programação retorna normalmente no próximo dia de funcionamento.',
      showAgendaButton: true,
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      showWhatsappButton: true,
      whatsappButtonText: 'DÚVIDAS NO WHATSAPP',
      footerLine1: 'HUNTER CLUB — SANTA CECÍLIA, SÃO PAULO',
      footerLine2: 'PROGRAMAÇÃO NORMAL RETORNA EM BREVE',
    },
  },
  {
    id: 'ferias',
    label: 'Férias Coletivas',
    shortDesc: 'Pausa programada da equipe com data de retorno',
    defaultHours: 24 * 7,
    data: {
      theme: 'amber',
      badgeDate: 'COMUNICADO • FÉRIAS',
      badgeStatus: 'PAUSA TEMPORÁRIA',
      title: 'CLUBE EM',
      highlightWord: 'FÉRIAS',
      subtitle: 'VOLTAMOS EM BREVE',
      message:
        'Nossa equipe está em período de férias coletivas para recarregar as energias e preparar novidades especiais para a próxima temporada. Fique ligado em nossos canais oficiais para a data exata de reabertura.',
      showAgendaButton: true,
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      showWhatsappButton: true,
      whatsappButtonText: 'CANAL / WHATSAPP OFICIAL',
      footerLine1: 'HUNTER CLUB — PAUSA DE FÉRIAS',
      footerLine2: 'ACOMPANHE AS NOVIDADES PELO WHATSAPP OFICIAL',
    },
  },
  {
    id: 'fechamento_temporario',
    label: 'Fechamento Temporário',
    shortDesc: 'Aviso urgente / imprevisto (tema vermelho)',
    defaultHours: 24,
    data: {
      theme: 'red',
      badgeDate: 'AVISO URGENTE • HOJE',
      badgeStatus: 'FECHAMENTO TEMPORÁRIO',
      title: 'CLUBE',
      highlightWord: 'FECHADO',
      subtitle: 'SEM FUNCIONAMENTO HOJE',
      message:
        'Por motivos operacionais imprevistos, o Hunter Club não abrirá neste período. Caso você possua ingresso antecipado, entre em contato pelo nosso WhatsApp oficial para remarcação ou atendimento imediato.',
      showAgendaButton: true,
      agendaButtonText: 'VER PRÓXIMA AGENDA →',
      agendaUrl: '/agenda',
      showWhatsappButton: true,
      whatsappButtonText: 'ATENDIMENTO NO WHATSAPP',
      footerLine1: 'AVISO TEMPORÁRIO • HUNTER CLUB SÃO PAULO',
      footerLine2: 'RETORNO COMUNICADO NOS CANAIS OFICIAIS',
    },
  },
];

const QUICK_DURATIONS = [
  { label: '2 horas', hours: 2 },
  { label: '6 horas', hours: 6 },
  { label: '12 horas', hours: 12 },
  { label: '1 dia', hours: 24 },
  { label: '3 dias', hours: 72 },
  { label: '1 semana', hours: 168 },
  { label: '1 mês', hours: 720 },
];

function toDatetimeLocalValue(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalValue(val: string): string {
  if (!val) return '';
  const d = new Date(val);
  if (isNaN(d.getTime())) return '';
  return d.toISOString();
}

function formatBrDateTime(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleString('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function PDVRecadoConfig({ theme = 'dark' }: { theme?: 'light' | 'dark' }) {
  const isLight = theme === 'light';
  const [form, setForm] = useState<RecadoConfigState>(DEFAULT_RECADO);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const snap = await getDoc(doc(db, 'settings', 'home_config'));
        if (!active) return;
        if (snap.exists()) {
          const m = snap.data()?.maintenanceNotice;
          if (m && typeof m === 'object') {
            setForm((prev) => ({
              ...prev,
              ...m,
              theme: (m.theme === 'red' || m.theme === 'hunter' ? m.theme : 'amber'),
              enabled: Boolean(m.enabled),
              showAgendaButton: m.showAgendaButton !== false,
              showWhatsappButton: m.showWhatsappButton !== false,
            }));
          }
        }
      } catch (err) {
        console.error('Erro ao carregar configuração de recado:', err);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const liveStatus = useMemo(() => {
    if (!form.enabled) {
      return {
        label: 'DESATIVADO — Exibindo Evento do Dia normal',
        color: 'text-gray-400 border-white/15 bg-white/5',
      };
    }
    const now = Date.now();
    const startMs = form.startAt ? new Date(form.startAt).getTime() : null;
    const endMs = form.endAt ? new Date(form.endAt).getTime() : null;

    if (startMs && !isNaN(startMs) && now < startMs) {
      return {
        label: `AGENDADO — Entra no ar em ${formatBrDateTime(form.startAt)}`,
        color: 'text-amber-300 border-amber-500/40 bg-amber-500/10',
      };
    }
    if (endMs && !isNaN(endMs) && now > endMs) {
      return {
        label: `EXPIRADO em ${formatBrDateTime(form.endAt)} — Evento do Dia ativo novamente`,
        color: 'text-orange-300 border-orange-500/40 bg-orange-500/10',
      };
    }
    return {
      label: endMs
        ? `ATIVO NA HOME — Volta ao normal em ${formatBrDateTime(form.endAt)}`
        : 'ATIVO NA HOME — Sem data de término definida',
      color: 'text-emerald-300 border-emerald-500/40 bg-emerald-500/10',
    };
  }, [form.enabled, form.startAt, form.endAt]);

  const applyQuickDuration = (hours: number) => {
    const start = new Date();
    const end = new Date(start.getTime() + hours * 60 * 60 * 1000);
    setForm((prev) => ({
      ...prev,
      startAt: start.toISOString(),
      endAt: end.toISOString(),
      durationHours: hours,
      activatedAt: start.toISOString(),
    }));
  };

  const applyPreset = (preset: RecadoPreset) => {
    const start = new Date();
    const end = new Date(start.getTime() + preset.defaultHours * 60 * 60 * 1000);
    setForm((prev) => ({
      ...prev,
      ...preset.data,
      startAt: prev.startAt || start.toISOString(),
      endAt: prev.endAt || end.toISOString(),
      durationHours: preset.defaultHours,
    }));
  };

  const handleSave = async (overrideEnabled?: boolean) => {
    setSaving(true);
    setSavedFeedback(false);
    try {
      const nextEnabled = overrideEnabled !== undefined ? overrideEnabled : form.enabled;
      const nowIso = new Date().toISOString();
      const payload: RecadoConfigState = {
        ...form,
        enabled: nextEnabled,
        mode: 'always',
        activatedAt: nextEnabled ? form.activatedAt || nowIso : form.activatedAt || '',
      };

      await setDoc(
        doc(db, 'settings', 'home_config'),
        {
          maintenanceNotice: payload,
          updatedAt: Date.now(),
        },
        { merge: true }
      );

      setForm(payload);
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 3500);
    } catch (err: any) {
      console.error('Erro ao salvar recado:', err);
      alert('Erro ao salvar recado: ' + (err?.message || 'Tente novamente.'));
    } finally {
      setSaving(false);
    }
  };

  const inputClass = `w-full px-3 py-2.5 rounded-lg text-sm outline-none border transition-colors ${
    isLight
      ? 'bg-white border-slate-300 text-slate-900 focus:border-[#F50080]'
      : 'bg-[#111] border-white/15 text-white focus:border-[#F50080]'
  }`;

  const labelClass = `block text-[11px] font-oswald uppercase tracking-wider mb-1 ${
    isLight ? 'text-slate-600' : 'text-gray-400'
  }`;

  const cardClass = `p-5 rounded-xl border ${
    isLight ? 'bg-slate-50 border-slate-200 text-slate-900' : 'bg-[#0a0a0a] border-white/10 text-white'
  }`;

  if (loading) {
    return <div className="p-8 text-center text-gray-400 font-oswald uppercase">Carregando configuração de Recado...</div>;
  }

  const previewContainerClass =
    form.theme === 'red'
      ? 'bg-gradient-to-b from-[#140404] via-[#090202] to-[#050505] border-2 border-red-600/80'
      : form.theme === 'hunter'
        ? 'bg-gradient-to-b from-[#16081d] via-[#0b050f] to-[#050505] border-2 border-[#F50080]/80'
        : 'bg-gradient-to-b from-[#110c04] via-[#090704] to-[#050505] border-2 border-amber-500/80';

  return (
    <div className="space-y-6 font-barlow">
      {/* Cabeçalho + Switch Principal */}
      <div className={`${cardClass} flex flex-col lg:flex-row lg:items-center justify-between gap-4`}>
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <Megaphone size={24} weight="fill" className="text-[#F50080]" />
            <h3 className="font-oswald md:font-alfa font-bold text-xl uppercase tracking-wider text-[#F50080]">
              Recado / Comunicado na Página Inicial
            </h3>
          </div>
          <p className={`text-sm ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
            Quando ativado e dentro do período escolhido, substitui automaticamente a seção <strong>Evento do Dia</strong> na Home por este banner de aviso. Ao terminar o prazo, o Evento do Dia volta sozinho.
          </p>
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-md border text-xs font-oswald uppercase tracking-wider mt-1 ${liveStatus.color}`}>
            <WarningCircle size={15} weight="fill" />
            <span>{liveStatus.label}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleSave(!form.enabled)}
            disabled={saving}
            className={`px-5 py-3 rounded-lg font-oswald font-bold uppercase tracking-widest text-xs flex items-center gap-2 cursor-pointer transition-all border ${
              form.enabled
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400/50 shadow-[0_0_20px_rgba(16,185,129,0.3)]'
                : 'bg-white/5 hover:bg-white/10 text-gray-300 border-white/20'
            }`}
          >
            <Power size={18} weight="bold" />
            <span>{form.enabled ? 'Comunicado ATIVADO (Desativar)' : 'Ativar Comunicado Agora'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="px-6 py-3 rounded-lg bg-[#F50080] hover:bg-[#d60070] text-white font-oswald font-bold uppercase tracking-widest text-xs flex items-center gap-2 cursor-pointer shadow-[0_0_20px_rgba(245,0,128,0.3)] transition-all disabled:opacity-60"
          >
            {savedFeedback ? <CheckCircle size={18} weight="fill" /> : <FloppyDisk size={18} weight="bold" />}
            <span>{saving ? 'Salvando...' : savedFeedback ? 'Salvo com Sucesso!' : 'Salvar Recado'}</span>
          </button>
        </div>
      </div>

      {/* Modelos Pré-Prontos */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 mb-3">
          <Sparkle size={18} weight="fill" className="text-amber-400" />
          <h4 className="font-oswald uppercase tracking-wider text-sm font-bold text-amber-400">
            Modelos Pré-Prontos (Clique para preencher)
          </h4>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {RECADO_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => applyPreset(preset)}
              className={`p-3.5 rounded-lg border text-left transition-all cursor-pointer ${
                isLight
                  ? 'bg-white border-slate-200 hover:border-[#F50080]'
                  : 'bg-[#141414] border-white/10 hover:border-[#F50080]/70 hover:bg-[#1a1016]'
              }`}
            >
              <div className="font-oswald font-bold uppercase text-xs tracking-wider text-[#F50080] mb-1">
                {preset.label}
              </div>
              <div className={`text-xs leading-snug ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>
                {preset.shortDesc}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Período de Exibição */}
      <div className={cardClass}>
        <div className="flex items-center gap-2 mb-3">
          <Clock size={18} weight="fill" className="text-[#C084FC]" />
          <h4 className="font-oswald uppercase tracking-wider text-sm font-bold text-[#C084FC]">
            Período de Exibição (Retorno automático ao Evento do Dia)
          </h4>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {QUICK_DURATIONS.map((item) => (
            <button
              key={item.hours}
              type="button"
              onClick={() => applyQuickDuration(item.hours)}
              className={`px-3 py-1.5 rounded-md text-xs font-oswald uppercase tracking-wider border cursor-pointer transition-colors ${
                isLight
                  ? 'bg-white border-slate-300 text-slate-700 hover:border-[#F50080] hover:text-[#F50080]'
                  : 'bg-white/5 border-white/15 text-gray-200 hover:border-[#F50080] hover:bg-[#F50080]/15'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setForm((prev) => ({ ...prev, startAt: '', endAt: '' }))}
            className="px-3 py-1.5 rounded-md text-xs font-oswald uppercase tracking-wider border border-white/10 text-gray-400 hover:text-white cursor-pointer"
          >
            Sem prazo (manual)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Início da Exibição (Data e Hora)</label>
            <input
              type="datetime-local"
              value={toDatetimeLocalValue(form.startAt)}
              onChange={(e) => setForm((prev) => ({ ...prev, startAt: fromDatetimeLocalValue(e.target.value) }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Término da Exibição (Volta ao Evento do Dia automaticamente)</label>
            <input
              type="datetime-local"
              value={toDatetimeLocalValue(form.endAt)}
              onChange={(e) => setForm((prev) => ({ ...prev, endAt: fromDatetimeLocalValue(e.target.value) }))}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Editor Completo de Conteúdo */}
      <div className={cardClass}>
        <h4 className="font-oswald uppercase tracking-wider text-sm font-bold text-[#F50080] mb-4">
          Conteúdo, Visual e Botões do Banner
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelClass}>Tema Visual do Banner</label>
            <select
              value={form.theme}
              onChange={(e) => setForm((prev) => ({ ...prev, theme: e.target.value as 'amber' | 'red' | 'hunter' }))}
              className={inputClass}
            >
              <option value="amber">Âmbar (Aviso / Recesso / Manutenção)</option>
              <option value="red">Vermelho (Fechamento Urgente)</option>
              <option value="hunter">Rosa Hunter (Comunicado Especial)</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>Tag 1 (Ex: COMUNICADO • 23/12 A 02/01)</label>
            <input
              type="text"
              value={form.badgeDate}
              onChange={(e) => setForm((prev) => ({ ...prev, badgeDate: e.target.value }))}
              placeholder="COMUNICADO • 23/12 A 02/01"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Tag 2 (Ex: CLUBE EM RECESSO)</label>
            <input
              type="text"
              value={form.badgeStatus}
              onChange={(e) => setForm((prev) => ({ ...prev, badgeStatus: e.target.value }))}
              placeholder="CLUBE EM RECESSO"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelClass}>Título (Parte Branca)</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
              placeholder="CLUBE EM"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Palavra em Destaque (Colorida)</label>
            <input
              type="text"
              value={form.highlightWord}
              onChange={(e) => setForm((prev) => ({ ...prev, highlightWord: e.target.value }))}
              placeholder="RECESSO"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Subtítulo / Datas em Destaque</label>
            <input
              type="text"
              value={form.subtitle}
              onChange={(e) => setForm((prev) => ({ ...prev, subtitle: e.target.value }))}
              placeholder="23/12 A 02/01 — SEM EVENTOS"
              className={inputClass}
            />
          </div>
        </div>

        <div className="mb-4">
          <label className={labelClass}>Texto Secundário (Explicação do Comunicado)</label>
          <textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
            placeholder="Digite o recado completo que aparecerá para os clientes..."
            className={inputClass}
          />
        </div>

        {/* Botões */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 pt-3 border-t border-white/10">
          <div className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-oswald uppercase tracking-wider">
              <input
                type="checkbox"
                checked={form.showAgendaButton}
                onChange={(e) => setForm((prev) => ({ ...prev, showAgendaButton: e.target.checked }))}
                className="accent-[#F50080] w-4 h-4"
              />
              <span>Exibir Botão Principal</span>
            </label>
            <div>
              <label className={labelClass}>Texto do Botão Principal</label>
              <input
                type="text"
                value={form.agendaButtonText}
                onChange={(e) => setForm((prev) => ({ ...prev, agendaButtonText: e.target.value }))}
                placeholder="VER PRÓXIMA AGENDA →"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Link do Botão Principal (Ex: /agenda ou URL)</label>
              <input
                type="text"
                value={form.agendaUrl}
                onChange={(e) => setForm((prev) => ({ ...prev, agendaUrl: e.target.value }))}
                placeholder="/agenda"
                className={inputClass}
              />
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-oswald uppercase tracking-wider">
              <input
                type="checkbox"
                checked={form.showWhatsappButton}
                onChange={(e) => setForm((prev) => ({ ...prev, showWhatsappButton: e.target.checked }))}
                className="accent-[#F50080] w-4 h-4"
              />
              <span>Exibir Botão WhatsApp / Canal</span>
            </label>
            <div>
              <label className={labelClass}>Texto do Botão WhatsApp</label>
              <input
                type="text"
                value={form.whatsappButtonText}
                onChange={(e) => setForm((prev) => ({ ...prev, whatsappButtonText: e.target.value }))}
                placeholder="CANAL / WHATSAPP OFICIAL"
                className={inputClass}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className={labelClass}>Número WhatsApp</label>
                <input
                  type="text"
                  value={form.whatsappNumber}
                  onChange={(e) => setForm((prev) => ({ ...prev, whatsappNumber: e.target.value }))}
                  placeholder="+5511921858990"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Ou Link Direto (Grupo/Canal)</label>
                <input
                  type="text"
                  value={form.whatsappUrl}
                  onChange={(e) => setForm((prev) => ({ ...prev, whatsappUrl: e.target.value }))}
                  placeholder="https://chat.whatsapp.com/..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Rodapé */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-white/10">
          <div>
            <label className={labelClass}>Rodapé — Linha 1</label>
            <input
              type="text"
              value={form.footerLine1}
              onChange={(e) => setForm((prev) => ({ ...prev, footerLine1: e.target.value }))}
              placeholder="SEM PROGRAMAÇÃO DE 23/12 A 02/01"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Rodapé — Linha 2</label>
            <input
              type="text"
              value={form.footerLine2}
              onChange={(e) => setForm((prev) => ({ ...prev, footerLine2: e.target.value }))}
              placeholder="ACOMPANHE A RETOMADA NOS CANAIS OFICIAIS DE WHATSAPP"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Prévia ao Vivo */}
      <div className={cardClass}>
        <h4 className="font-oswald uppercase tracking-wider text-sm font-bold text-gray-300 mb-4">
          Prévia ao Vivo (Como aparecerá no lugar do Evento do Dia)
        </h4>
        <div
          className={`w-full rounded-[14px] overflow-hidden relative flex flex-col items-center text-center p-8 sm:p-12 md:p-16 min-h-[380px] justify-center ${previewContainerClass}`}
        >
          <MaintenanceNoticeBox
            theme={form.theme}
            badgeDate={form.badgeDate}
            badgeStatus={form.badgeStatus}
            title={form.title}
            highlightWord={form.highlightWord}
            subtitle={form.subtitle}
            message={form.message}
            showAgendaButton={form.showAgendaButton}
            agendaButtonText={form.agendaButtonText}
            agendaUrl={form.agendaUrl}
            showWhatsappButton={form.showWhatsappButton}
            whatsappButtonText={form.whatsappButtonText}
            whatsappNumber={form.whatsappNumber}
            whatsappUrl={form.whatsappUrl}
            footerLine1={form.footerLine1}
            footerLine2={form.footerLine2}
          />
        </div>
      </div>
    </div>
  );
}
