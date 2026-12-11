'use client';

import { useMemo, useState } from 'react';
import {
  BookMarked,
  Check,
  Download,
  ExternalLink,
  RefreshCw,
  Search,
  Lock,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ACCENT_THEMES, type AccentPalette } from '@/components/theme';
import { getOfficialSourceMeta } from '@/lib/catalog/source-meta';
import type { CatalogBook, Subject } from '@/types/domain';

interface CatalogViewProps {
  books: CatalogBook[];
  loading: boolean;
  localSubjects: Subject[];
  theme: AccentPalette;
  onSyncBook: (book: CatalogBook) => void;
  onOpenLocalSubject: (subjectId: string) => void;
}

export function CatalogView({
  books,
  loading,
  localSubjects,
  theme,
  onSyncBook,
  onOpenLocalSubject,
}: CatalogViewProps) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ทั้งหมด');
  const [previewBook, setPreviewBook] = useState<CatalogBook | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>(['ทั้งหมด']);
    for (const b of books) {
      if (b.subjectCategory) set.add(b.subjectCategory);
    }
    return [...set];
  }, [books]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      if (category !== 'ทั้งหมด' && b.subjectCategory !== category) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.subjectCategory.toLowerCase().includes(q) ||
        b.publisher.toLowerCase().includes(q) ||
        b.description.toLowerCase().includes(q) ||
        (b.sourceLabel || '').toLowerCase().includes(q)
      );
    });
  }, [books, search, category]);

  const localByCatalogId = useMemo(() => {
    const map = new Map<string, Subject>();
    for (const s of localSubjects) {
      if (s.catalogBookId) map.set(s.catalogBookId, s);
    }
    return map;
  }, [localSubjects]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-44 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Compact 1-Line Official Hub Caption */}
      <div data-tour="cat-hub-caption" className="flex items-center gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
        <span className="truncate">
          ตัวกลางลิงก์ข้อสอบจริงทางการ พร้อมคลังเฉลยตรวจอัตโนมัติ
        </span>
      </div>

      {/* Search + Category Chips */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            data-tour="cat-search"
            placeholder="ค้นหาชื่อข้อสอบ หรือหน่วยงาน..."
            className="w-full min-h-[46px] pl-10 pr-4 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        {categories.length > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold border shrink-0 transition-colors ${
                  category === cat
                    ? theme.badge
                    : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#161920] border border-dashed border-[#D6D6D0] dark:border-[#262B36] rounded-xl p-8 text-center space-y-2">
          <BookMarked className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold">ยังไม่มีชุดข้อสอบในหมวดนี้</p>
          <p className="text-xs text-slate-500">
            ผู้ดูแลระบบสามารถเพิ่มลิงก์ทางการและคลังเฉลยเข้าคลังกลางได้จาก Admin Console
          </p>
        </div>
      ) : (
        <div data-tour="cat-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((book) => {
            const local = localByCatalogId.get(book.id);
            const hasUpdate = Boolean(local && book.version > (local.catalogVersion ?? 0));
            const totalQ = book.chapters.reduce((sum, c) => sum + c.numQuestions, 0);
            const totalKeys = book.chapters.reduce(
              (sum, c) => sum + Object.keys(c.answerKey).length,
              0
            );
            const spine = ACCENT_THEMES[book.coverAccent || 'indigo'].swatch;
            const sourceMeta = getOfficialSourceMeta(book.sourceType);

            return (
              <div
                key={book.id}
                className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <button
                  type="button"
                  onClick={() => setPreviewBook(book)}
                  className="text-left flex gap-3"
                >
                  <div className={`w-1.5 rounded-full shrink-0 ${spine}`} aria-hidden="true" />
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2 py-0.5 rounded bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-[11px] font-semibold">
                        {book.subjectCategory}
                      </span>
                      {book.sourceUrl && (
                        <span
                          className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${sourceMeta.badgeClass}`}
                        >
                          {sourceMeta.shortLabel}
                        </span>
                      )}
                      <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                        v{book.version}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm leading-snug line-clamp-2">{book.title}</h3>
                    {(book.publisher || book.edition) && (
                      <p className="text-xs text-slate-500 truncate">
                        {[book.publisher, book.edition].filter(Boolean).join(' • ')}
                      </p>
                    )}
                    <p className="text-xs text-slate-500 tabular-nums">
                      {book.chapters.length} ชุด • {totalQ} ข้อ
                      {totalKeys > 0 ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                          {' '}
                          • คลังเฉลย {totalKeys} ข้อ
                        </span>
                      ) : null}
                    </p>
                  </div>
                </button>

                <div className="flex items-center gap-2 pt-2 border-t border-[#E5E5E0] dark:border-[#262B36]">
                  {book.sourceUrl && (
                    <a
                      href={book.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={book.sourceLabel || sourceMeta.description}
                      className="min-h-[40px] px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold inline-flex items-center justify-center gap-1 shrink-0"
                    >
                      <span>ลิงก์ทางการ</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {book.locked ? (
                    <button
                      type="button"
                      onClick={() => onSyncBook(book)}
                      className="flex-1 min-h-[40px] px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>ปลดล็อก {(book.requiredTier || 'pro').toUpperCase()}</span>
                    </button>
                  ) : !local ? (
                    <button
                      type="button"
                      onClick={() => onSyncBook(book)}
                      className={`flex-1 min-h-[40px] px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${theme.btn}`}
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>เพิ่มเข้าคลัง</span>
                    </button>
                  ) : hasUpdate ? (
                    <button
                      type="button"
                      onClick={() => onSyncBook(book)}
                      className="flex-1 min-h-[40px] px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>อัปเดต v{book.version}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenLocalSubject(local.id)}
                      className="flex-1 min-h-[40px] px-3 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>เปิดทำข้อสอบ</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Book Detail Preview Sheet */}
      {previewBook && (() => {
        const local = localByCatalogId.get(previewBook.id);
        const hasUpdate = Boolean(local && previewBook.version > (local.catalogVersion ?? 0));
        const bookSourceMeta = getOfficialSourceMeta(previewBook.sourceType);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={previewBook.title}
            className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
          >
            <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl sm:rounded-xl w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {previewBook.subjectCategory} • v{previewBook.version}
                    </span>
                    {previewBook.sourceUrl && (
                      <span
                        className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${bookSourceMeta.badgeClass}`}
                      >
                        {bookSourceMeta.shortLabel}
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold mt-1">{previewBook.title}</h2>
                  {(previewBook.publisher || previewBook.edition) && (
                    <p className="text-xs text-slate-500 mt-0.5">
                      {[previewBook.publisher, previewBook.edition].filter(Boolean).join(' • ')}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewBook(null)}
                  aria-label="ปิด"
                  className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {previewBook.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {previewBook.description}
                  </p>
                )}

                {previewBook.sourceUrl && (
                  <div className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs font-bold">
                        {previewBook.sourceLabel || bookSourceMeta.shortLabel}
                      </p>
                      <p className="text-[11px] text-slate-500">{bookSourceMeta.description}</p>
                    </div>
                    <a
                      href={previewBook.sourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[38px] px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <span>เปิดเว็บทางการ</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                )}

                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-slate-500">
                    รายการชุดข้อสอบ &amp; ลิงก์ทางการ ({previewBook.chapters.length} ชุด)
                  </h3>
                  {previewBook.chapters.map((ch, i) => {
                    const keyCnt = Object.keys(ch.answerKey).length;
                    const chMeta = getOfficialSourceMeta(ch.sourceType || previewBook.sourceType);
                    return (
                      <div
                        key={ch.id}
                        className="px-3.5 py-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <span className="font-semibold block">
                              {i + 1}. {ch.title}
                            </span>
                            <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                              {ch.numQuestions} ข้อ ({ch.choices.join(' ')})
                            </div>
                          </div>
                          {keyCnt > 0 && (
                            <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-semibold tabular-nums shrink-0">
                              คลังเฉลย {keyCnt}/{ch.numQuestions}
                            </span>
                          )}
                        </div>

                        {ch.sourceUrl && (
                          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-black/[0.05] dark:border-white/[0.06]">
                            <span className="text-[11px] text-slate-500 truncate">
                              {ch.sourceLabel || chMeta.shortLabel}
                            </span>
                            <a
                              href={ch.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1 shrink-0"
                            >
                              <span>{chMeta.shortLabel}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="px-5 py-3.5 border-t border-[#E5E5E0] dark:border-[#262B36] pb-safe">
                <button
                  type="button"
                  onClick={() => {
                    onSyncBook(previewBook);
                    setPreviewBook(null);
                  }}
                  className={`w-full min-h-[46px] rounded-lg text-sm font-semibold ${theme.btn}`}
                >
                  {previewBook.locked
                    ? `กรอกรหัสปลดล็อก ${(previewBook.requiredTier || 'pro').toUpperCase()} เพื่อเพิ่มเล่มนี้เข้าคลัง`
                    : !local
                    ? 'เพิ่มชุดข้อสอบและคลังเฉลยนี้เข้าเครื่อง'
                    : hasUpdate
                      ? `อัปเดตเป็น v${previewBook.version} (เก็บคำตอบ & ไฟล์แนบเดิมไว้ครบ)`
                      : 'ซิงก์ข้อมูลล่าสุดอีกครั้ง'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
