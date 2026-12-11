'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  CheckCircle2,
  Hand,
  Lock,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import {
  clampSpotlightRect,
  computeCoachCardLayout,
  type RectBox,
} from '@/lib/onboarding/positioning';
import { CONTEXT_TOURS, type TourStep } from '@/lib/onboarding/tours';

export type { TourStep };
export const HOME_TOUR_STEPS = CONTEXT_TOURS.home;

export interface AutoPilotVisual {
  targetSelector: string;
  message: string;
  stepNum: number;
  totalAutoSteps: number;
}

interface InteractiveTourProps {
  open: boolean;
  steps?: TourStep[];
  /** Controlled single-step mode (used by the full Sandbox Mission state machine) */
  controlledStep?: TourStep | null;
  controlledProgress?: string;
  controlledStepNum?: number;
  controlledTotalSteps?: number;
  onControlledNext?: () => void;
  /** Animated virtual pointer during automated demo filling */
  autoPilot?: AutoPilotVisual | null;
  /** If true, hides Skip/Close and blocks Escape so first-time users complete every step */
  mandatory?: boolean;
  /** Optional prominent CTA (e.g. launch Sandbox Mission from Home Tour) */
  secondaryAction?: { label: string; onClick: () => void } | null;
  closeLabel?: string;
  onClose: () => void;
  onComplete: () => void;
}

function findVisibleElement(selector?: string, fallbackSelector?: string): HTMLElement | null {
  const candidates = [selector, fallbackSelector].filter(Boolean) as string[];
  for (const sel of candidates) {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) return el;
  }
  return null;
}

export function InteractiveTour({
  open,
  steps = [],
  controlledStep,
  controlledProgress,
  controlledStepNum,
  controlledTotalSteps,
  onControlledNext,
  autoPilot,
  mandatory = false,
  secondaryAction,
  closeLabel = 'ข้ามทัวร์',
  onClose,
  onComplete,
}: InteractiveTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<RectBox | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [viewport, setViewport] = useState<{ w: number; h: number }>({ w: 390, h: 844 });
  const [cardHeight, setCardHeight] = useState<number>(280);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const isControlled = Boolean(controlledStep);
  const currentStep = isControlled ? controlledStep! : steps[stepIndex];

  const handleNext = useCallback(() => {
    if (isControlled) {
      onControlledNext?.();
      return;
    }
    if (stepIndex + 1 >= steps.length) {
      onComplete();
    } else {
      setStepIndex((i) => i + 1);
    }
  }, [isControlled, onControlledNext, stepIndex, steps.length, onComplete]);

  useEffect(() => {
    if (open && !isControlled) {
      setStepIndex(0);
    }
  }, [open, steps, isControlled]);

  // Measure real Coach Card height dynamically via ResizeObserver so it NEVER clips or overlaps
  useEffect(() => {
    if (!open) return;
    const node = cardRef.current;
    if (!node) return;
    const measure = () => {
      const h = node.getBoundingClientRect().height;
      if (h > 40) setCardHeight(Math.ceil(h));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(node);
    return () => ro.disconnect();
  }, [open, currentStep, autoPilot, secondaryAction]);

  // Continuously track target element rect during smooth scroll, resize, and DOM updates
  useEffect(() => {
    if (!open || !currentStep) return;

    const targetSelector = autoPilot?.targetSelector || currentStep.selector;
    const fallbackSelector = autoPilot ? undefined : currentStep.fallbackSelector;

    const updateMeasurements = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      setViewport((prev) => (prev.w === vw && prev.h === vh ? prev : { w: vw, h: vh }));

      const el = findVisibleElement(targetSelector, fallbackSelector);
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      const clamped = clampSpotlightRect(
        { top: r.top, left: r.left, width: r.width, height: r.height },
        vw,
        vh,
        autoPilot ? 4 : 6
      );
      setRect(clamped);
      if (autoPilot) {
        setPointerPos({
          x: Math.max(20, Math.min(vw - 20, r.left + r.width / 2)),
          y: Math.max(20, Math.min(vh - 20, r.top + r.height / 2)),
        });
      }
    };

    const el = findVisibleElement(targetSelector, fallbackSelector);
    if (el) {
      const r = el.getBoundingClientRect();
      const needsScroll = r.top < 72 || r.bottom > window.innerHeight - 96;
      if (needsScroll) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      }
    }

    // Track smoothly with rAF for 700ms while scrollIntoView settles
    let rafId = 0;
    const startTs = performance.now();
    const tick = (now: number) => {
      updateMeasurements();
      if (now - startTs < 700) {
        rafId = window.requestAnimationFrame(tick);
      }
    };
    rafId = window.requestAnimationFrame(tick);

    // Also keep synced on resize, scroll, or DOM layout shifts
    const interval = window.setInterval(updateMeasurements, 450);
    let ro: ResizeObserver | null = null;
    if (el && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(updateMeasurements);
      ro.observe(el);
    }

    const onTargetClick = () => {
      if (!isControlled && currentStep.advanceOnTargetClick) {
        window.setTimeout(() => {
          if (stepIndex + 1 >= steps.length) {
            onComplete();
          } else {
            setStepIndex((i) => i + 1);
          }
        }, 220);
      }
    };

    if (el && !isControlled) {
      el.addEventListener('click', onTargetClick, { capture: false });
    }
    window.addEventListener('resize', updateMeasurements);
    window.addEventListener('scroll', updateMeasurements, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(interval);
      ro?.disconnect();
      if (el && !isControlled) {
        el.removeEventListener('click', onTargetClick);
      }
      window.removeEventListener('resize', updateMeasurements);
      window.removeEventListener('scroll', updateMeasurements, true);
    };
  }, [open, currentStep, autoPilot, isControlled, stepIndex, steps.length, onComplete]);

  useEffect(() => {
    if (!autoPilot) setPointerPos(null);
  }, [autoPilot]);

  useEffect(() => {
    if (!open || mandatory) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, mandatory, onClose]);

  if (!open || !currentStep) return null;

  const layout = computeCoachCardLayout({
    spotlight: rect,
    viewportWidth: viewport.w,
    viewportHeight: viewport.h,
    cardHeight,
    maxCardWidth: 480,
    gap: 14,
    safeTop: 14,
    safeBottom: 16,
    sideMargin: 12,
  });

  const totalSteps = isControlled ? (controlledTotalSteps ?? 7) : steps.length;
  const activeStepNum = isControlled ? (controlledStepNum ?? 1) : stepIndex + 1;
  const progressPct = Math.min(100, Math.max(8, Math.round((activeStepNum / Math.max(1, totalSteps)) * 100)));
  const isLastStep = !isControlled && stepIndex + 1 >= steps.length;
  const progressText =
    controlledProgress ||
    currentStep.badgeText ||
    `สอนใช้งานจริง • ขั้นตอน ${activeStepNum}/${totalSteps}`;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="ระบบสอนการใช้งานแบบโต้ตอบ"
      className="fixed inset-0 z-[90] pointer-events-none"
    >
      {/* Spotlight Cutout around REAL clickable element */}
      {rect ? (
        <>
          <div
            aria-hidden="true"
            data-testid="tour-spotlight"
            className={`fixed rounded-2xl transition-[top,left,width,height] duration-200 ease-out pointer-events-none ring-[3px] ${
              autoPilot
                ? 'ring-emerald-400'
                : currentStep.requireAction
                  ? 'ring-amber-400'
                  : 'ring-[#4f46e5] dark:ring-indigo-400'
            }`}
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.62)',
            }}
          />

          {/* Animated Virtual Hand during Auto-Pilot OR Pulsing Beacon */}
          {autoPilot && pointerPos ? (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none transition-all duration-500 ease-out z-[92]"
              style={{
                top: pointerPos.y - 24,
                left: pointerPos.x - 24,
                width: 48,
                height: 48,
              }}
            >
              <span className="absolute inset-0 rounded-full bg-emerald-400/55 animate-ping" />
              <span className="relative w-12 h-12 rounded-full bg-emerald-500 text-white shadow-xl border-2 border-white flex items-center justify-center">
                <Hand className="w-6 h-6" />
              </span>
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none transition-all duration-200 ease-out flex items-center justify-center"
              style={{
                top: rect.top + rect.height / 2 - 20,
                left: rect.left + rect.width / 2 - 20,
                width: 40,
                height: 40,
              }}
            >
              <span
                className={`absolute inset-0 rounded-full animate-ping ${
                  currentStep.requireAction ? 'bg-amber-400/55' : 'bg-indigo-500/45'
                }`}
              />
              <span
                className={`relative w-4 h-4 rounded-full border-2 border-white shadow-md ${
                  currentStep.requireAction ? 'bg-amber-500' : 'bg-[#4f46e5]'
                }`}
              />
            </div>
          )}
        </>
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/60 pointer-events-none"
        />
      )}

      {/* Large, High-Readability Interactive Coach Card */}
      <div
        ref={cardRef}
        data-testid="tour-coach-card"
        data-placement={layout.placement}
        className="fixed bg-white dark:bg-[#161920] border-2 border-indigo-200 dark:border-indigo-500/45 rounded-2xl p-5 shadow-2xl pointer-events-auto transition-[top,left] duration-200 ease-out space-y-3.5 max-h-[calc(100dvh-28px)] overflow-y-auto"
        style={{
          top: layout.top,
          left: layout.left,
          width: layout.width,
        }}
      >
        {/* Top Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-[#232836] overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              autoPilot
                ? 'bg-emerald-500'
                : currentStep.requireAction
                  ? 'bg-amber-500'
                  : 'bg-[#4f46e5]'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="flex items-start justify-between gap-2.5">
          <div className="space-y-1.5 min-w-0">
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-bold tabular-nums px-2.5 py-1 rounded-full ${
                autoPilot
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : currentStep.requireAction
                    ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300'
                    : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
              }`}
            >
              {autoPilot ? (
                <Bot className="w-4 h-4 shrink-0 animate-pulse" />
              ) : (
                <Sparkles className="w-4 h-4 shrink-0" />
              )}
              <span>{progressText}</span>
            </div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-snug">
              {currentStep.title}
            </h3>
          </div>
          {!mandatory && (
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดทัวร์สอนใช้งาน"
              className="w-9 h-9 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-400 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Summary Description + Scannable Bullets */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 leading-relaxed">
            {autoPilot ? autoPilot.message : currentStep.description}
          </p>
          {!autoPilot && currentStep.bullets && currentStep.bullets.length > 0 && (
            <ul className="space-y-1.5 pl-0.5">
              {currentStep.bullets.map((b, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 text-[13px] sm:text-sm text-slate-600 dark:text-slate-300 leading-snug"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4f46e5] dark:bg-indigo-400 mt-1.5 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Action Hint Banner */}
        <div
          className={`text-xs sm:text-[13px] font-semibold rounded-xl px-3.5 py-2 border ${
            autoPilot
              ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
              : currentStep.requireAction
                ? 'text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/35'
                : 'text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/25'
          }`}
        >
          {autoPilot
            ? `กำลังทำงานอัตโนมัติ (${autoPilot.stepNum}/${autoPilot.totalAutoSteps}) — โปรดดูอนิเมชั่นสักครู่...`
            : currentStep.actionHint}
        </div>

        {secondaryAction && !autoPilot && (
          <button
            type="button"
            onClick={secondaryAction.onClick}
            className="w-full min-h-[46px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{secondaryAction.label}</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          {!mandatory ? (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-3.5 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D212B]"
            >
              {closeLabel}
            </button>
          ) : (
            <span className="text-[11px] font-semibold text-slate-400 tabular-nums">
              ขั้นตอนที่ {activeStepNum} / {totalSteps}
            </span>
          )}

          {autoPilot ? (
            <span className="min-h-[44px] px-4 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-sm font-bold inline-flex items-center gap-2">
              <Bot className="w-4 h-4 animate-spin" />
              <span>กำลังจำลอง...</span>
            </span>
          ) : currentStep.requireAction ? (
            <span className="min-h-[44px] px-4 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-900 dark:text-amber-200 text-sm font-bold inline-flex items-center gap-2">
              <Lock className="w-4 h-4" />
              <span>แตะจุดไฮไลต์เพื่อไปต่อ</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[46px] px-5 rounded-xl bg-[#4f46e5] hover:bg-indigo-700 text-white text-sm font-bold inline-flex items-center gap-2 shadow-sm"
            >
              {isLastStep ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>เข้าใจแล้ว</span>
                </>
              ) : (
                <>
                  <span>ขั้นถัดไป</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
