import React, { useEffect, useMemo, useState } from "react";
import { Crown, Eye, SignOut, Timer, WhatsappLogo } from "@phosphor-icons/react";
import {
  CONTRACT_WHATSAPP_NUMBER,
  TRIAL_LIMIT_SECONDS,
  getActiveTrialOwner,
} from "../../utils/trialRestriction";

const formatClock = (seconds: number) => {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

interface TrialDegustacaoGuardProps {
  username?: string | null;
  displayName?: string | null;
  activeTab?: string | null;
  onLogout?: () => void;
}

export function TrialDegustacaoGuard({
  username,
  displayName,
  onLogout,
}: TrialDegustacaoGuardProps) {
  const activeIdentifier = useMemo(
    () => getActiveTrialOwner(username, displayName),
    [username, displayName]
  );

  const storageKey = activeIdentifier ? `hunter_trial_5min_v2_${activeIdentifier}` : "";

  const [usedSeconds, setUsedSeconds] = useState<number>(() => {
    if (!storageKey || typeof window === "undefined") return 0;
    try {
      const saved = parseInt(sessionStorage.getItem(storageKey) || "0", 10);
      return Number.isFinite(saved) && saved >= 0 && saved < TRIAL_LIMIT_SECONDS ? saved : 0;
    } catch {
      return 0;
    }
  });

  const [showFiveMinuteModal, setShowFiveMinuteModal] = useState(false);

  // Cronômetro único de 5 minutos: o popup de contratação SÓ aparece quando o cronômetro chega em 00:00.
  // Nenhum clique em módulos, boxes, abas ou telas (incluindo Caixa, Armário, Comanda, Fechamento no PDV) dispara popup antes dos 5 minutos.
  useEffect(() => {
    if (!activeIdentifier || !storageKey) {
      setUsedSeconds(0);
      setShowFiveMinuteModal(false);
      return;
    }

    const interval = window.setInterval(() => {
      if (showFiveMinuteModal) return;

      setUsedSeconds((prev) => {
        const next = prev + 1;
        if (next >= TRIAL_LIMIT_SECONDS) {
          try {
            sessionStorage.setItem(storageKey, String(TRIAL_LIMIT_SECONDS));
          } catch {
            // ignore storage quota errors
          }
          setShowFiveMinuteModal(true);
          return TRIAL_LIMIT_SECONDS;
        }
        try {
          sessionStorage.setItem(storageKey, String(next));
        } catch {
          // ignore storage quota errors
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [activeIdentifier, storageKey, showFiveMinuteModal]);

  // Bloqueia silenciosamente apenas upload de arquivo local (sem exibir popup);
  // gravações no banco já são bloqueadas silenciosamente na camada de dados (pdvDb / adminApi / server).
  useEffect(() => {
    if (!activeIdentifier) return;

    const handleChangeCapture = (e: Event) => {
      const target = e.target as HTMLInputElement | null;
      if (!target || target.closest("[data-trial-allow='true']")) return;
      if (target.type === "file") {
        e.preventDefault();
        e.stopPropagation();
        target.value = "";
      }
    };

    document.addEventListener("change", handleChangeCapture, true);
    return () => {
      document.removeEventListener("change", handleChangeCapture, true);
    };
  }, [activeIdentifier]);

  if (!activeIdentifier) {
    return null;
  }

  const remainingSeconds = Math.max(0, TRIAL_LIMIT_SECONDS - usedSeconds);
  const ownerDisplay =
    displayName?.trim() ||
    (activeIdentifier === "wagner"
      ? "Wagner"
      : activeIdentifier === "adino"
        ? "Ádino"
        : activeIdentifier.charAt(0).toUpperCase() + activeIdentifier.slice(1));

  const whatsappContractUrl = `https://wa.me/${CONTRACT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Olá! Sou ${ownerDisplay} do Hunter Club. Estava visualizando o Painel de Controles e quero contratar os módulos!`
  )}`;

  const handleContinueViewingAfter5Min = () => {
    setShowFiveMinuteModal(false);
    setUsedSeconds(0);
    if (storageKey) {
      try {
        sessionStorage.setItem(storageKey, "0");
      } catch {
        // ignore
      }
    }
  };

  const handleExit = () => {
    if (storageKey) {
      try {
        sessionStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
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
      {/* Cronômetro discreto de visualização (5 minutos) */}
      {!showFiveMinuteModal && (
        <div
          data-trial-allow="true"
          className="fixed bottom-4 left-4 z-[99990] flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#0d080c]/95 border border-[#F50080]/50 shadow-[0_8px_28px_rgba(0,0,0,0.65)] backdrop-blur-md select-none"
          title="Modo visualização (somente leitura — contrate os módulos para gravar ou alterar)"
        >
          <Timer size={18} weight="bold" data-icon-keep="true" className="text-[#F50080] no-icon-grad shrink-0" />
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
            href={whatsappContractUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1 px-2.5 py-1 rounded bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] text-white font-oswald font-bold text-[10px] uppercase tracking-widest hover:brightness-110 transition-all no-neon"
          >
            Contratar
          </a>
        </div>
      )}

      {/* Único popup de contratação: exibido SOMENTE após completar os 5 minutos do cronômetro */}
      {showFiveMinuteModal && (
        <div
          data-trial-allow="true"
          className="fixed inset-0 z-[999999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn"
        >
          <div className="w-full max-w-lg rounded-lg bg-[#0b070a] border border-[#F50080]/60 shadow-[0_0_50px_rgba(245,0,128,0.28)] overflow-hidden">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7]" />

            <div className="p-7 sm:p-9 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-[#C084FC]/20 via-[#F50080]/20 to-[#A855F7]/25 border border-[#F50080]/50 flex items-center justify-center mb-5">
                <Crown size={34} weight="fill" data-icon-keep="true" className="text-[#F50080] no-icon-grad" />
              </div>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#F50080]/15 border border-[#F50080]/40 text-[#C084FC] font-oswald text-[11px] font-bold uppercase tracking-[0.2em] mb-3">
                <Timer size={13} weight="bold" data-icon-keep="true" className="text-[#F50080] no-icon-grad" />
                5 Minutos de Visualização
              </span>

              <h2 className="font-oswald md:font-alfa font-bold text-2xl sm:text-3xl uppercase tracking-wide bg-gradient-to-r from-[#C084FC] via-[#F50080] to-[#A855F7] bg-clip-text text-transparent mb-3">
                Contrate os Módulos
              </h2>

              <p className="font-barlow text-gray-300 text-sm sm:text-base leading-relaxed max-w-md mb-6">
                Olá, <strong className="text-white">{ownerDisplay}</strong>! Você completou{" "}
                <strong className="text-white">5 minutos no modo visualização</strong>. Para liberar gravações e alterações no sistema, contrate os módulos pelo WhatsApp — ou clique abaixo para continuar visualizando normalmente.
              </p>

              <div className="w-full flex flex-col gap-3">
                <a
                  data-trial-allow="true"
                  href={whatsappContractUrl}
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
                  onClick={handleContinueViewingAfter5Min}
                  className="w-full py-3 px-6 rounded-lg bg-white/5 hover:bg-white/10 border border-white/15 text-gray-200 hover:text-white font-oswald font-bold uppercase tracking-widest text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer no-neon"
                >
                  <Eye size={16} weight="bold" data-icon-keep="true" className="text-gray-200 no-icon-grad" />
                  <span>Continuar Visualizando</span>
                </button>

                <button
                  data-trial-allow="true"
                  type="button"
                  onClick={handleExit}
                  className="w-full py-2 px-4 text-gray-500 hover:text-gray-300 font-oswald uppercase tracking-widest text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer no-neon"
                >
                  <SignOut size={14} weight="bold" data-icon-keep="true" className="no-icon-grad" />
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
