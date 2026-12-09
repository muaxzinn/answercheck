'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Share, X } from 'lucide-react';
import {
  detectIsIosOrIpadOs,
  detectIsStandalone,
  readPwaDismissedAt,
  recordPwaDismissal,
  shouldShowPwaPrompt,
} from '@/lib/pwa/install-prompt';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function PwaInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    // 1. Register PWA Service Worker
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => undefined);
    }

    // Never show install banner on /admin console
    if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
      return;
    }

    const standalone = detectIsStandalone();
    const dismissedAt = readPwaDismissedAt();
    if (!shouldShowPwaPrompt({ isStandalone: standalone, dismissedAtMs: dismissedAt })) {
      return;
    }

    const ios = detectIsIosOrIpadOs();
    setIsIos(ios);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setVisible(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);

    // Show friendly recommendation after a short settle delay for iOS/iPadOS Safari & desktop browsers
    const timer = window.setTimeout(() => {
      if (
        shouldShowPwaPrompt({
          isStandalone: detectIsStandalone(),
          dismissedAtMs: readPwaDismissedAt(),
        })
      ) {
        setVisible(true);
      }
    }, 2800);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  if (!visible) return null;

  const handleDismiss = () => {
    recordPwaDismissal(Date.now());
    setVisible(false);
  };

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice.catch(() => null);
      setDeferredPrompt(null);
      if (choice?.outcome === 'accepted') {
        setVisible(false);
      } else {
        recordPwaDismissal(Date.now());
        setVisible(false);
      }
      return;
    }
    setShowGuide((g) => !g);
  };

  return (
    <div
      role="region"
      aria-label="แนะนำการติดตั้งแอป AnswerCheck"
      className="no-print fixed bottom-24 md:bottom-5 left-3 right-3 sm:left-auto sm:right-5 z-30 pointer-events-none flex justify-end"
    >
      <div className="pointer-events-auto w-full sm:w-[360px] rounded-2xl bg-white/95 dark:bg-[#161920]/95 backdrop-blur-md border border-indigo-200/80 dark:border-indigo-500/30 shadow-[0_12px_36px_rgba(15,23,42,0.18)] p-3.5 space-y-2.5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-slate-900 dark:text-white">
              ติดตั้ง AnswerCheck เป็นแอปบนเครื่อง
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">
              เปิดทำข้อสอบเต็มจอเร็วขึ้น ไม่ติดแถบเบราว์เซอร์ และใช้งานออฟไลน์ได้ 100%
            </p>
          </div>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="ปิดการแจ้งเตือนนี้เป็นเวลา 1 สัปดาห์"
            title="ปิดการแจ้งเตือน (จะแนะนำอีกครั้งในสัปดาห์ถัดไป)"
            className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1F2430] flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {showGuide && !deferredPrompt && (
          <div className="rounded-xl bg-[#F5F5F3] dark:bg-[#0F1115] border border-black/[0.06] dark:border-white/[0.08] p-2.5 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
            {isIos ? (
              <>
                <div className="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Share className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>วิธีติดตั้งบน iPhone / iPad (Safari):</span>
                </div>
                <p>1. แตะปุ่มแชร์ (Share) ที่แถบเครื่องมือ Safari</p>
                <p>2. เลือกเมนู &ldquo;เพิ่มไปยังหน้าจอโฮม&rdquo; (Add to Home Screen)</p>
              </>
            ) : (
              <>
                <div className="font-semibold text-slate-800 dark:text-slate-100">
                  วิธีติดตั้งบนเบราว์เซอร์ของคุณ:
                </div>
                <p>แตะไอคอนติดตั้งที่แถบที่อยู่ (Address Bar) หรือเปิดเมนูเบราว์เซอร์แล้วเลือก &ldquo;ติดตั้งแอป / Add to Home Screen&rdquo;</p>
              </>
            )}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={handleDismiss}
            className="min-h-[36px] px-2.5 rounded-xl text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1F2430]"
          >
            ไว้ทีหลัง (ซ่อน 7 วัน)
          </button>
          <button
            type="button"
            onClick={handleInstall}
            className="min-h-[36px] px-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{deferredPrompt ? 'ติดตั้งเลย' : showGuide ? 'ซ่อนวิธีติดตั้ง' : 'ดูวิธีติดตั้ง'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
