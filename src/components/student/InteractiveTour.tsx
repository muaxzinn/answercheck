'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Sparkles, X } from 'lucide-react';

export interface TourStep {
  id: string;
  selector: string;
  fallbackSelector?: string;
  title: string;
  description: string;
  actionHint: string;
  /** If true, clicking the highlighted real element automatically advances the tour */
  advanceOnTargetClick?: boolean;
}

export const HOME_TOUR_STEPS: TourStep[] = [
  {
    id: 'home-omr',
    selector: '[data-tour="home-omr-studio"]',
    title: '1. สตูดิโอปริ้นกระดาษคำตอบ PDF ฟรี',
    description: 'ตั้งค่าจำนวนข้อ ตัวเลือก กำหนดหัวกระดาษ (วิชา/คะแนน) หน้าปก (ว่างเปล่า/เรียบ/มาตรฐาน) ขนาดวงฝน และเข้าเล่ม A5 ได้เองทั้งหมด',
    actionHint: 'แตะการ์ดนี้เพื่อลองเปิดสตูดิโอ หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'home-presets',
    selector: '[data-tour="home-presets"]',
    title: '2. กระดาษคำตอบพร้อมปริ้น 30 / 50 / 100 ข้อ',
    description: 'กดเลือกจำนวนข้อมาตรฐานที่จัดคอลัมน์เลข 5/10 และขนาดวงฝนมาตรฐานไว้ให้แล้ว สั่งปริ้นได้ทันทีใน 1 แตะ',
    actionHint: 'แตะเลือกแผ่นที่ต้องการ หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'home-helpers',
    selector: '[data-tour="home-helpers"]',
    title: '3. ตัวช่วยคำนวณ & คลังสูตรทุกวิชาเต็มจอ',
    description: 'ครบทั้งคณิต ฟิสิกส์ เคมี 118 ธาตุ ชีวะ อังกฤษ ไทย/สังคม พร้อมเครื่องคำนวณแสดงวิธีทำทีละขั้น และแตะที่สูตรเพื่อดูวิธีใช้ได้ทุกสูตร',
    actionHint: 'แตะเลือกวิชาที่สนใจ หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'home-books',
    selector: '[data-tour="home-books"]',
    fallbackSelector: '[data-tour="nav-catalog"]',
    title: '4. คลังข้อสอบฟรี (A-Level) & คลังพิเศษ (Pro)',
    description: 'ผู้ใช้ฟรีดูและเพิ่มข้อสอบจริง A-Level ได้ทันที ส่วนหนังสือพิเศษอย่าง TGAT 2 เล่มสีขาว จะมีป้าย PRO สำหรับผู้ที่มีคีย์ปลดล็อก',
    actionHint: 'แตะเพิ่มข้อสอบ หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'home-create',
    selector: '[data-tour="nav-create-mobile"]',
    fallbackSelector: '[data-tour="nav-create-desktop"]',
    title: '5. ปุ่มลัด สร้างชุดใหม่ / สแกนกล้อง OMR',
    description: 'กดปุ่มนี้ได้จากทุกหน้า เพื่อสร้างกระดาษคำตอบออนไลน์เองใน 1 คลิก หรือสแกนกระดาษฝนด้วยกล้องมือถือ',
    actionHint: 'ลองแตะปุ่ม + / กล้อง หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'home-library',
    selector: '[data-tour="nav-library"]',
    title: '6. คลังของฉัน & สถิติคลังข้อผิด',
    description: 'รวมชุดข้อสอบทั้งหมดที่คุณเพิ่มไว้ ดูความคืบหน้า สถิติความแม่นยำ และรวมข้อที่เคยทำผิดไว้ซ่อมทีเดียว',
    actionHint: 'แตะแท็บคลัง หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'home-unlock',
    selector: '[data-tour="header-tier-btn"]',
    fallbackSelector: '[data-tour="nav-settings"]',
    title: '7. ปลดล็อกสิทธิ์ Pro / Beta / Admin',
    description: 'หากคุณมีรหัส Access Key แตะปุ่มนี้ได้ทุกเมื่อเพื่อกรอกคีย์ปลดล็อกคลังหนังสือพิเศษและฟีเจอร์ทั้งหมดทันที',
    actionHint: 'แตะปุ่มปลดล็อก หรือกด "เสร็จสิ้น" เพื่อเริ่มใช้งาน',
    advanceOnTargetClick: true,
  },
];

export const WORKSPACE_TOUR_STEPS: TourStep[] = [
  {
    id: 'ws-q1',
    selector: '[data-tour="ws-q1"]',
    title: '1. แตะฝนคำตอบจริง & ตัดช้อยส์',
    description: 'แตะ 1 ครั้ง = ฝนเลือกคำตอบ • แตะ 2 ครั้งเร็วๆ บนตัวเลือก = ขีดฆ่าตัดช้อยส์ ลองแตะช้อยส์ข้อ 1 ตอนนี้เลย!',
    actionHint: 'แตะเลือกคำตอบข้อ 1 จริงๆ เพื่อไปขั้นถัดไป',
    advanceOnTargetClick: true,
  },
  {
    id: 'ws-eliminate',
    selector: '[data-tour="ws-eliminate"]',
    title: '2. โหมดตัดช้อยส์ต่อเนื่อง',
    description: 'หากต้องการไล่ขีดฆ่าตัวเลือกที่ไม่ใช่หลายๆ ข้อติดกัน เปิดโหมดนี้ค้างไว้ได้เลย',
    actionHint: 'แตะลองสลับโหมด หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'ws-split',
    selector: '[data-tour="ws-split"]',
    title: '3. เปิดไฟล์ PDF / Google Drive คู่กระดาษคำตอบ',
    description: 'อัปโหลดไฟล์ข้อสอบ PDF หรือวางลิงก์ Google Drive เพื่ออ่านโจทย์พร้อมฝนคำตอบในหน้าจอเดียวกัน (Split-Screen)',
    actionHint: 'แตะเปิดอ่านไฟล์ หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'ws-jumpmap',
    selector: '[data-tour="ws-jumpmap"]',
    title: '4. แผนที่ข้ามข้อ (Jump Map)',
    description: 'ดูภาพรวมทุกข้อว่าทำข้อไหนไปแล้ว ข้อไหนปักธงไว้ และแตะเลขข้อเพื่อกระโดดข้ามไปได้ทันที',
    actionHint: 'แตะเปิดแผนที่ข้อ หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'ws-helpers',
    selector: '[data-tour="ws-helpers-mobile"]',
    fallbackSelector: '[data-tour="ws-helpers-desktop"]',
    title: '5. ตัวช่วยทำโจทย์ข้างกระดาษคำตอบ',
    description: 'เปิดดูสูตร ตารางธาตุ 118 ธาตุ หรือเครื่องคิดเลขควบคู่ไปกับการทำข้อสอบได้โดยไม่บังช้อยส์',
    actionHint: 'แตะเปิดตัวช่วย หรือกด "ขั้นถัดไป"',
    advanceOnTargetClick: true,
  },
  {
    id: 'ws-grade',
    selector: '[data-tour="ws-grade-mobile"]',
    fallbackSelector: '[data-tour="ws-grade-desktop"]',
    title: '6. ตรวจคะแนน & ซ่อมข้อที่ผิด',
    description: 'ทำเสร็จแล้วแตะปุ่มตรวจตรงระยะนิ้วโป้งได้เลย ระบบจะสรุปคะแนนแยกตามช่วงข้อ ชี้จุดอ่อน และให้กดซ่อมเฉพาะข้อที่ผิดได้ทันที',
    actionHint: 'แตะปุ่มตรวจ หรือกด "เสร็จสิ้น" เพื่อเริ่มทำข้อสอบ',
    advanceOnTargetClick: true,
  },
];

interface InteractiveTourProps {
  open: boolean;
  steps: TourStep[];
  onClose: () => void;
  onComplete: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleElement(step: TourStep): HTMLElement | null {
  const candidates = [step.selector, step.fallbackSelector].filter(Boolean) as string[];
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
  steps,
  onClose,
  onComplete,
}: InteractiveTourProps) {
  const [stepIndex, setStepIndex] = useState(0);
  const [rect, setRect] = useState<SpotlightRect | null>(null);

  const currentStep = steps[stepIndex];

  const handleNext = useCallback(() => {
    if (stepIndex + 1 >= steps.length) {
      onComplete();
    } else {
      setStepIndex((i) => i + 1);
    }
  }, [stepIndex, steps.length, onComplete]);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open, steps]);

  // Measure target element, scroll into view, and attach real-click listener so clicking the actual UI advances the tour!
  useEffect(() => {
    if (!open || !currentStep) return;

    let rafId = 0;
    const target = findVisibleElement(currentStep);

    const updateRect = () => {
      const el = findVisibleElement(currentStep);
      if (!el) {
        setRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      const pad = 6;
      setRect({
        top: Math.max(4, r.top - pad),
        left: Math.max(4, r.left - pad),
        width: Math.min(window.innerWidth - 8, r.width + pad * 2),
        height: r.height + pad * 2,
      });
    };

    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      rafId = window.requestAnimationFrame(updateRect);
      const t1 = window.setTimeout(updateRect, 320);

      const onTargetClick = () => {
        if (currentStep.advanceOnTargetClick) {
          // Small delay so the real button's click handler executes naturally first!
          window.setTimeout(() => {
            if (stepIndex + 1 >= steps.length) {
              onComplete();
            } else {
              setStepIndex((i) => i + 1);
            }
          }, 220);
        }
      };

      target.addEventListener('click', onTargetClick, { capture: false });
      window.addEventListener('resize', updateRect);
      window.addEventListener('scroll', updateRect, true);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(t1);
        target.removeEventListener('click', onTargetClick);
        window.removeEventListener('resize', updateRect);
        window.removeEventListener('scroll', updateRect, true);
      };
    } else {
      setRect(null);
    }
  }, [open, currentStep, stepIndex, steps.length, onComplete]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open || !currentStep) return null;

  // Smart coach card positioning: place below spotlight if room, otherwise above
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const placeAbove = rect ? rect.top + rect.height + 210 > vh && rect.top > 200 : false;
  const cardTop = rect
    ? placeAbove
      ? Math.max(16, rect.top - 188)
      : Math.min(vh - 200, rect.top + rect.height + 14)
    : Math.max(80, vh / 2 - 90);

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="ทัวร์สอนการใช้งานแบบคลิกจริง"
      className="fixed inset-0 z-[70] pointer-events-none"
    >
      {/* Spotlight Cutout around the REAL clickable element (pointer-events-none lets real clicks pass straight through!) */}
      {rect ? (
        <>
          <div
            aria-hidden="true"
            className="fixed rounded-2xl transition-all duration-300 ease-out pointer-events-none ring-2 ring-[#4f46e5] dark:ring-indigo-400"
            style={{
              top: rect.top,
              left: rect.left,
              width: rect.width,
              height: rect.height,
              boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.56)',
            }}
          />
          {/* Animated Pulsing Touch Ripple Indicator directly on the real target */}
          <div
            aria-hidden="true"
            className="fixed pointer-events-none transition-all duration-300 ease-out flex items-center justify-center"
            style={{
              top: rect.top + rect.height / 2 - 20,
              left: rect.left + rect.width / 2 - 20,
              width: 40,
              height: 40,
            }}
          >
            <span className="absolute inset-0 rounded-full bg-indigo-500/45 animate-ping" />
            <span className="relative w-4 h-4 rounded-full bg-[#4f46e5] border-2 border-white shadow-md" />
          </div>
        </>
      ) : (
        <div
          aria-hidden="true"
          className="fixed inset-0 bg-slate-900/55 pointer-events-auto"
          onClick={onClose}
        />
      )}

      {/* Floating Interactive Coach Card */}
      <div
        className="fixed left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-sm bg-white dark:bg-[#161920] border border-indigo-200 dark:border-indigo-500/40 rounded-2xl p-4 shadow-2xl pointer-events-auto transition-all duration-300 ease-out space-y-3"
        style={{ top: cardTop }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5 min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>
                สอนใช้งานจริง • ขั้นตอน {stepIndex + 1}/{steps.length}
              </span>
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

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {currentStep.description}
        </p>

        <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25 rounded-xl px-3 py-1.5">
          {currentStep.actionHint}
        </div>

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] px-3 rounded-xl text-xs font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1D212B]"
          >
            ข้ามทัวร์
          </button>
          <button
            type="button"
            onClick={handleNext}
            className="min-h-[40px] px-4 rounded-xl bg-[#4f46e5] hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {stepIndex + 1 >= steps.length ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>เสร็จสิ้น</span>
              </>
            ) : (
              <>
                <span>ขั้นถัดไป</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
