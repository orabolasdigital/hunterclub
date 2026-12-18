import React, { useEffect, useMemo, useRef, useState } from "react";
import { Crown, Eye, LockKey, SignOut, Timer, WhatsappLogo } from "@phosphor-icons/react";
import {
  CONTRACT_WHATSAPP_NUMBER,
  TRIAL_BLOCKED_EVENT,
  TRIAL_LIMIT_SECONDS,
  getActiveTrialOwner,
  normalizeTrialKey,
} from "../../utils/trialRestriction";

const getTodayDateKey = (): string => {
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Sao_Paulo",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === "year")?.value || "2026";
    const m = parts.find((p) => p.type === "month")?.value || "01";
    const d = parts.find((p) => p.type === "day")?.value || "01";
    return `${y}-${m}-${d}`;
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
};

const formatClock = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const SAFE_BUTTON_TERMS = [
  "sair",
  "voltar",
  "retornar",
  "fechar",
  "cancelar",
  "continuar visualizando",
  "contrate",
  "contratar",
  "whatsapp",
  "buscar",
  "pesquisar",
  "filtrar",
  "todos",
  "ver ",
  "visualizar",
  "detalhes",
  "imprimir",
  "exportar",
  "baixar pdf",
  "entrar",
  "login",
];

const WRITE_ACTION_TERMS = [
  "salvar",
  "gravar",
  "excluir",
  "deletar",
  "remover",
  "apagar",
  "duplicar",
  "adicionar",
  "criar",
  "novo ",
  "nova ",
  "cadastrar",
  "publicar",
  "sincronizar",
  "confirmar",
  "aplicar",
  "abrir caixa",
  "fechar caixa",
  "lancar",
  "finalizar",
  "desativar",
  "ativar",
  "resetar",
  "zerar",
  "importar",
  "restaurar",
  "enviar teste",
  "disparar",
  "atualizar",
  "concluir",
  "registrar",
  "limpar",
  "vincular",
  "desvincular",
  "habilitar",
  "desabilitar",
  "upload",
  "substituir",
];

function isBlockedActionButton(btn: HTMLElement): boolean {
  if (btn.closest("[data-trial-allow='true']")) return false;
  if (btn.getAttribute("data-trial-allow") === "true") return false;

  const text = normalizeTrialKey(
    `${btn.textContent || ""} ${btn.getAttribute("title") || ""} ${btn.getAttribute("aria-label") || ""}`
  );
  if (!text) return false;

  if (SAFE_BUTTON_TERMS.some((safe) => text === safe || text.startsWith(safe))) {
    return false;
  }

  if ((btn as HTMLButtonElement).type === "submit") {
    return true;
  }

  return WRITE_ACTION_TERMS.some((term) => text.includes(term));
}

interface TrialDegustacaoGuardProps {
  username?: string | null;
  displayName?: string | null;
  activeTab?: string | null;
  onLogout?: () => void;
}

const TAB_POPUP_DELAY_MS = 5000;

export function TrialDegustacaoGuard({
  username,
  displayName,
  activeTab,
  onLogout,
}: TrialDegustacaoGuardProps) {
  const activeIdentifier = useMemo(
    () => getActiveTrialOwner(username, displayName),
    [username, displayName]
  );

  const [todayKey, setTodayKey] = useState<string>(getTodayDateKey);
  const [showWriteBlockedModal, setShowWriteBlockedModal] = useState(false);
  const tabEnteredAtRef = useRef<number>(0);

  const [usedSeconds, setUsedSeconds] = useState<number>(() => {
    if (!activeIdentifier || typeof window === "undefined") return 0;
    try {
      const saved = parseInt(
        localStorage.getItem(`soho_trial_5min_${activeIdentifier}_${getTodayDateKey()}`) || "0",
        10
      );
      return Number.isFinite(saved) && saved >= 0 ? saved : 0;
    } catch {
      return 0;
    }
  });

  // Cronômetro de 5 minutos
  useEffect(() => {
    if (!activeIdentifier) {
      setUsedSeconds(0);
      setShowWriteBlockedModal(false);
      return;
    }

    const key = `soho_trial_5min_${activeIdentifier}_${todayKey}`;
    try {
      const saved = parseInt(localStorage.getItem(key) || "0", 10);
      setUsedSeconds(Number.isFinite(saved) && saved >= 0 ? saved : 0);
    } catch {
      setUsedSeconds(0);
    }

    const interval = window.setInterval(() => {
      const currentDay = getTodayDateKey();
      if (currentDay !== todayKey) {
        setTodayKey(currentDay);
        setUsedSeconds(0);
        return;
      }

      setUsedSeconds((prev) => {
        const next = Math.min(TRIAL_LIMIT_SECONDS, prev + 1);
        try {
          localStorage.setItem(key, String(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeIdentifier, todayKey]);

  // Ao acessar qualquer guia/módulo: libera a visualização imediata e exibe o popup de contratação após 5 segundos
  useEffect(() => {
    if (!activeIdentifier || !activeTab) {
      setShowWriteBlockedModal(false);
      return;
    }

    tabEnteredAtRef.current = Date.now();
    setShowWriteBlockedModal(false);

    const timer = window.setTimeout(() => {
      setShowWriteBlockedModal(true);
    }, TAB_POPUP_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [activeIdentifier, activeTab]);

  // Intercepta qualquer tentativa de modificação (eventos da camada de dados + submit + botões de ação)
  useEffect(() => {
    if (!activeIdentifier) return;

    const handleBlockedWriteEvent = () => {
      // Não interrompe imediatamente nos primeiros 5 segundos ao entrar numa guia (ex.: seeds automáticos em segundo plano)
      if (Date.now() - tabEnteredAtRef.current < TAB_POPUP_DELAY_MS) {
        return;
      }
      setShowWriteBlockedModal(true);
    };

    const handleSubmitCapture = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-trial-allow='true']")) return;
      e.preventDefault();
      e.stopPropagation();
      setShowWriteBlockedModal(true);
    };

    const handleClickCapture = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest("[data-trial-allow='true']")) return;
      const btn = target.closest("button, [role='button'], input[type='submit']") as HTMLElement | null;
      if (!btn) return;
      if (isBlockedActionButton(btn)) {
        e.preventDefault();
        e.stopPropagation();
        setShowWriteBlockedModal(true);
      }
    };

    const handleChangeCapture = (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      if (!target || target.closest("[data-trial-allow='true']")) return;
      if (target.type === "file") {
        e.preventDefault();
        e.stopPropagation();
        target.value = "";
        setShowWriteBlockedModal(true);
      }
    };

    window.addEventListener(TRIAL_BLOCKED_EVENT, handleBlockedWriteEvent);
    document.addEventListener("submit", handleSubmitCapture, true);
    document.addEventListener("click", handleClickCapture, true);
    document.addEventListener("change", handleChangeCapture, true);

    return () => {
      window.removeEventListener(TRIAL_BLOCKED_EVENT, handleBlockedWriteEvent);
      document.removeEventListener("submit", handleSubmitCapture, true);
      document.removeEventListener("click", handleClickCapture, true);
      document.removeEventListener("change", handleChangeCapture, true);
    };
  }, [activeIdentifier]);

  if (!activeIdentifier) {
    return null;
  }

  const remainingSeconds = Math.max(0, TRIAL_LIMIT_SECONDS - usedSeconds);
  const isExpired = remainingSeconds <= 0;
  const ownerDisplay =
    displayName?.trim() ||
    (activeIdentifier === "wagner"
      ? "Wagner"
      : activeIdentifier === "adino"
        ? "Ádino"
        : activeIdentifier.charAt(0).toUpperCase() + activeIdentifier.slice(1));
  const whatsappExpiredUrl = `https://wa.me/${CONTRACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Olá! Sou ${ownerDisplay} do Hunter Club. Meu tempo de 5 minutos no Painel de Controles acabou e quero contratar os módulos!`
  )}`;
  const whatsappEditUrl = `https://wa.me/${CONTRACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Olá! Sou ${ownerDisplay} do Hunter Club. Quero contratar os módulos do Painel de Controles para liberar edições e alterações no sistema!`
  )}`;

  const handleExit = () => {
    if (onLogout) {
      onLogout();
      return;
    }
    try {
      sessionStorage.removeItem("adminAuth");
      sessionStorage.removeItem("adminUsername");
      sessionStorage.removeItem("adminDisplayName");
      sessionStorage.removeItem("adminPassword");
      sessionStorage.removeItem("adminPdvFlow");
      window.dispatchEvent(new Event("adminAuthChange"));
    } catch {
      // ignore
    }
    window.location.href = "/painel";
  };

  return (
    <>
      {/* Indicador discreto do tempo de visualização restante (até 5 minutos) */}
      {!isExpired && (
        <div
          data-trial-allow="true"
          className="fixed bottom-4 left-4 z-[99990] flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#0d080c]/95 border border-[#F50080]/50 shadow-[0_8px_28px_rgba(0,0,0,0.65)] backdrop-blur-md select-none"
          title="Modo visualização (até 5 minutos — contrate os módulos para editar)"
        >
          <Timer size={18} weight="bold" data-icon-keep="true" className="text-[#C084FC] no-icon-grad shrink-0" />
          <div className="flex items-center gap-2 text-xs font-oswald uppercase tracking-wider">
            <span className="text-gray-300">Visualização:</span>
            <span
              className={`font-mono font-bold text-sm ${
                remainingSeconds <= 60 ? "text-[#F50080] animate-pulse" : "text-white"
              }`}
            >
              {formatClock(remainingSeconds)}
            </span>
          </div>
          <a
            data-trial-allow="true"
            href={whatsappEditUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 px-2.5 py-1 rounded bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] text-white font-oswald font-bold text-[10px] uppercase tracking-widest hover:brightness-110 transition-all no-neon"
          >
            Contratar
          </a>
        </div>
      )}

      {/* Popup ao tentar qualquer modificação (enquanto dentro dos 5 minutos) */}
      {!isExpired && showWriteBlockedModal && (
        <div
          data-trial-allow="true"
          className="fixed inset-0 z-[999998] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div className="w-full max-w-lg rounded-lg bg-[#0b070a] border border-[#F50080]/60 shadow-[0_0_50px_rgba(245, 0, 128,0.28)] overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7]" />

            <div className="p-7 sm:p-9 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#C084FC]/20 via-[#F50080]/20 to-[#A855F7]/25 border border-[#F50080]/50 flex items-center justify-center mb-5">
                <LockKey size={34} weight="fill" data-icon-keep="true" className="text-[#C084FC] no-icon-grad" />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#F50080]/15 border border-[#F50080]/40 text-[#C084FC] font-oswald text-[11px] font-bold uppercase tracking-[0.2em] mb-3">
                <LockKey size={13} weight="bold" data-icon-keep="true" className="text-[#C084FC] no-icon-grad" />
                Módulo Não Contratado
              </span>

              <h2 className="font-oswald md:font-alfa font-bold text-2xl sm:text-3xl uppercase tracking-wide bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent mb-3">
                Contrate o Módulo para Editar
              </h2>

              <p className="font-barlow text-gray-300 text-sm sm:text-base leading-relaxed max-w-md mb-6">
                Olá, <strong className="text-white">{ownerDisplay}</strong>! Seu acesso está liberado apenas para{" "}
                <strong className="text-white">visualização</strong>. Para realizar alterações, salvar ou gerenciar os módulos do Painel de Controles, entre em contato pelo WhatsApp e contrate o módulo.
              </p>

              <div className="w-full flex flex-col gap-3">
                <a
                  data-trial-allow="true"
                  href={whatsappEditUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 rounded-lg bg-[#25D366] hover:bg-[#20bd5c] text-white font-oswald font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2.5 shadow-[0_6px_24px_rgba(37,211,102,0.35)] transition-all cursor-pointer no-neon"
                >
                  <WhatsappLogo size={22} weight="fill" color="#FFFFFF" data-icon-keep="true" className="text-white no-icon-grad shrink-0" />
                  <span>Contratar Módulo pelo WhatsApp</span>
                </a>

                <button
                  data-trial-allow="true"
                  type="button"
                  onClick={() => setShowWriteBlockedModal(false)}
                  className="w-full py-3 px-6 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-gray-300 hover:text-white font-oswald font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer no-neon"
                >
                  <Eye size={16} weight="bold" data-icon-keep="true" className="text-gray-300 no-icon-grad" />
                  <span>Continuar Visualizando</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Popup bloqueante após 5 minutos logado */}
      {isExpired && (
        <div
          data-trial-allow="true"
          className="fixed inset-0 z-[999999] bg-black/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div className="w-full max-w-lg rounded-lg bg-[#0b070a] border border-[#F50080]/60 shadow-[0_0_50px_rgba(245, 0, 128,0.28)] overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7]" />

            <div className="p-7 sm:p-9 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#C084FC]/20 via-[#F50080]/20 to-[#A855F7]/25 border border-[#F50080]/50 flex items-center justify-center mb-5">
                <Crown size={34} weight="fill" data-icon-keep="true" className="text-[#C084FC] no-icon-grad" />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#F50080]/15 border border-[#F50080]/40 text-[#C084FC] font-oswald text-[11px] font-bold uppercase tracking-[0.2em] mb-3">
                <LockKey size={13} weight="bold" data-icon-keep="true" className="text-[#C084FC] no-icon-grad" />
                Tempo de Acesso Encerrado
              </span>

              <h2 className="font-oswald md:font-alfa font-bold text-2xl sm:text-3xl uppercase tracking-wide bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent mb-3">
                Contrate os Módulos
              </h2>

              <p className="font-barlow text-gray-300 text-sm sm:text-base leading-relaxed max-w-md mb-6">
                Olá, <strong className="text-white">{ownerDisplay}</strong>! Seu limite de{" "}
                <strong className="text-white">5 minutos logado</strong> no Painel de Controles foi atingido.
                Para contratar os módulos e liberar o acesso completo com edições ilimitadas, entre em contato pelo WhatsApp.
              </p>

              <div className="w-full flex flex-col gap-3">
                <a
                  data-trial-allow="true"
                  href={whatsappExpiredUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-6 rounded-lg bg-[#25D366] hover:bg-[#20bd5c] text-white font-oswald font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2.5 shadow-[0_6px_24px_rgba(37,211,102,0.35)] transition-all cursor-pointer no-neon"
                >
                  <WhatsappLogo size={22} weight="fill" color="#FFFFFF" data-icon-keep="true" className="text-white no-icon-grad shrink-0" />
                  <span>Contratar Módulos pelo WhatsApp</span>
                </a>

                <button
                  data-trial-allow="true"
                  type="button"
                  onClick={handleExit}
                  className="w-full py-3 px-6 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-gray-300 hover:text-white font-oswald font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer no-neon"
                >
                  <SignOut size={16} weight="bold" data-icon-keep="true" className="text-gray-300 no-icon-grad" />
                  <span>Sair da Conta</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
