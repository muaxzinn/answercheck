'use client';

import { useMemo } from 'react';
import {
  ArrowRight,
  BookMarked,
  FileText,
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
    <div className="space-y-6">
      {/* 1. Compact, Calm Continue / Start Bar (no oversized loud hero) */}
      {resumeTarget ? (() => {
        const chStats = getChapterStats(resumeTarget.ch);
        const pct = chStats.total > 0 ? Math.round((chStats.answered / chStats.total) * 100) : 0;
        return (
          <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-medium text-slate-400 truncate">
                  ทำต่อจากล่าสุด • {resumeTarget.sub.name}
                </div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
                  {resumeTarget.ch.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onOpenChapter(resumeTarget.sub.id, resumeTarget.ch.id)}
                className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 shrink-0 ${theme.btn}`}
              >
                <span>ทำต่อ</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-1.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-[width] duration-300 ${theme.bar}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums shrink-0">
                {chStats.answered}/{chStats.total} ข้อ
              </span>
            </div>
          </section>
        );
      })() : (
        <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              เริ่มต้นทำข้อสอบหรือปริ้นกระดาษคำตอบ
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              เลือกข้อสอบจากคลังกลาง สร้างชุดใหม่ หรือดาวน์โหลดกระดาษคำตอบส่วนกลางด้านล่าง
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {showCatalog && (
              <button
                type="button"
                onClick={onGoToCatalog}
                className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${theme.btn}`}
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span>เปิดคลังข้อสอบ</span>
              </button>
            )}
            <button
              type="button"
              onClick={onLoadSampleChapter}
              className="min-h-[40px] px-3.5 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>ลองชุดตัวอย่าง</span>
            </button>
          </div>
        </section>
      )}

      {/* 2. Prominent, Clean Universal OMR PDF Hub (above the fold on mobile & iPad) */}
      {universalTemplates.length > 0 && onPrintUniversalTemplate && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-0.5">
            <div className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#2563EB] dark:text-blue-400 shrink-0" />
              <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                แจกกระดาษคำตอบส่วนกลาง ฟรี
              </h3>
            </div>
            <span className="text-[11px] font-medium text-slate-400 shrink-0">
              ใช้ได้ทุกข้อสอบ • PDF
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {universalTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onPrintUniversalTemplate(tpl)}
                className="group bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-[#2563EB]/50 rounded-2xl p-3.5 text-left transition-colors flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-400 text-[11px] font-bold font-mono tabular-nums">
                      {tpl.numQuestions} ข้อ
                    </span>
                    <Printer className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors" />
                  </div>
                  <div className="text-xs font-bold text-slate-900 dark:text-slate-100 leading-snug line-clamp-2">
                    {tpl.title}
                  </div>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-black/[0.04] dark:border-white/[0.05]">
                  <span className="font-mono tabular-nums truncate">{tpl.choices.join(' ')}</span>
                  <span className="font-semibold text-[#2563EB] dark:text-blue-400 shrink-0">ปริ้น</span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3. Compact Daily Progress + Quick Actions Strip */}
      <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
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
            className="min-h-[34px] px-3 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.08] text-xs font-semibold inline-flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>สร้าง / สแกน</span>
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="min-h-[34px] px-3 rounded-xl hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-xs font-semibold text-slate-500 inline-flex items-center gap-1"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>คู่มือ</span>
          </button>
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
                  className="min-h-[34px] px-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-semibold inline-flex items-center gap-1 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ซ่อมเลย</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Recommended Official Exam Books */}
      {showCatalog && featuredBooks.length > 0 && (
        <section className="space-y-2.5">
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
                      <div className="text-xs sm:text-sm font-semibold truncate">{book.title}</div>
                      <div className="text-[11px] text-slate-400 truncate tabular-nums">
                        {book.chapters.length} บท • {totalQ} ข้อ
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSyncBook(book)}
                    className="min-h-[34px] px-3 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] hover:bg-[#2563EB] hover:text-white text-xs font-semibold shrink-0 transition-colors"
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
  );
}
