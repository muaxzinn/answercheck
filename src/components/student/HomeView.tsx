'use client';

import { useMemo } from 'react';
import {
  ArrowRight,
  BookMarked,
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
  theme,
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

  return (
    <div className="space-y-9">
      {/* 1. Quiet Daily Pulse + Primary Focal Hero */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 px-0.5 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3 tabular-nums">
            <span>
              วันนี้ <strong className="text-slate-900 dark:text-slate-100">{stats.todayQuestionsCount}</strong> / {dailyGoal} ข้อ
            </span>
            <span className="w-16 h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden inline-block align-middle">
              <span
                className={`block h-full rounded-full transition-[width] duration-300 ${
                  dailyPct >= 100 ? 'bg-emerald-500' : theme.bar
                }`}
                style={{ width: `${dailyPct}%` }}
              />
            </span>
            <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
              <Flame className="w-3.5 h-3.5" />
              <span>{stats.studyStreakDays} วัน</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenGuide}
            className="inline-flex items-center gap-1 font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>คู่มือใช้งาน</span>
          </button>
        </div>

        {resumeTarget ? (() => {
          const chStats = getChapterStats(resumeTarget.ch);
          const pct = chStats.total > 0 ? Math.round((chStats.answered / chStats.total) * 100) : 0;
          return (
            <div className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-6">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  ทำต่อจากล่าสุด • {resumeTarget.sub.name}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  {resumeTarget.ch.name}
                </h2>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 tabular-nums">
                  <span>
                    ตอบแล้ว {chStats.answered} จาก {chStats.total} ข้อ
                    {chStats.graded > 0 ? ` • ถูก ${chStats.correct} ผิด ${chStats.wrong}` : ''}
                  </span>
                  <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{pct}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${theme.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenChapter(resumeTarget.sub.id, resumeTarget.ch.id)}
                  className={`min-h-[46px] px-6 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
                >
                  <span>เปิดทำข้อสอบต่อ</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenQuickAction}
                  className="min-h-[46px] px-4 rounded-2xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span>สร้างชุดใหม่ / สแกน</span>
                </button>
              </div>
            </div>
          );
        })() : (
          <div className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-3xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(0,0,0,0.03)] space-y-6">
            <div className="space-y-2.5 max-w-lg">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
                กระดาษคำตอบไฮบริดสำหรับทุกสนามสอบ
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                เลือกชุดข้อสอบจากคลังกลาง ปริ้นกระดาษฝน หรือเปิดทำบนหน้าจอพร้อมตรวจคะแนนอัตโนมัติ
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {showCatalog && (
                <button
                  type="button"
                  onClick={onGoToCatalog}
                  className={`min-h-[46px] px-6 rounded-2xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
                >
                  <BookMarked className="w-4 h-4" />
                  <span>เปิดคลังหนังสือกลาง</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenQuickAction}
                className="min-h-[46px] px-4 rounded-2xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.05] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>สร้างชุดข้อสอบเอง</span>
              </button>
              <button
                type="button"
                onClick={onLoadSampleChapter}
                className="min-h-[46px] px-4 rounded-2xl text-sm font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                <span>ลองชุดตัวอย่าง</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 2. Clean Grouped List: Free Universal OMR PDF Sheets */}
      {universalTemplates.length > 0 && onPrintUniversalTemplate && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              แจกกระดาษคำตอบส่วนกลาง ฟรี
            </h2>
            <span className="text-xs text-slate-400">PDF พร้อมปริ้น ใช้ได้ทุกข้อสอบ</span>
          </div>

          <div className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-2xl divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
            {universalTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onPrintUniversalTemplate(tpl)}
                className="w-full text-left px-5 py-3.5 hover:bg-black/[0.02] dark:hover:bg-white/[0.03] transition-colors flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {tpl.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                    {tpl.subtitle} • {tpl.choices.join(' ')}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 shrink-0">
                  <Printer className="w-3.5 h-3.5" />
                  <span>ปริ้น PDF</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3. Quick Mistake Repair (only shown when wrong answers exist) */}
      {stats.mistakeChapters.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              ซ่อมข้อผิดด่วน
            </h2>
            <button
              type="button"
              onClick={onGoToLibrary}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              ดูสถิติในคลัง
            </button>
          </div>

          <div className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-2xl divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
            {stats.mistakeChapters.slice(0, 2).map((item) => (
              <div
                key={`${item.subjectId}-${item.chapterId}`}
                className="px-5 py-3.5 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold truncate">{item.chapterName}</div>
                  <div className="text-xs text-slate-500 truncate mt-0.5 tabular-nums">
                    {item.subjectName} • <span className="text-rose-600 dark:text-rose-400 font-semibold">ผิด {item.wrongCount} ข้อ</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartRetakeChapter(item.subjectId, item.chapterId)}
                  className="min-h-[36px] px-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ซ่อมเลย</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Featured Official Exam Books (clean hairline list) */}
      {showCatalog && featuredBooks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-baseline justify-between gap-2 px-1">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              คลังข้อสอบแนะนำ
            </h2>
            <button
              type="button"
              onClick={onGoToCatalog}
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              ดูทั้งหมด
            </button>
          </div>

          <div className="bg-white dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.06] rounded-2xl divide-y divide-black/[0.05] dark:divide-white/[0.06] overflow-hidden">
            {featuredBooks.map((book) => {
              const spine = ACCENT_THEMES[book.coverAccent || 'indigo'].swatch;
              const totalQ = book.chapters.reduce((s, c) => s + c.numQuestions, 0);
              return (
                <div
                  key={book.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className={`w-1 h-9 rounded-full shrink-0 ${spine}`} />
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{book.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5 tabular-nums">
                        {book.subjectCategory} • {book.chapters.length} บท • {totalQ} ข้อ
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSyncBook(book)}
                    className="min-h-[36px] px-3.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] dark:hover:bg-white/[0.1] text-xs font-semibold shrink-0 transition-colors"
                  >
                    เพิ่มเข้าคลัง
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
