// Pure 7-Day Cooldown Logic for AnswerCheck PWA Install Recommendation

export const PWA_DISMISS_STORAGE_KEY = 'answercheck_pwa_dismissed_at';
export const PWA_DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000; // 7 days (1 week)

export interface PwaPromptVisibilityInput {
  isStandalone: boolean;
  dismissedAtMs: number | null;
  nowMs?: number;
}

/**
 * Returns true if the install recommendation banner should be shown:
 * - Never shown if already running in standalone/installed PWA mode.
 * - Hidden for 7 full days after the user dismisses it.
 * - Re-appears automatically once 7 days (1 week) have passed.
 */
export function shouldShowPwaPrompt({
  isStandalone,
  dismissedAtMs,
  nowMs = Date.now(),
}: PwaPromptVisibilityInput): boolean {
  if (isStandalone) return false;
  if (dismissedAtMs === null || !Number.isFinite(dismissedAtMs)) return true;
  return nowMs - dismissedAtMs >= PWA_DISMISS_COOLDOWN_MS;
}

export function readPwaDismissedAt(): number | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(PWA_DISMISS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
  } catch {
    return null;
  }
}

export function recordPwaDismissal(nowMs = Date.now()): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PWA_DISMISS_STORAGE_KEY, String(nowMs));
  } catch {
    // Ignore private-mode storage errors
  }
}

export function detectIsStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches ?? false;
  const iosStandalone = Boolean(
    (window.navigator as Navigator & { standalone?: boolean }).standalone
  );
  return mq || iosStandalone;
}

export function detectIsIosOrIpadOs(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const platform = window.navigator.platform || '';
  const maxTouchPoints = window.navigator.maxTouchPoints || 0;
  return /iPhone|iPad|iPod/i.test(ua) || (platform === 'MacIntel' && maxTouchPoints > 1);
}
