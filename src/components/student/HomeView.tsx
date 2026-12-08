'use client';

import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Camera,
  Download,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { ACCENT_THEMES, type AccentPalette } from '@/components/theme';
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
  onGoToLibrary: () => void;
  onGoToCatalog: () => void;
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
  onGoToLibrary,
  onGoToCatalog,
  onSyncBook,
}: HomeViewProps) {
  const stats = useMemo(() => computeStudyAnalytics(db), [db]);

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
      {/* 1. Primary Hero Card: Continue Studying OR Welcome */}
      {resumeTarget ? (() => {
        const chStats = getChapterStats(resumeTarget.ch);
        const pct = chStats.total > 0 ? Math.round((chStats.answered / chStats.total) * 100) : 0;
        const spine = ACCENT_THEMES[resumeTarget.sub.coverAccent || 'indigo'].swatch;
        return (
          <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <span className={`w-2 h-2 rounded-full ${spine}`} />
                  <span className="truncate">{resumeTarget.sub.name}</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold tracking-tight truncate">
                  {resumeTarget.ch.name}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-[#F0F0EC] dark:bg-[#1C202B] text-xs font-bold tabular-nums shrink-0">
                {pct}%
              </span>
            </div>

            <div className="space-y-2">
              <div className="h-2 rounded-full bg-[#F0F0EC] dark:bg-[#1C202B] overflow-hidden">
                <div className={`h-full rounded-full ${theme.bar}`} style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                <span>ทำไปแล้ว {chStats.answered} จาก {chStats.total} ข้อ</span>
                {chStats.graded > 0 && (
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    ถูก {chStats.correct} • ผิด {chStats.wrong}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onOpenChapter(resumeTarget.sub.id, resumeTarget.ch.id)}
                className={`flex-1 min-h-[48px] px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
              >
                <span>ทำข้อสอบต่อ</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onOpenQuickAction}
                className="min-h-[48px] px-4 rounded-xl bg-[#F0F0EC] dark:bg-[#1C202B] hover:bg-slate-200/80 dark:hover:bg-[#252A38] text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>/</span>
                <Camera className="w-4 h-4" />
                <span>สร้างหรือสแกน</span>
              </button>
            </div>
          </section>
        );
      })() : (
        <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-5">
          <div className="space-y-1.5 max-w-lg">
            <h2 className="text-xl font-bold tracking-tight">พร้อมเริ่มทำโจทย์หรือยัง?</h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              เลือกหนังสือจากคลังกลางที่มีบทเรียนและเฉลยพร้อมตรวจ หรือสร้างกระดาษคำตอบชุดใหม่เพื่อทำในแอปและสแกน OMR ได้ทันที
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            {showCatalog && (
              <button
                type="button"
                onClick={onGoToCatalog}
                className={`min-h-[48px] px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
              >
                <BookMarked className="w-4 h-4" />
                <span>เลือกจากคลังหนังสือกลาง</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenQuickAction}
              className="min-h-[48px] px-5 rounded-xl bg-[#F0F0EC] dark:bg-[#1C202B] text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>สร้างกระดาษคำตอบเอง</span>
            </button>
          </div>
        </section>
      )}

      {/* 2. Calm Inline Study Pulse (3 Quiet Metrics -> taps into Library Stats) */}
      {stats.totalChapters > 0 && (
        <button
          type="button"
          onClick={onGoToLibrary}
          className="w-full text-left bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-indigo-400/60 rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] grid grid-cols-3 divide-x divide-black/[0.06] dark:divide-white/[0.07] transition-colors"
        >
          <div className="pr-3">
            <div className="text-[11px] font-medium text-slate-500">ความแม่นยำ</div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
              {stats.overallAccuracy !== null ? `${stats.overallAccuracy}%` : '—'}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[11px] font-medium text-slate-500">ทำไปแล้ว</div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
              {stats.totalAnswered}
              <span className="text-xs font-normal text-slate-400 ml-1">ข้อ</span>
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[11px] font-medium text-slate-500">รอซ่อม</div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5 text-rose-600 dark:text-rose-400">
              {stats.totalWrong}
              <span className="text-xs font-normal text-slate-400 ml-1">ข้อ</span>
            </div>
          </div>
        </button>
      )}

      {/* 3. Quick Mistake Repair (Top 3 chapters needing attention) */}
      {stats.mistakeChapters.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <span>ซ่อมข้อผิดด่วน</span>
            </h2>
            <button
              type="button"
              onClick={onGoToLibrary}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              ดูสถิติทั้งหมด
            </button>
          </div>

          <div className="space-y-2">
            {stats.mistakeChapters.slice(0, 3).map((item) => (
              <div
                key={`${item.subjectId}-${item.chapterId}`}
                className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[11px] text-slate-500 truncate">{item.subjectName}</div>
                  <div className="text-sm font-semibold truncate">{item.chapterName}</div>
                  <div className="text-xs text-rose-600 dark:text-rose-400 font-semibold tabular-nums mt-0.5">
                    ผิด {item.wrongCount} ข้อ
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartRetakeChapter(item.subjectId, item.chapterId)}
                  className="min-h-[40px] px-3.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ซ่อมเลย</span>
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Featured Books from Central Catalog */}
      {showCatalog && featuredBooks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>หนังสือใหม่จากคลังกลาง</span>
            </h2>
            <button
              type="button"
              onClick={onGoToCatalog}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              ดูทั้งหมด
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {featuredBooks.map((book) => {
              const spine = ACCENT_THEMES[book.coverAccent || 'indigo'].swatch;
              const totalQ = book.chapters.reduce((s, c) => s + c.numQuestions, 0);
              return (
                <div
                  key={book.id}
                  className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex gap-3">
                    <div className={`w-1.5 rounded-full shrink-0 ${spine}`} />
                    <div className="min-w-0 space-y-1">
                      <span className="text-[11px] font-semibold text-slate-500">
                        {book.subjectCategory}
                      </span>
                      <h3 className="text-sm font-bold leading-snug line-clamp-2">{book.title}</h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {book.chapters.length} บท • {totalQ} ข้อ
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSyncBook(book)}
                    className="w-full min-h-[38px] rounded-xl bg-[#F0F0EC] dark:bg-[#1C202B] hover:bg-indigo-600 hover:text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>เพิ่มเข้าคลัง</span>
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
