'use client';

import { ArrowRight, BookMarked, BookOpen, Plus, RefreshCw } from 'lucide-react';
import { ACCENT_THEMES, type AccentPalette } from '@/components/theme';
import { getChapterStats, getSubjectStats } from '@/lib/storage/db';
import type { CatalogBook, StudentLocalDB, Subject } from '@/types/domain';

interface LibraryViewProps {
  db: StudentLocalDB;
  catalogBooks: CatalogBook[];
  showCatalogShortcut: boolean;
  theme: AccentPalette;
  onOpenSubject: (subjectId: string) => void;
  onOpenChapter: (subjectId: string, chapterId: string) => void;
  onOpenCreate: () => void;
  onGoToCatalog: () => void;
  onSyncBook: (book: CatalogBook) => void;
}

export function LibraryView({
  db,
  catalogBooks,
  showCatalogShortcut,
  theme,
  onOpenSubject,
  onOpenChapter,
  onOpenCreate,
  onGoToCatalog,
  onSyncBook,
}: LibraryViewProps) {
  const catalogById = new Map(catalogBooks.map((b) => [b.id, b]));

  // Find last opened chapter for zero-friction Resume card
  const resumeTarget = (() => {
    if (db.lastOpened) {
      const sub = db.subjects.find((s) => s.id === db.lastOpened?.subjectId);
      const ch = sub?.chapters.find((c) => c.id === db.lastOpened?.chapterId);
      if (sub && ch) return { sub, ch };
    }
    const latestSub = db.subjects[0];
    const latestCh = latestSub?.chapters[0];
    if (latestSub && latestCh) return { sub: latestSub, ch: latestCh };
    return null;
  })();

  const getBookUpdate = (sub: Subject): CatalogBook | null => {
    if (!sub.catalogBookId) return null;
    const remote = catalogById.get(sub.catalogBookId);
    if (!remote) return null;
    if (remote.version > (sub.catalogVersion ?? 0)) return remote;
    return null;
  };

  if (db.subjects.length === 0) {
    return (
      <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-6 sm:p-10 text-center space-y-5 max-w-xl mx-auto mt-4">
        <BookOpen className="w-9 h-9 text-slate-400 mx-auto" />
        <div className="space-y-1.5">
          <h2 className="text-lg font-bold">เริ่มต้นฝึกทำโจทย์จากหนังสือของคุณ</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            เลือกหนังสือสำเร็จรูปจากคลังกลางที่มีบทเรียนและเฉลยพร้อมตรวจ หรือสร้างกระดาษคำตอบของตัวเองได้ทันที
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5">
          {showCatalogShortcut && (
            <button
              type="button"
              onClick={onGoToCatalog}
              className={`min-h-[46px] px-5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
            >
              <BookMarked className="w-4 h-4" />
              <span>เลือกจากคลังหนังสือกลาง</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenCreate}
            className="min-h-[46px] px-5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-sm font-semibold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างกระดาษคำตอบเอง</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Attention #1: Resume Last Active Chapter */}
      {resumeTarget && (() => {
        const st = getChapterStats(resumeTarget.ch);
        const pct = st.total > 0 ? Math.round((st.answered / st.total) * 100) : 0;
        return (
          <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span>ทำต่อล่าสุด</span>
                <span>•</span>
                <span className="truncate">{resumeTarget.sub.name}</span>
              </div>
              <h2 className="text-base sm:text-lg font-bold truncate">{resumeTarget.ch.name}</h2>
              <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
                <span>ตอบแล้ว {st.answered}/{st.total} ({pct}%)</span>
                {st.graded > 0 && (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    ถูก {st.correct} • ผิด {st.wrong}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onOpenChapter(resumeTarget.sub.id, resumeTarget.ch.id)}
              className={`min-h-[46px] px-5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 ${theme.btn}`}
            >
              <span>เปิดทำต่อ</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>
        );
      })()}

      {/* Attention #2: Books & Subjects Shelf */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-700 dark:text-slate-200 tabular-nums">
            หนังสือและวิชาของฉัน ({db.subjects.length})
          </h2>
          {showCatalogShortcut && catalogBooks.length > 0 && (
            <button
              type="button"
              onClick={onGoToCatalog}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
            >
              <BookMarked className="w-3.5 h-3.5" />
              <span>เพิ่มจากคลังกลาง</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {db.subjects.map((sub) => {
            const st = getSubjectStats(sub);
            const pct = st.total > 0 ? Math.round((st.answered / st.total) * 100) : 0;
            const updateBook = getBookUpdate(sub);
            const spine = ACCENT_THEMES[sub.coverAccent || 'indigo'].swatch;

            return (
              <div
                key={sub.id}
                className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400 dark:hover:border-indigo-500/60 rounded-xl overflow-hidden flex flex-col transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenSubject(sub.id)}
                  className="text-left p-4 flex-1 flex gap-3"
                >
                  {/* Subtle Book Spine Motif */}
                  <div className={`w-1.5 rounded-full shrink-0 ${spine}`} aria-hidden="true" />
                  <div className="flex-1 min-w-0 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm leading-snug line-clamp-2">{sub.name}</h3>
                        <p className="text-xs text-slate-500 tabular-nums mt-0.5 truncate">
                          {sub.catalogCategory ? `${sub.catalogCategory} • ` : ''}
                          {st.chapters} บท • {st.total} ข้อ
                        </p>
                      </div>
                      {st.accuracy !== null && (
                        <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold tabular-nums shrink-0">
                          {st.accuracy}%
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#262B36] overflow-hidden">
                        <div className={`h-full ${spine}`} style={{ width: `${pct}%` }} />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                        <span>ตอบแล้ว {st.answered}/{st.total}</span>
                        {st.wrong > 0 && (
                          <span className="text-rose-600 dark:text-rose-400 font-semibold">
                            ผิด {st.wrong} ข้อ
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </button>

                {/* Inline Non-Destructive Sync Banner when Admin updates the book */}
                {updateBook && (
                  <div className="px-4 py-2 bg-indigo-50 dark:bg-indigo-500/10 border-t border-indigo-200 dark:border-indigo-500/25 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">
                      คลังกลางอัปเดตเป็น v{updateBook.version}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSyncBook(updateBook)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>อัปเดต</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
