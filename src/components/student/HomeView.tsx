'use client';

import { useMemo } from 'react';
import {
  ArrowRight,
  Lock,
  Atom,
  BookOpen,
  Calculator,
  Dna,
  FlaskConical,
  Globe2,
  Download,
  FileText,
  SlidersHorizontal,
  Flame,
  HelpCircle,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { ACCENT_THEMES, type AccentPalette } from '@/components/theme';
import type { UniversalOmrTemplate } from '@/lib/omr/universal-presets';
import { computeStudyAnalytics } from '@/lib/storage/analytics';
import { getChapterStats } from '@/lib/storage/db';
import type { HelperTab } from '@/components/helpers/StudyHelpersDrawer';
import type { CatalogBook, StudentLocalDB } from '@/types/domain';

interface HomeViewProps {
  db: StudentLocalDB;
  catalogBooks: CatalogBook[];
  showCatalog: boolean;
  theme: AccentPalette;
  onOpenChapter: (subjectId: string, chapterId: string) => void;
  onStartRetakeChapter: (subjectId: string, chapterId: string) => void;
  onOpenQuickAction: () => void;
  onOpenGuide: () => void;
  onStartTour?: () => void;
  onLoadSampleChapter: () => void;
  onGoToLibrary: () => void;
  onGoToCatalog: () => void;
  universalTemplates?: UniversalOmrTemplate[];
  onPrintUniversalTemplate?: (tpl: UniversalOmrTemplate) => void;
  onOpenCustomUniversalPrint?: () => void;
  onOpenHelpers?: (tab?: HelperTab) => void;
  onSyncBook: (book: CatalogBook) => void;
}

export function HomeView({
  db,
  catalogBooks,
  showCatalog,
  theme,
  onOpenChapter,
  onStartRetakeChapter,
  onOpenQuickAction,
  onOpenGuide,
  onStartTour,
  onLoadSampleChapter,
  onGoToLibrary,
  onGoToCatalog,
  universalTemplates = [],
  onPrintUniversalTemplate,
  onOpenCustomUniversalPrint,
  onOpenHelpers,
  onSyncBook,
}: HomeViewProps) {
  const stats = useMemo(() => computeStudyAnalytics(db), [db]);
  const dailyGoal = Math.max(5, db.automations?.dailyGoalQuestions ?? 30);
  const dailyPct = Math.min(100, Math.round((stats.todayQuestionsCount / dailyGoal) * 100));

  const resumeTarget = useMemo(() => {
    if (db.lastOpened) {
      const sub = db.subjects.find((s) => s.id === db.lastOpened?.subjectId);
      const ch = sub?.chapters.find((c) => c.id === db.lastOpened?.chapterId);
      if (sub && ch) return { sub, ch };
    }
    const firstSub = db.subjects[0];
    const firstCh = firstSub?.chapters[0];
    if (firstSub && firstCh) return { sub: firstSub, ch: firstCh };
    return null;
  }, [db]);

  const localCatalogIds = useMemo(
    () => new Set(db.subjects.map((s) => s.catalogBookId).filter(Boolean)),
    [db.subjects]
  );

  const featuredBooks = useMemo(
    () => catalogBooks.filter((b) => !localCatalogIds.has(b.id)).slice(0, 3),
    [catalogBooks, localCatalogIds]
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
      {/* Progressive Disclosure Onboarding (only shown to brand-new users with 0 answers, disappears automatically) */}
      {stats.totalAnswered === 0 && (
        <div className="lg:col-span-12 bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-bold text-slate-800 dark:text-slate-100">
            เริ่มต้นใช้งานใน 3 ขั้นตอน:
          </span>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
            <span className="px-2.5 py-1 rounded-lg bg-[#F5F5F3] dark:bg-[#1A1E28] font-semibold">
              1. เลือกชุดข้อสอบหรือกด +
            </span>
            <span className="text-slate-400">→</span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F5F5F3] dark:bg-[#1A1E28] font-semibold">
              2. แตะฝนคำตอบ / สแกน OMR
            </span>
            <span className="text-slate-400">→</span>
            <span className="px-2.5 py-1 rounded-lg bg-[#F5F5F3] dark:bg-[#1A1E28] font-semibold">
              3. กดตรวจดูจุดอ่อนทันที
            </span>
            {onStartTour && (
              <button
                type="button"
                onClick={onStartTour}
                className="min-h-[38px] px-3 rounded-xl bg-[#4f46e5] hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 ml-auto"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>เริ่มทัวร์คลิกจริง</span>
              </button>
            )}
          </div>
        </div>
      )}

      <div className="lg:col-span-7 space-y-5">
      {/* 1. TOP OF HOME — Featured Custom Universal OMR Studio + 3 Quiet Ready-Made Sheets (30 / 50 / 100) */}
      {universalTemplates.length > 0 && onPrintUniversalTemplate && (
        <section className="space-y-3">
          {/* Featured Theme-Colored Customizer Card */}
          <button
            type="button"
            data-tour="home-omr-studio"
            onClick={() =>
              onOpenCustomUniversalPrint
                ? onOpenCustomUniversalPrint()
                : onPrintUniversalTemplate(universalTemplates[0])
            }
            className={`w-full text-left rounded-3xl p-5 sm:p-6 shadow-sm transition-transform active:scale-[0.99] ${theme.solid}`}
          >
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold opacity-90">
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>แจกกระดาษคำตอบส่วนกลาง ฟรี</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight leading-snug">
                  ตั้งค่าและดาวน์โหลดกระดาษคำตอบ PDF
                </h2>
                <p className="text-xs sm:text-sm opacity-85 leading-relaxed">
                  เลือกจำนวนข้อ ตัวเลือก ขนาด A4 พับครึ่ง หรือรวมเป็นเล่มพร้อมหน้าปกได้เอง
                </p>
              </div>
              <div className="w-11 h-11 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <Download className="w-5 h-5" />
              </div>
            </div>
          </button>

          {/* 3 Quiet Ready-Made Presets: 30 / 50 / 100 */}
          <div data-tour="home-presets" className="grid grid-cols-3 gap-2 sm:gap-2.5">
            {universalTemplates.slice(0, 3).map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onPrintUniversalTemplate(tpl)}
                className="group bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-slate-300 dark:hover:border-slate-600 rounded-2xl p-3 sm:p-3.5 text-left transition-colors space-y-1.5"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                    {tpl.numQuestions} ข้อ
                  </span>
                  <Printer className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors shrink-0" />
                </div>
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {tpl.title}
                </div>
                <div className="text-[10px] font-mono text-slate-400 tabular-nums truncate">
                  {tpl.choices.join(' ')}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}


      {/* 1.5. Study Helpers & Formula Bank Quick Launcher (accessible right from Home) */}
      {onOpenHelpers && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-1.5">
              <Calculator className="w-4 h-4 text-[#2563EB] dark:text-blue-400" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                ตัวช่วยคำนวณ &amp; คลังสูตรทุกวิชา
              </h3>
            </div>
            <button
              type="button"
              onClick={() => onOpenHelpers('math')}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
            >
              เปิดทั้งหมด
            </button>
          </div>
          <div data-tour="home-helpers" className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { tab: 'math' as const, label: 'คณิต', icon: Calculator, color: 'text-indigo-600 dark:text-indigo-400' },
                { tab: 'physics' as const, label: 'ฟิสิกส์', icon: Atom, color: 'text-[#2563EB] dark:text-blue-400' },
                { tab: 'chemistry' as const, label: 'เคมี', icon: FlaskConical, color: 'text-amber-600 dark:text-amber-400' },
                { tab: 'biology' as const, label: 'ชีวะ', icon: Dna, color: 'text-emerald-600 dark:text-emerald-400' },
                { tab: 'english' as const, label: 'อังกฤษ', icon: Globe2, color: 'text-sky-600 dark:text-sky-400' },
                { tab: 'thaisoc' as const, label: 'ไทย/สังคม', icon: BookOpen, color: 'text-rose-600 dark:text-rose-400' },
              ]
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onOpenHelpers(item.tab)}
                  className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-indigo-400 inline-flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100 shrink-0 transition-colors"
                >
                  <Icon className={`w-4 h-4 shrink-0 ${item.color}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      </div>

      {/* Right Supporting Column on iPad Landscape & Desktop (Canonical 2-Column Layout) */}
      <div className="lg:col-span-5 space-y-5">
      {/* 2. Recommended Official Exam Books */}
      {showCatalog && featuredBooks.length > 0 && (
        <section data-tour="home-books" className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">คลังข้อสอบแนะนำ</h3>
            <button
              type="button"
              onClick={onGoToCatalog}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
            >
              ดูทั้งหมด
            </button>
          </div>
          <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl divide-y divide-black/[0.04] dark:divide-white/[0.05] overflow-hidden">
            {featuredBooks.map((book) => {
              const spine = ACCENT_THEMES[book.coverAccent || 'indigo'].swatch;
              const totalQ = book.chapters.reduce((s, c) => s + c.numQuestions, 0);
              return (
                <div
                  key={book.id}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`w-1 h-8 rounded-full shrink-0 ${spine}`} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-xs sm:text-sm font-semibold truncate">{book.title}</span>
                        {book.locked && (
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[9px] font-bold shrink-0">
                            {(book.requiredTier || 'pro').toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate tabular-nums">
                        {book.chapters.length} ชุด • {totalQ} ข้อ
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSyncBook(book)}
                    className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold shrink-0 inline-flex items-center gap-1 transition-colors ${
                      book.locked
                        ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-500/30 hover:bg-indigo-600 hover:text-white'
                        : 'bg-black/[0.04] dark:bg-white/[0.06] hover:bg-[#2563EB] hover:text-white'
                    }`}
                  >
                    {book.locked ? (
                      <>
                        <Lock className="w-3 h-3" />
                        <span>ปลดล็อก</span>
                      </>
                    ) : (
                      <span>เพิ่ม</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Continue Last Session + Daily Progress (quietly below Home content) */}
      <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl divide-y divide-black/[0.04] dark:divide-white/[0.05] overflow-hidden">
        {resumeTarget ? (() => {
          const chStats = getChapterStats(resumeTarget.ch);
          return (
            <div className="px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-slate-400 truncate">
                  ทำต่อจากล่าสุด • {chStats.answered}/{chStats.total} ข้อ
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {resumeTarget.ch.name}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenChapter(resumeTarget.sub.id, resumeTarget.ch.id)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${theme.btn}`}
              >
                <span>ทำต่อ</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })() : (
          <div className="px-4 py-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-semibold">ลองทำชุดตัวอย่าง 10 ข้อ</div>
              <div className="text-[11px] text-slate-400">ทดลองฝนคำตอบ ตรวจอัตโนมัติ และสแกน OMR</div>
            </div>
            <button
              type="button"
              onClick={onLoadSampleChapter}
              className="min-h-[36px] px-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>โหลดชุดลอง</span>
            </button>
          </div>
        )}

        <div className="px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span className="font-semibold text-slate-700 dark:text-slate-200">
              วันนี้ {stats.todayQuestionsCount}/{dailyGoal} ข้อ
            </span>
            <span className="w-14 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden inline-block">
              <span
                className={`block h-full rounded-full ${dailyPct >= 100 ? 'bg-emerald-500' : theme.bar}`}
                style={{ width: `${dailyPct}%` }}
              />
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>{stats.studyStreakDays} วัน</span>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenQuickAction}
              className="min-h-[42px] px-3 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] text-xs font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>สร้าง / สแกน</span>
            </button>
            {onStartTour && (
              <button
                type="button"
                onClick={onStartTour}
                className="min-h-[38px] px-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold inline-flex items-center gap-1"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>สอนใช้งาน</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenGuide}
              className="min-h-[42px] px-3 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-xs font-semibold text-slate-500 inline-flex items-center gap-1"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>คู่มือ</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4. Mistake Repair (only if mistakes exist) */}
      {stats.mistakeChapters.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">ซ่อมข้อผิดด่วน</h3>
            <button
              type="button"
              onClick={onGoToLibrary}
              className="text-xs font-semibold text-[#2563EB] dark:text-blue-400 hover:underline"
            >
              ดูสถิติในคลัง
            </button>
          </div>
          <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl divide-y divide-black/[0.04] dark:divide-white/[0.05] overflow-hidden">
            {stats.mistakeChapters.slice(0, 2).map((item) => (
              <div
                key={`${item.subjectId}-${item.chapterId}`}
                className="px-4 py-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-semibold truncate">{item.chapterName}</div>
                  <div className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold tabular-nums mt-0.5">
                    ผิด {item.wrongCount} ข้อ
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartRetakeChapter(item.subjectId, item.chapterId)}
                  className="min-h-[42px] px-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ซ่อมเลย</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}
      </div>
    </div>
  );
}