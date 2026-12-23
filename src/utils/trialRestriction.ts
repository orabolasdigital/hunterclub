export const TRIAL_LIMIT_SECONDS = 5 * 60; // 5 minutos
export const CONTRACT_WHATSAPP_NUMBER = "5511980295452";
export const TRIAL_OWNERS = ["adino", "wagner"] as const;
export const TRIAL_BLOCKED_EVENT = "hunter-trial-blocked-write";
export const TRIAL_READONLY_ERROR_CODE = "TRIAL_READONLY_BLOCKED";

export function normalizeTrialKey(val?: string | null): string {
  return String(val || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function getActiveTrialOwner(
  username?: string | null,
  displayName?: string | null
): string | null {
  const rawUser =
    username ??
    (typeof window !== "undefined"
      ? sessionStorage.getItem("adminUsername") || localStorage.getItem("adminUsername") || ""
      : "");
  const rawName =
    displayName ??
    (typeof window !== "undefined"
      ? sessionStorage.getItem("adminDisplayName") || ""
      : "");

  const uKey = normalizeTrialKey(rawUser);
  const nKey = normalizeTrialKey(rawName);

  if (!uKey && !nKey) {
    return null;
  }

  // Apenas o login SUPORTE (orabolasdigital) tem acesso irrestrito
  if (
    uKey === "suporte" ||
    uKey === "orabolasdigital" ||
    nKey === "suporte" ||
    nKey === "orabolasdigital"
  ) {
    return null;
  }

  // Qualquer outro login entra automaticamente em modo degustação (5 min + somente leitura)
  return uKey || nKey;
}

export function isTrialReadOnlyUser(
  username?: string | null,
  displayName?: string | null
): boolean {
  return getActiveTrialOwner(username, displayName) !== null;
}

export function triggerTrialContractModal(reason?: string): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(
      new CustomEvent(TRIAL_BLOCKED_EVENT, {
        detail: { reason: reason || "" },
      })
    );
  } catch {
    // ignore
  }
}

export function isTrialReadOnlyError(err: unknown): boolean {
  const msg = String((err as any)?.message || (err as any)?.code || err || "");
  return msg.includes(TRIAL_READONLY_ERROR_CODE);
}
