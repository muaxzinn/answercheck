'use client';

import { useMemo } from 'react';
import {
  ArrowRight,
  BookMarked,
  Camera,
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
  onLoadSampleChapter: () => void;
  onGoToLibrary: () => void;
  onGoToCatalog: () => void;
  universalTemplates?: UniversalOmrTemplate[];
  onPrintUniversalTemplate?: (tpl: UniversalOmrTemplate) => void;
  onSyncBook: (book: CatalogBook) => void;
}

export function HomeView({
  db,
  catalogBooks,
  showCatalog,
  onOpenChapter,
  onStartRetakeChapter,
  onOpenQuickAction,
  onOpenGuide,
  onLoadSampleChapter,
  onGoToLibrary,
  onGoToCatalog,
  universalTemplates = [],
  onPrintUniversalTemplate,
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

  // Daily goal SVG ring
  const ringR = 22;
  const ringC = 2 * Math.PI * ringR;
  const ringOffset = ringC * (1 - dailyPct / 100);

  return (
    <div className="space-y-6">
      {/* ================================================================
          TIER 1 — PRIMARY FOCAL HERO (Undisputed #1 visual priority)
         ================================================================ */}
      {resumeTarget ? (() => {
        const chStats = getChapterStats(resumeTarget.ch);
        const pct = chStats.total > 0 ? Math.round((chStats.answered / chStats.total) * 100) : 0;
        return (
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#1E40AF] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(37,99,235,0.22)]">
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
              <div className="space-y-3 min-w-0 flex-1">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-blue-100">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="truncate">ทำต่อจากล่าสุด • {resumeTarget.sub.name}</span>
                </div>
                <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight leading-snug">
                  {resumeTarget.ch.name}
                </h2>
                <div className="max-w-md space-y-1.5 pt-1">
                  <div className="flex items-center justify-between text-xs text-blue-100 tabular-nums">
                    <span>
                      ทำแล้ว {chStats.answered} จาก {chStats.total} ข้อ
                      {chStats.graded > 0 ? ` • ถูก ${chStats.correct} ผิด ${chStats.wrong}` : ''}
                    </span>
                    <span className="font-mono font-bold text-white">{pct}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-white/20 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-emerald-400 transition-[width] duration-300"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenChapter(resumeTarget.sub.id, resumeTarget.ch.id)}
                  className="min-h-[48px] px-6 rounded-2xl bg-white text-[#1D4ED8] hover:bg-blue-50 text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <span>ทำต่อเลย</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </section>
        );
      })() : (
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#1E40AF] text-white p-6 sm:p-8 shadow-[0_12px_32px_rgba(37,99,235,0.22)]">
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-lg">
              <div className="text-xs font-semibold text-blue-100">เริ่มต้นฝึกทำข้อสอบ</div>
              <h2 className="text-2xl sm:text-[26px] font-bold tracking-tight leading-snug">
                กระดาษคำตอบไฮบริดสำหรับทุกสนามสอบ
              </h2>
              <p className="text-sm text-blue-100/90 leading-relaxed">
                เลือกข้อสอบทางการจากคลังกลาง ปริ้นกระดาษฝน หรือเปิดทำบนจอพร้อมตรวจคะแนนอัตโนมัติ
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {showCatalog && (
                <button
                  type="button"
                  onClick={onGoToCatalog}
                  className="min-h-[48px] px-6 rounded-2xl bg-white text-[#1D4ED8] hover:bg-blue-50 text-sm font-bold inline-flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <span>เปิดคลังข้อสอบ</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onLoadSampleChapter}
                className="min-h-[48px] px-4 rounded-2xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>ชุดทดลอง</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ================================================================
          TIER 2 — 3-TILE QUICK ACTION BAR (Scannable in 0.3 seconds)
         ================================================================ */}
      <section className="grid grid-cols-3 gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenQuickAction}
          className="group bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] hover:border-blue-500/40 rounded-2xl p-3.5 sm:p-4 text-left transition-colors flex flex-col sm:flex-row sm:items-center gap-2.5"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <Plus className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold truncate">สร้าง / สแกน</div>
            <div className="text-[11px] text-slate-400 truncate hidden sm:block">กระดาษใหม่หรือกล้อง OMR</div>
          </div>
        </button>

        <button
          type="button"
          onClick={showCatalog ? onGoToCatalog : onGoToLibrary}
          className="group bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] hover:border-emerald-500/40 rounded-2xl p-3.5 sm:p-4 text-left transition-colors flex flex-col sm:flex-row sm:items-center gap-2.5"
        >
          <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <BookMarked className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold truncate">คลังข้อสอบ</div>
            <div className="text-[11px] text-slate-400 truncate hidden sm:block">TCAS • O-NET • ก.พ.</div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          className="group bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] hover:border-amber-500/40 rounded-2xl p-3.5 sm:p-4 text-left transition-colors flex flex-col sm:flex-row sm:items-center gap-2.5"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <HelpCircle className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold truncate">คู่มือใช้งาน</div>
            <div className="text-[11px] text-slate-400 truncate hidden sm:block">คีย์ลัดและวิธีสแกน</div>
          </div>
        </button>
      </section>

      {/* ================================================================
          TIER 3 — BALANCED 12-COLUMN BENTO (Quiet Secondary Information)
         ================================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left 7 Cols: Free Universal OMR PDFs + Recommended Official Exams */}
        <div className="lg:col-span-7 space-y-5">
          {universalTemplates.length > 0 && onPrintUniversalTemplate && (
            <section className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-2xl p-5 space-y-3.5">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  แจกกระดาษคำตอบส่วนกลาง ฟรี
                </h3>
                <span className="text-[11px] text-slate-400">PDF พร้อมปริ้น</span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {universalTemplates.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onPrintUniversalTemplate(tpl)}
                    className="group text-left p-3 rounded-xl bg-[#F7F7F5] dark:bg-[#0E1117] hover:bg-blue-50/80 dark:hover:bg-blue-500/10 border border-transparent hover:border-blue-500/30 transition-colors flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                        {tpl.title}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono tabular-nums truncate mt-0.5">
                        {tpl.choices.join(' ')}
                      </div>
                    </div>
                    <Printer className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {showCatalog && featuredBooks.length > 0 && (
            <section className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-2xl overflow-hidden">
              <div className="px-5 pt-4 pb-2 flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  คลังข้อสอบแนะนำ
                </h3>
                <button
                  type="button"
                  onClick={onGoToCatalog}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  ดูทั้งหมด
                </button>
              </div>
              <div className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
                {featuredBooks.map((book) => {
                  const spine = ACCENT_THEMES[book.coverAccent || 'indigo'].swatch;
                  const totalQ = book.chapters.reduce((s, c) => s + c.numQuestions, 0);
                  return (
                    <div
                      key={book.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className={`w-1 h-8 rounded-full shrink-0 ${spine}`} />
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-semibold truncate">{book.title}</div>
                          <div className="text-[11px] text-slate-400 truncate tabular-nums">
                            {book.chapters.length} บท • {totalQ} ข้อ
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSyncBook(book)}
                        className="min-h-[32px] px-3 rounded-lg bg-[#F5F5F3] dark:bg-[#1B1F2A] hover:bg-blue-600 hover:text-white text-xs font-semibold shrink-0 transition-colors"
                      >
                        เพิ่ม
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </div>

        {/* Right 5 Cols: Daily Goal Ring + Mistake Repair */}
        <div className="lg:col-span-5 space-y-5">
          <section className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-2xl p-5 flex items-center gap-4">
            <div className="relative w-14 h-14 shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 56 56" aria-hidden="true">
                <circle
                  cx="28"
                  cy="28"
                  r={ringR}
                  fill="none"
                  strokeWidth="5"
                  className="stroke-black/[0.06] dark:stroke-white/[0.08]"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={ringR}
                  fill="none"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringC}
                  strokeDashoffset={ringOffset}
                  className={dailyPct >= 100 ? 'stroke-emerald-500' : 'stroke-[#2563EB]'}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center text-xs font-bold font-mono tabular-nums">
                {dailyPct}%
              </div>
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-xs text-slate-400 font-medium">เป้าหมายวันนี้</div>
              <div className="text-base font-bold tabular-nums">
                {stats.todayQuestionsCount} / {dailyGoal} ข้อ
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400 tabular-nums">
                <Flame className="w-3.5 h-3.5" />
                <span>ต่อเนื่อง {stats.studyStreakDays} วัน</span>
              </div>
            </div>
          </section>

          {stats.mistakeChapters.length > 0 ? (
            <section className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-2xl overflow-hidden">
              <div className="px-5 pt-4 pb-2 flex items-baseline justify-between gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">ซ่อมข้อผิดด่วน</h3>
                <button
                  type="button"
                  onClick={onGoToLibrary}
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  ดูสถิติ
                </button>
              </div>
              <div className="divide-y divide-black/[0.04] dark:divide-white/[0.05]">
                {stats.mistakeChapters.slice(0, 3).map((item) => (
                  <div
                    key={`${item.subjectId}-${item.chapterId}`}
                    className="px-5 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{item.chapterName}</div>
                      <div className="text-[11px] text-rose-600 dark:text-rose-400 font-semibold tabular-nums mt-0.5">
                        ผิด {item.wrongCount} ข้อ
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onStartRetakeChapter(item.subjectId, item.chapterId)}
                      className="min-h-[32px] px-3 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>ซ่อม</span>
                    </button>
                  </div>
                ))}
              </div>
            </section>
          ) : (
            <button
              type="button"
              onClick={onGoToLibrary}
              className="w-full text-left bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] hover:border-blue-500/40 rounded-2xl p-5 transition-colors flex items-center justify-between gap-3"
            >
              <div>
                <div className="text-xs text-slate-400 font-medium">คลัง &amp; สถิติของคุณ</div>
                <div className="text-sm font-bold mt-0.5 tabular-nums">
                  {stats.totalAnswered > 0
                    ? `ทำสะสมแล้ว ${stats.totalAnswered} ข้อ`
                    : 'ยังไม่มีข้อผิดรอซ่อม'}
                </div>
              </div>
              <Camera className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
