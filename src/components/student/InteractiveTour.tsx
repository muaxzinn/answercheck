'use client';

import { useCallback, useEffect, useState } from 'react';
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
  onControlledNext?: () => void;
  /** Animated virtual pointer during automated demo filling */
  autoPilot?: AutoPilotVisual | null;
  /** Optional prominent CTA (e.g. launch Sandbox Mission from Home Tour) */
  secondaryAction?: { label: string; onClick: () => void } | null;
  closeLabel?: string;
  onClose: () => void;
  onComplete: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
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
  onControlledNext,
  autoPilot,
  secondaryAction,
  closeLabel = 'ข้ามทัวร์',
  onClose,
  onComplete,
}: InteractiveTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);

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

  // Measure target element & update spotlight smoothly (also retries briefly for modal mount transitions)
  useEffect(() => {
    if (!open || !currentStep) return;

    const targetSelector = autoPilot?.targetSelector || currentStep.selector;
    const fallbackSelector = autoPilot ? undefined : currentStep.fallbackSelector;

    const updateRect = () => {
      const el = findVisibleElement(targetSelector, fallbackSelector);
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      const pad = autoPilot ? 4 : 6;
      setRect({
        top: Math.max(4, r.top - pad),
        left: Math.max(4, r.left - pad),
        width: Math.min(window.innerWidth - 8, r.width + pad * 2),
        height: r.height + pad * 2,
      });
      if (autoPilot) {
        setPointerPos({
          x: r.left + r.width / 2,
          y: r.top + r.height / 2,
        });
      }
    };

    const el = findVisibleElement(targetSelector, fallbackSelector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    const rafId = window.requestAnimationFrame(updateRect);
    const t1 = window.setTimeout(updateRect, 140);
    const t2 = window.setTimeout(updateRect, 360);
    const interval = window.setInterval(updateRect, 500);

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
    window.addEventListener('resize', updateRect);
    window.addEventListener('scroll', updateRect, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearInterval(interval);
      if (el && !isControlled) {
        el.removeEventListener('click', onTargetClick);
      }
      window.removeEventListener('resize', updateRect);
      window.removeEventListener('scroll', updateRect, true);
    };
  }, [open, currentStep, autoPilot, isControlled, stepIndex, steps.length, onComplete]);

  useEffect(() => {
    if (!autoPilot) setPointerPos(null);
  }, [autoPilot]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !currentStep) return null;

  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const estCardHeight = secondaryAction ? 265 : 225;
  const placeAbove = rect
    ? rect.top + rect.height + estCardHeight + 16 > vh && rect.top > estCardHeight + 16
    : false;
  const cardTop = rect
    ? placeAbove
      ? Math.max(12, rect.top - estCardHeight - 12)
      : Math.min(vh - estCardHeight - 12, rect.top + rect.height + 14)
    : Math.max(60, vh / 2 - estCardHeight / 2);

  const isLastStep = !isControlled && stepIndex + 1 >= steps.length;
  const progressText =
    controlledProgress ||
    currentStep.badgeText ||
    `สอนใช้งานจริง • ขั้นตอน ${stepIndex + 1}/${steps.length}`;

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
            className={`fixed rounded-2xl transition-all duration-300 ease-out pointer-events-none ring-2 ${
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
              boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.58)',
            }}
          />

          {/* Animated Virtual Finger/Pointer during Auto-Pilot OR Pulsing Touch Beacon */}
          {autoPilot && pointerPos ? (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none transition-all duration-500 ease-out z-[92]"
              style={{
                top: pointerPos.y - 22,
                left: pointerPos.x - 22,
                width: 44,
                height: 44,
              }}
            >
              <span className="absolute inset-0 rounded-full bg-emerald-400/50 animate-ping" />
              <span className="relative w-11 h-11 rounded-full bg-emerald-500 text-white shadow-xl border-2 border-white flex items-center justify-center">
                <Hand className="w-5 h-5" />
              </span>
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none transition-all duration-300 ease-out flex items-center justify-center"
              style={{
                top: rect.top + rect.height / 2 - 18,
                left: rect.left + rect.width / 2 - 18,
                width: 36,
                height: 36,
              }}
            >
              <span
                className={`absolute inset-0 rounded-full animate-ping ${
                  currentStep.requireAction ? 'bg-amber-400/50' : 'bg-indigo-500/45'
                }`}
              />
              <span
                className={`relative w-3.5 h-3.5 rounded-full border-2 border-white shadow-md ${
                  currentStep.requireAction ? 'bg-amber-500' : 'bg-[#4f46e5]'
                }`}
              />
            </div>
          )}
        </>
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/55 pointer-events-none"
        />
      )}

      {/* Floating Interactive Coach Card */}
      <div
        className="fixed left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-md bg-white dark:bg-[#161920] border border-indigo-200 dark:border-indigo-500/40 rounded-2xl p-4 shadow-2xl pointer-events-auto transition-all duration-300 ease-out space-y-2.5"
        style={{ top: Math.max(12, cardTop) }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-1 min-w-0">
            <div
              className={`inline-flex items-center gap-1.5 text-[11px] font-bold tabular-nums px-2 py-0.5 rounded-full ${
                autoPilot
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : currentStep.requireAction
                    ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
              }`}
            >
              {autoPilot ? (
                <Bot className="w-3.5 h-3.5 shrink-0 animate-pulse" />
              ) : (
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{progressText}</span>
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
              {currentStep.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดทัวร์สอนใช้งาน"
            className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-400 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
          {autoPilot ? autoPilot.message : currentStep.description}
        </p>

        <div
          className={`text-[11px] font-semibold rounded-xl px-3 py-1.5 border ${
            autoPilot
              ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/25'
              : currentStep.requireAction
                ? 'text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30'
                : 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200/70 dark:border-emerald-500/25'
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
            className="w-full min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{secondaryAction.label}</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-3 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D212B]"
          >
            {closeLabel}
          </button>

          {autoPilot ? (
            <span className="min-h-[38px] px-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold inline-flex items-center gap-1.5">
              <Bot className="w-3.5 h-3.5 animate-spin" />
              <span>กำลังจำลอง...</span>
            </span>
          ) : currentStep.requireAction ? (
            <span className="min-h-[38px] px-3.5 rounded-xl bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200 text-xs font-bold inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              <span>แตะจุดไฮไลต์เพื่อไปต่อ</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleNext}
              className="min-h-[40px] px-4 rounded-xl bg-[#4f46e5] hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              {isLastStep ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>เข้าใจแล้ว</span>
                </>
              ) : (
                <>
                  <span>ขั้นถัดไป</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
