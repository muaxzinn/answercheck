'use client';

import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookMarked,
  BookOpen,
  Camera,
  CheckCircle2,
  Download,
  Flame,
  HelpCircle,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Target,
} from 'lucide-react';
import { BrandLogo } from '@/components/brand/BrandLogo';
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
      {/* 1. Daily Goal & Study Streak Strip */}
      <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-bold flex items-center gap-1.5">
              <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>เป้าหมายฝึกทำโจทย์วันนี้</span>
            </span>
            <span className="font-mono font-bold tabular-nums">
              {stats.todayQuestionsCount} / {dailyGoal} ข้อ • {dailyPct}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-[#F0F0EC] dark:bg-[#1C202B] overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-300 ${
                dailyPct >= 100 ? 'bg-emerald-600' : theme.bar
              }`}
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-2.5 sm:pl-4 sm:border-l border-black/[0.06] dark:border-white/[0.07]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold tabular-nums">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>ต่อเนื่อง {stats.studyStreakDays} วัน</span>
          </div>
          <button
            type="button"
            onClick={onOpenGuide}
            className="min-h-[36px] px-3 rounded-xl bg-[#F0F0EC] dark:bg-[#1C202B] hover:bg-slate-200/80 dark:hover:bg-[#252A38] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            <span>คู่มือใช้งาน</span>
          </button>
        </div>
      </section>

      {/* 2. Primary Hero Card: Continue Studying OR Welcome */}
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
                  <span className="truncate">ทำต่อล่าสุด • {resumeTarget.sub.name}</span>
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
                <span>
                  ตอบแล้ว {chStats.answered}/{chStats.total} ข้อ
                  {chStats.keyCount > 0 ? ` • มีเฉลยพร้อมตรวจ` : ' • ยังไม่ตั้งเฉลย'}
                </span>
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
                <span>เปิดทำข้อสอบต่อ</span>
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
                <span>สร้างชุดใหม่ / สแกน OMR</span>
              </button>
            </div>
          </section>
        );
      })() : (
        <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-6 sm:p-7 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-5">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-xl font-bold tracking-tight">
              เปลี่ยนหนังสือโจทย์ทุกเล่ม ให้เป็นระบบฝึกสอบอัตโนมัติ
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              ไม่ต้องเสียเวลาตีตารางจดคำตอบในเศษกระดาษ เลือกหนังสือจากคลังกลางหรือสร้างกระดาษคำตอบเพื่อกดทำบนจอ ปริ้นกระดาษ A4 ออกมาฝนจริง ส่องกล้องสแกนตรวจคะแนน และซ่อมเฉพาะข้อที่ผิดได้ไม่จำกัดรอบ
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {showCatalog && (
              <button
                type="button"
                onClick={onGoToCatalog}
                className={`min-h-[46px] px-5 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 ${theme.btn}`}
              >
                <BookMarked className="w-4 h-4" />
                <span>เลือกจากคลังหนังสือกลาง</span>
              </button>
            )}
            <button
              type="button"
              onClick={onOpenQuickAction}
              className="min-h-[46px] px-4 rounded-xl bg-[#F0F0EC] dark:bg-[#1C202B] text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>สร้างชุดข้อสอบเอง</span>
            </button>
            <button
              type="button"
              onClick={onLoadSampleChapter}
              className="min-h-[46px] px-4 rounded-xl border border-emerald-300 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>โหลดชุดทดลอง 10 ข้อ</span>
            </button>
          </div>
        </section>
      )}

      {/* 2.5 Free Universal OMR Answer Sheets Hub */}
      {universalTemplates.length > 0 && onPrintUniversalTemplate && (
        <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] space-y-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <BrandLogo size={38} />
              <div className="min-w-0">
                <h2 className="text-sm sm:text-base font-bold truncate">
                  แจกกระดาษคำตอบส่วนกลาง ฟรี
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  กระดาษคำตอบ PDF มาตรฐาน ใช้ฝนและสแกนได้กับข้อสอบทุกชุด
                </p>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold shrink-0">
              <Download className="w-3.5 h-3.5" />
              <span>PDF พร้อมปริ้น</span>
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {universalTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onPrintUniversalTemplate(tpl)}
                className="group text-left p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-black/[0.06] dark:border-white/[0.07] hover:border-indigo-500 transition-colors flex flex-col justify-between gap-2.5"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {tpl.title}
                    </span>
                    {tpl.badge && (
                      <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold shrink-0">
                        {tpl.badge}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                    {tpl.subtitle}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-black/[0.05] dark:border-white/[0.06] text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                  <span className="font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    {tpl.choices.join(" ")}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Printer className="w-3.5 h-3.5" />
                    <span>ปริ้น / PDF</span>
                  </span>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 3. Calm Inline Study Pulse */}
      {stats.totalChapters > 0 && (
        <button
          type="button"
          onClick={onGoToLibrary}
          className="w-full text-left bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-indigo-400/60 rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(0,0,0,0.04)] grid grid-cols-3 divide-x divide-black/[0.06] dark:divide-white/[0.07] transition-colors"
        >
          <div className="pr-3">
            <div className="text-[11px] font-medium text-slate-500">ความแม่นยำรวม</div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
              {stats.overallAccuracy !== null ? `${stats.overallAccuracy}%` : '—'}
            </div>
          </div>
          <div className="px-3">
            <div className="text-[11px] font-medium text-slate-500">ทำสะสมทั้งหมด</div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5">
              {stats.totalAnswered}
              <span className="text-xs font-normal text-slate-400 ml-1">ข้อ</span>
            </div>
          </div>
          <div className="pl-3">
            <div className="text-[11px] font-medium text-slate-500">ข้อผิดรอซ่อม</div>
            <div className="text-xl sm:text-2xl font-bold tabular-nums mt-0.5 text-rose-600 dark:text-rose-400">
              {stats.totalWrong}
              <span className="text-xs font-normal text-slate-400 ml-1">ข้อ</span>
            </div>
          </div>
        </button>
      )}

      {/* 4. Quick Mistake Repair */}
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
              ดูสถิติในคลังทั้งหมด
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

      {/* 5. Featured Books from Central Catalog */}
      {showCatalog && featuredBooks.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>หนังสือแนะนำจากคลังกลาง</span>
            </h2>
            <button
              type="button"
              onClick={onGoToCatalog}
              className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              ดูทั้งหมด ({catalogBooks.length})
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

      {/* 6. Visual How-It-Works & Hybrid Guide Cards */}
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">วิธีใช้งานระบบไฮบริดให้คุ้มที่สุด</h2>
          <button
            type="button"
            onClick={onOpenGuide}
            className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            อ่านคู่มือฉบับเต็ม
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Printer className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm">1. ทำบนจอ หรือ ปริ้น A4</div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              แตะฝนคำตอบบนมือถือ/แท็บเล็ตพร้อมเลื่อนข้ออัตโนมัติ หรือสั่งปริ้นกระดาษ OMR ขนาด A4 ออกมาฝึกฝนด้วยดินสอจริง
            </p>
          </div>

          <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm">2. ตั้งเฉลย & ส่องกล้องล็อกอัตโนมัติ</div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              วางเฉลยท้ายเล่มครั้งเดียว แล้วส่องกล้องให้เห็น 4 มุมดำ ระบบล็อกมุมถ่ายเองและคำนวณคะแนนสดให้ทันที
            </p>
          </div>

          <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 space-y-2">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div className="font-bold text-sm">3. ซ่อมเฉพาะข้อผิดไม่จำกัดรอบ</div>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
              ระบบแยกข้อที่ผิดเข้าคลังอัตโนมัติ กดซ่อมเฉพาะข้อที่ผิดโดยใช้เฉลยเดิมตรวจซ้ำทันทีจนกว่าจะได้เต็ม 100%
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
