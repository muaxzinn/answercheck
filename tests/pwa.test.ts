import { describe, expect, it } from 'vitest';
import {
  PWA_DISMISS_COOLDOWN_MS,
  shouldShowPwaPrompt,
} from '@/lib/pwa/install-prompt';

describe('PWA Install Prompt 7-Day Cooldown', () => {
  const baseNow = 1_750_000_000_000;

  it('shows prompt on first visit when not installed', () => {
    expect(
      shouldShowPwaPrompt({
        isStandalone: false,
        dismissedAtMs: null,
        nowMs: baseNow,
      })
    ).toBe(true);
  });

  it('never shows prompt when already running as installed standalone PWA', () => {
    expect(
      shouldShowPwaPrompt({
        isStandalone: true,
        dismissedAtMs: null,
        nowMs: baseNow,
      })
    ).toBe(false);
  });

  it('stays hidden for the entire 7-day cooldown after dismissal', () => {
    const dismissedAt = baseNow;
    expect(
      shouldShowPwaPrompt({
        isStandalone: false,
        dismissedAtMs: dismissedAt,
        nowMs: dismissedAt + PWA_DISMISS_COOLDOWN_MS - 1000, // 6d 23h 59m 59s later
      })
    ).toBe(false);
  });

  it('re-appears automatically after 7 days (1 week) have elapsed', () => {
    const dismissedAt = baseNow;
    expect(
      shouldShowPwaPrompt({
        isStandalone: false,
        dismissedAtMs: dismissedAt,
        nowMs: dismissedAt + PWA_DISMISS_COOLDOWN_MS, // exactly 7 days later
      })
    ).toBe(true);
  });
});
