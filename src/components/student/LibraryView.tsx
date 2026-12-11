'use client';

import { useState } from 'react';
import { BarChart3, BookMarked, BookOpen, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { ACCENT_THEMES, type AccentPalette } from '@/components/theme';
import { getSubjectStats } from '@/lib/storage/db';
import { DEMO_SANDBOX_SUBJECT_ID } from '@/lib/onboarding/tours';
import type { CatalogBook, StudentLocalDB, Subject } from '@/types/domain';
import { AnalyticsView } from './AnalyticsView';

interface LibraryViewProps {
  db: StudentLocalDB;
  catalogBooks: CatalogBook[];
  showCatalogShortcut: boolean;
  theme: AccentPalette;
  onOpenSubject: (subjectId: string) => void;
  onOpenChapter: (subjectId: string, chapterId: string) => void;
  onStartRetakeChapter: (subjectId: string, chapterId: string) => void;
  onOpenCreate: () => void;
  onGoToCatalog: () => void;
  onSyncBook: (book: CatalogBook) => void;
  onDeleteSubject: (subjectId: string) => void;
}

export function LibraryView({
  db,
  catalogBooks,
  showCatalogShortcut,
  theme,
  onOpenSubject,
  onOpenChapter,
  onStartRetakeChapter,
  onOpenCreate,
  onGoToCatalog,
  onSyncBook,
  onDeleteSubject,
}: LibraryViewProps) {
  const [subTab, setSubTab] = useState<'books' | 'stats'>('books');
  const catalogById = new Map(catalogBooks.map((b) => [b.id, b]));

  const getBookUpdate = (sub: Subject): CatalogBook | null => {
    if (!sub.catalogBookId) return null;
    const remote = catalogById.get(sub.catalogBookId);
    if (!remote) return null;
    if (remote.version > (sub.catalogVersion ?? 0)) return remote;
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Integrated Segmented Switch: Books/Subjects vs Stats inside Library + Direct Create Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          data-tour="lib-tabs"
          role="tablist"
          aria-label="มุมมองในคลังของฉัน"
          className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EAEAE6] dark:bg-[#13161D] border border-black/[0.05] dark:border-white/[0.07] sm:w-80"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'books'}
            onClick={() => setSubTab('books')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              subTab === 'books'
                ? 'bg-white dark:bg-[#1E2330] text-[#18181B] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span className="tabular-nums">หนังสือ & วิชา ({db.subjects.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'stats'}
            onClick={() => setSubTab('stats')}
            className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
              subTab === 'stats'
                ? 'bg-white dark:bg-[#1E2330] text-[#18181B] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>สถิติ & คลังข้อผิด</span>
          </button>
        </div>

        <button
          type="button"
          data-tour="lib-create-btn"
          onClick={onOpenCreate}
          className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${theme.btn}`}
        >
          <Plus className="w-4 h-4" />
          <span>เพิ่มชุดใหม่ในคลัง</span>
        </button>
      </div>

      {subTab === 'stats' ? (
        <AnalyticsView
          db={db}
          theme={theme}
          onStartRetakeChapter={onStartRetakeChapter}
          onOpenChapter={onOpenChapter}
        />
      ) : db.subjects.length === 0 ? (
        <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-8 text-center space-y-4 max-w-lg mx-auto mt-4">
          <BookOpen className="w-9 h-9 text-slate-400 mx-auto" />
          <div className="space-y-1">
            <h2 className="text-base font-bold">คลังของคุณยังว่างอยู่</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              เพิ่มหนังสือจากคลังกลางหรือกดสร้างชุดข้อสอบใหม่ได้เลย
            </p>
          </div>
          <div className="flex flex-col sm:flex-row justify-center gap-2.5">
            {showCatalogShortcut && (
              <button
                type="button"
                onClick={onGoToCatalog}
                className={`min-h-[44px] px-4 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${theme.btn}`}
              >
                <BookMarked className="w-4 h-4" />
                <span>เลือกจากคลังหนังสือกลาง</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenCreate}
              className="min-h-[44px] px-4 rounded-xl bg-[#F0F0EC] dark:bg-[#1C202B] text-xs font-semibold inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>สร้างชุดข้อสอบเอง</span>
            </button>
          </div>
        </div>
      ) : (
        <div data-tour="lib-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {db.subjects.map((sub) => {
            const st = getSubjectStats(sub);
            const pct = st.total > 0 ? Math.round((st.answered / st.total) * 100) : 0;
            const updateBook = getBookUpdate(sub);
            const palette = ACCENT_THEMES[sub.coverAccent || 'indigo'];

            return (
              <div
                key={sub.id}
                className="relative bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-indigo-400/70 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col transition-colors"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSubject(sub.id);
                  }}
                  data-tour={sub.id === DEMO_SANDBOX_SUBJECT_ID ? 'demo-delete-btn' : undefined}
                  aria-label={`ลบวิชา ${sub.name}`}
                  title="ลบออกจากคลัง"
                  className="absolute top-3 right-3 z-10 w-10 h-10 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 flex items-center justify-center transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenSubject(sub.id)}
                  className="text-left p-4 sm:p-5 pr-12 flex-1 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-11 rounded-xl ${palette.solid} flex items-center justify-center shrink-0 font-bold text-sm`}
                    >
                      {sub.name.slice(0, 2)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-[15px] leading-snug line-clamp-2">
                          {sub.name}
                        </h3>
                        {st.accuracy !== null && (
                          <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold tabular-nums shrink-0">
                            {st.accuracy}%
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 tabular-nums mt-0.5 truncate">
                        {sub.catalogCategory ? `${sub.catalogCategory} • ` : ''}
                        {st.chapters} ชุด • {st.total} ข้อ
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="h-1.5 rounded-full bg-[#F0F0EC] dark:bg-[#1C202B] overflow-hidden">
                      <div className={`h-full rounded-full ${palette.swatch}`} style={{ width: `${pct}%` }} />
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
                </button>

                {updateBook && (
                  <div className="px-4 py-2.5 bg-indigo-50 dark:bg-indigo-500/10 border-t border-indigo-200/70 dark:border-indigo-500/25 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 tabular-nums">
                      มีอัปเดต v{updateBook.version} จากคลังกลาง
                    </span>
                    <button
                      type="button"
                      onClick={() => onSyncBook(updateBook)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold"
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
      )}
    </div>
  );
}
