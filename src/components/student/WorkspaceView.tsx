'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Camera,
  Check,
  ClipboardCheck,
  ClipboardPaste,
  Clock,
  Copy,
  Flag,
  Grid2X2,
  History,
  Printer,
  Scissors,
  X,
  XCircle,
} from 'lucide-react';
import type { AccentPalette } from '@/components/theme';
import { parseBulkAnswerKey } from '@/lib/storage/catalog-sync';
import {
  applyAnswerKeyGrading,
  getChapterStats,
  prepareChapterReset,
  recordChapterAttempt,
} from '@/lib/storage/db';
import type {
  Chapter,
  FeatureFlags,
  GradeMark,
  StudentLocalDB,
  Subject,
} from '@/types/domain';

interface WorkspaceViewProps {
  subject: Subject;
  chapter: Chapter;
  retakeOnlyWrong: boolean;
  theme: AccentPalette;
  settings: StudentLocalDB['settings'];
  flags: FeatureFlags;
  wsTab: 'answer' | 'grade' | 'history';
  setWsTab: (t: 'answer' | 'grade' | 'history') => void;
  elapsedSec: number;
  helpersOpen: boolean;
  onBack: () => void;
  onOpenPrint: () => void;
  onOpenScan: () => void;
  onOpenHelpers: () => void;
  onUpdateChapter: (updater: (ch: Chapter) => Chapter) => void;
  onClearRetakeFilter: () => void;
  showToast: (m: string) => void;
}

export function WorkspaceView({
  subject,
  chapter,
  retakeOnlyWrong,
  theme,
  settings,
  flags,
  wsTab,
  setWsTab,
  elapsedSec,
  helpersOpen,
  onBack,
  onOpenPrint,
  onOpenScan,
  onOpenHelpers,
  onUpdateChapter,
  onClearRetakeFilter,
  showToast,
}: WorkspaceViewProps) {
  const [gradeSubMode, setGradeSubMode] = useState<'key' | 'manual'>('key');
  const [eliminateMode, setEliminateMode] = useState(false);
  const [answerFilter, setAnswerFilter] = useState<'all' | 'unanswered' | 'flagged'>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | 'correct' | 'wrong'>('all');
  const [jumpMapOpen, setJumpMapOpen] = useState(false);
  const [bulkKeyOpen, setBulkKeyOpen] = useState(false);
  const [bulkKeyText, setBulkKeyText] = useState('');
  const [scanNeedsKeyBanner, setScanNeedsKeyBanner] = useState(false);

  const handleRequestScan = () => {
    if (stats.keyCount === 0) {
      setScanNeedsKeyBanner(true);
      setWsTab('grade');
      setGradeSubMode('key');
      setBulkKeyOpen(true);
      showToast('กรุณาตั้งเฉลยล่วงหน้าก่อนสแกน OMR');
      return;
    }
    setScanNeedsKeyBanner(false);
    onOpenScan();
  };

  const stats = useMemo(() => getChapterStats(chapter), [chapter]);

  const visibleQuestions = useMemo(() => {
    return chapter.questions.filter((q) => {
      if (retakeOnlyWrong && q.grade === 'correct') return false;
      if (wsTab === 'answer') {
        if (answerFilter === 'unanswered') return !q.answer;
        if (answerFilter === 'flagged') return q.flagged;
      } else if (wsTab === 'grade') {
        if (gradeFilter === 'correct') return q.grade === 'correct';
        if (gradeFilter === 'wrong') return q.grade === 'wrong';
      }
      return true;
    });
  }, [chapter.questions, retakeOnlyWrong, wsTab, answerFilter, gradeFilter]);

  const handleToggleAnswer = (qNum: number, choice: string) => {
    onUpdateChapter((ch) => {
      const nextQs = ch.questions.map((q) => {
        if (q.num !== qNum) return q;
        if (eliminateMode) {
          const exists = q.eliminated.includes(choice);
          return {
            ...q,
            eliminated: exists
              ? q.eliminated.filter((c) => c !== choice)
              : [...q.eliminated, choice],
          };
        }
        const nextAnswer = q.answer === choice ? null : choice;
        const expected = ch.answerKey?.[qNum];
        const nextGrade: GradeMark =
          expected && flags.answer_key_auto_grade
            ? nextAnswer
              ? nextAnswer === expected
                ? 'correct'
                : 'wrong'
              : null
            : q.grade;
        return { ...q, answer: nextAnswer, grade: nextGrade };
      });
      return { ...ch, questions: nextQs, updatedAt: Date.now() };
    });
  };

  const handleSetAnswerKey = (qNum: number, choice: string) => {
    onUpdateChapter((ch) => {
      const nextKey = { ...(ch.answerKey || {}) };
      if (nextKey[qNum] === choice) {
        delete nextKey[qNum];
      } else {
        nextKey[qNum] = choice;
      }
      const gradedQs = applyAnswerKeyGrading(ch.questions, nextKey);
      return { ...ch, answerKey: nextKey, questions: gradedQs, updatedAt: Date.now() };
    });
  };

  const handleApplyBulkKey = () => {
    const parsed = parseBulkAnswerKey(bulkKeyText, chapter.choices, chapter.questions.length);
    const count = Object.keys(parsed).length;
    if (count === 0) {
      showToast('ไม่พบรูปแบบเฉลยที่ตรงกับตัวเลือกของบทนี้');
      return;
    }
    onUpdateChapter((ch) => {
      const mergedKey = { ...(ch.answerKey || {}), ...parsed };
      const gradedQs = applyAnswerKeyGrading(ch.questions, mergedKey);
      return { ...ch, answerKey: mergedKey, questions: gradedQs, updatedAt: Date.now() };
    });
    setBulkKeyText('');
    setBulkKeyOpen(false);
    showToast(`นำเข้าเฉลย ${count} ข้อ และตรวจคะแนนให้ทันทีแล้ว`);
  };

  const handleManualGrade = (qNum: number, mark: 'correct' | 'wrong') => {
    onUpdateChapter((ch) => ({
      ...ch,
      questions: ch.questions.map((q) =>
        q.num === qNum ? { ...q, grade: q.grade === mark ? null : mark } : q
      ),
      updatedAt: Date.now(),
    }));
  };

  const handleSaveAttempt = () => {
    onUpdateChapter((ch) =>
      recordChapterAttempt(ch, {
        mode: retakeOnlyWrong ? 'retake' : 'full',
        source: 'digital',
        score: stats.correct,
        total: stats.total,
        durationSec: elapsedSec,
      })
    );
    showToast(`บันทึกคะแนน ${stats.correct}/${stats.total} แล้ว`);
  };

  const handleCopySummary = () => {
    const wrongNums = chapter.questions.filter((q) => q.grade === 'wrong').map((q) => q.num);
    const text = [
      `AnswerCheck — ${subject.name} : ${chapter.name}`,
      `คะแนน: ${stats.correct}/${stats.total} (${stats.accuracy ?? 0}%)`,
      wrongNums.length ? `ข้อที่ผิด: ${wrongNums.join(', ')}` : 'ไม่มีข้อผิด',
    ].join('\n');
    navigator.clipboard.writeText(text);
    showToast('คัดลอกสรุปคะแนนแล้ว');
  };

  const scrollToQuestion = (num: number) => {
    setJumpMapOpen(false);
    const el = document.getElementById(`q-row-${num}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const pct = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;

  return (
    <div className="min-h-dvh pb-24 md:pb-12">
      {/* Distraction-Free Focus Header */}
      <header className="no-print sticky top-0 z-30 pt-safe bg-white dark:bg-[#161920] border-b border-[#E5E5E0] dark:border-[#262B36]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="กลับหน้ารวมบทเรียน"
              className="w-10 h-10 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold truncate">{chapter.name}</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                {subject.name} • ตอบ {stats.answered}/{stats.total}
                {stats.graded > 0 ? ` • ถูก ${stats.correct} ผิด ${stats.wrong}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setJumpMapOpen((o) => !o)}
              aria-label="แผนที่ข้อสอบ"
              className={`min-h-[40px] px-2.5 sm:px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 ${
                jumpMapOpen
                  ? theme.badge
                  : 'border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B]'
              }`}
            >
              <Grid2X2 className="w-4 h-4" />
              <span className="hidden sm:inline">ข้ามข้อ</span>
            </button>

            {flags.omr_print_enabled && (
              <button
                type="button"
                onClick={onOpenPrint}
                aria-label="ปริ้นกระดาษ OMR"
                className="min-h-[40px] px-2.5 sm:px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span className="hidden md:inline">ปริ้น OMR</span>
              </button>
            )}

            {flags.omr_scanner_enabled && (
              <button
                type="button"
                onClick={handleRequestScan}
                className={`hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold ${theme.btn}`}
              >
                <Camera className="w-4 h-4" />
                <span>สแกน OMR</span>
              </button>
            )}

            {flags.study_helpers_enabled && (
              <button
                type="button"
                onClick={onOpenHelpers}
                className={`hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3 rounded-lg border text-xs font-semibold ${
                  helpersOpen
                    ? theme.badge
                    : 'border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B]'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>ตัวช่วย</span>
              </button>
            )}
          </div>
        </div>

        {/* Hairline Live Progress Indicator */}
        <div className="h-[3px] bg-slate-100 dark:bg-[#262B36]">
          <div
            className={`h-full transition-[width] duration-200 ${theme.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </header>

      <main
        className={`max-w-5xl mx-auto px-3 sm:px-5 pt-4 space-y-4 transition-[padding] duration-150 ${
          helpersOpen ? 'lg:pr-[400px]' : ''
        }`}
      >
        {/* Unified Single Mode Switch (Consistent across Mobile & Tablet!) */}
        <div
          role="tablist"
          aria-label="โหมดการทำงาน"
          className="no-print grid grid-cols-3 gap-1 p-1 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]"
        >
          {(
            [
              ['answer', '1. ทำข้อสอบ'],
              ['grade', '2. เฉลย & ตรวจ'],
              ['history', '3. ประวัติ & ซ่อม'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={wsTab === id}
              onClick={() => setWsTab(id)}
              className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                wsTab === id
                  ? theme.solid
                  : 'text-slate-600 dark:text-slate-400 hover:bg-[#F8F8F7] dark:hover:bg-[#1D212B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Collapsible Quick Question Jump Grid */}
        {jumpMapOpen && (
          <section className="no-print bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">แตะหมายเลขข้อเพื่อกระโดดไปทันที</span>
              <button
                type="button"
                onClick={() => setJumpMapOpen(false)}
                aria-label="ปิดแผนที่ข้อสอบ"
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
              {chapter.questions.map((q) => {
                const cls =
                  q.grade === 'correct'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : q.grade === 'wrong'
                      ? 'bg-rose-600 text-white border-rose-600'
                      : q.flagged
                        ? 'bg-amber-100 text-amber-900 border-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:border-amber-500/40'
                        : q.answer
                          ? theme.badge
                          : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36] text-slate-500';
                return (
                  <button
                    key={q.num}
                    type="button"
                    onClick={() => scrollToQuestion(q.num)}
                    className={`min-h-[38px] rounded-lg border text-xs font-mono font-bold tabular-nums ${cls}`}
                  >
                    {q.num}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {retakeOnlyWrong && (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-semibold">
            <span>โหมดซ่อมข้อผิด — ระบบใช้เฉลยเดิมตรวจอัตโนมัติ</span>
            <button type="button" onClick={onClearRetakeFilter} className="underline shrink-0">
              แสดงทุกข้อ
            </button>
          </div>
        )}

        {/* TAB 1: ANSWER SHEET */}
        {wsTab === 'answer' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ['all', 'ทั้งหมด'],
                    ['unanswered', 'ยังไม่ตอบ'],
                    ['flagged', `ปักธง ${stats.flagged}`],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAnswerFilter(id)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                      answerFilter === id
                        ? theme.badge
                        : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setEliminateMode(!eliminateMode)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                  eliminateMode
                    ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300'
                    : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920]'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>{eliminateMode ? 'ตัดช้อยส์: เปิด' : 'ตัดช้อยส์'}</span>
              </button>
            </div>

            <div
              className={`grid gap-2.5 ${
                settings.twoColumns ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {visibleQuestions.map((q) => (
                <div
                  key={q.num}
                  id={`q-row-${q.num}`}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border transition-colors ${
                    q.answer
                      ? theme.cardActive
                      : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-8 text-sm font-bold font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {q.num}.
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateChapter((ch) => ({
                          ...ch,
                          questions: ch.questions.map((item) =>
                            item.num === q.num ? { ...item, flagged: !item.flagged } : item
                          ),
                        }))
                      }
                      aria-label={`ปักธงข้อ ${q.num}`}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                        q.flagged
                          ? 'text-amber-600 bg-amber-50 dark:bg-amber-500/15'
                          : 'text-slate-400 hover:text-amber-500'
                      }`}
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
                    {chapter.choices.map((c) => {
                      const active = q.answer === c;
                      const elim = q.eliminated.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleToggleAnswer(q.num, c)}
                          aria-pressed={active}
                          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full text-sm sm:text-base font-bold border transition-colors ${
                            active
                              ? theme.bubbleActive
                              : elim
                                ? 'bg-[#F8F8F7] dark:bg-[#0F1115] text-slate-400 line-through opacity-45 border-[#E5E5E0] dark:border-[#262B36]'
                                : 'bg-white dark:bg-[#1D212B] border-[#D6D6D0] dark:border-[#323846] hover:border-indigo-500'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {scanNeedsKeyBanner && stats.keyCount === 0 && (
          <div className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-semibold">
            <span>กรุณาตั้งเฉลยอย่างน้อย 1 ข้อก่อนสแกน OMR เพื่อให้ระบบตรวจคะแนนให้อัตโนมัติทันทีหลังสแกน</span>
            <button type="button" onClick={() => setScanNeedsKeyBanner(false)} className="underline shrink-0">
              รับทราบ
            </button>
          </div>
        )}

        {/* TAB 2: SMART ANSWER KEY & GRADE */}
        {wsTab === 'grade' && (
          <div className="space-y-3">
            <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-3.5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
                  {flags.answer_key_auto_grade && (
                    <button
                      type="button"
                      onClick={() => setGradeSubMode('key')}
                      className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border ${
                        gradeSubMode === 'key'
                          ? theme.badge
                          : 'border-[#E5E5E0] dark:border-[#262B36]'
                      }`}
                    >
                      ตั้งเฉลยอัตโนมัติ
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setGradeSubMode('manual')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border ${
                      gradeSubMode === 'manual'
                        ? theme.badge
                        : 'border-[#E5E5E0] dark:border-[#262B36]'
                    }`}
                  >
                    ติ๊กถูก / ผิดเอง
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {gradeSubMode === 'key' && flags.answer_key_auto_grade && (
                    <button
                      type="button"
                      onClick={() => setBulkKeyOpen((o) => !o)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
                    >
                      <ClipboardPaste className="w-4 h-4" />
                      <span>วางเฉลยรวดเดียว</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveAttempt}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>บันทึกคะแนน</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    aria-label="คัดลอกสรุปคะแนน"
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                  >
                    <Copy className="w-4 h-4" />
                    <span className="hidden sm:inline">คัดลอกสรุป</span>
                  </button>
                </div>
              </div>

              {/* Inline Bulk Answer Key Input (Progressive Disclosure!) */}
              {bulkKeyOpen && (
                <div className="pt-3 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                  <label htmlFor="bulk-key-box" className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                    พิมพ์หรือวางเฉลยรวดเดียว (เช่น &quot;ก ข ค ง ก&quot; หรือ &quot;1:ก 2:ข 3:ค&quot;)
                  </label>
                  <textarea
                    id="bulk-key-box"
                    rows={2}
                    value={bulkKeyText}
                    onChange={(e) => setBulkKeyText(e.target.value)}
                    placeholder={`เช่น ${chapter.choices.join(' ')} ...`}
                    className="w-full p-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkKeyOpen(false)}
                      className="min-h-[38px] px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyBulkKey}
                      className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold ${theme.btn}`}
                    >
                      ใช้เฉลยและตรวจทันที
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  ['all', 'ทั้งหมด'],
                  ['correct', `ถูก ${stats.correct}`],
                  ['wrong', `ผิด ${stats.wrong}`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGradeFilter(id)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold tabular-nums border ${
                    gradeFilter === id
                      ? theme.badge
                      : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {visibleQuestions.map((q) => {
                const savedKey = chapter.answerKey?.[q.num];
                return (
                  <div
                    key={q.num}
                    id={`q-row-${q.num}`}
                    className={`flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border ${
                      q.grade === 'correct'
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                        : q.grade === 'wrong'
                          ? 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
                          : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-8 text-sm font-bold font-mono tabular-nums">{q.num}.</span>
                      <span className="px-2 py-1 rounded bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold">
                        ตอบ: {q.answer || '—'}
                      </span>
                      {savedKey && (
                        <span className="px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
                          เฉลย: {savedKey}
                        </span>
                      )}
                    </div>

                    {gradeSubMode === 'key' && flags.answer_key_auto_grade ? (
                      <div className="flex items-center gap-1.5">
                        {chapter.choices.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleSetAnswerKey(q.num, c)}
                            className={`w-10 h-10 rounded-full text-xs font-bold border transition-colors ${
                              savedKey === c
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white dark:bg-[#1D212B] border-[#D6D6D0] dark:border-[#323846]'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleManualGrade(q.num, 'correct')}
                          className={`min-h-[40px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold border ${
                            q.grade === 'correct'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#1D212B]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>ถูก</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleManualGrade(q.num, 'wrong')}
                          className={`min-h-[40px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold border ${
                            q.grade === 'wrong'
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#1D212B]'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>ผิด</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: HISTORY & RETAKE */}
        {wsTab === 'history' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={stats.wrong === 0}
                onClick={() => {
                  onUpdateChapter((ch) => prepareChapterReset(ch, 'retake'));
                  setWsTab('answer');
                  showToast(`รีเซ็ตเฉพาะ ${stats.wrong} ข้อที่ผิดแล้ว`);
                }}
                className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-left space-y-1 disabled:opacity-40"
              >
                <div className="text-sm font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                  ซ่อมเฉพาะข้อที่ผิด ({stats.wrong} ข้อ)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ล้างคำตอบเฉพาะข้อผิด เก็บเฉลยเดิมไว้ตรวจอัตโนมัติ
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdateChapter((ch) => prepareChapterReset(ch, 'full'));
                  setWsTab('answer');
                  showToast('เริ่มทำใหม่ทั้งบทแล้ว');
                }}
                className="p-4 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400 text-left space-y-1"
              >
                <div className="text-sm font-bold tabular-nums">
                  ทำใหม่ทั้งบท ({stats.total} ข้อ)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ล้างคำตอบทั้งหมดเพื่อฝึกทำซ้ำ โดยไม่ต้องตั้งเฉลยใหม่
                </p>
              </button>
            </div>

            <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="tabular-nums">ประวัติคะแนน ({chapter.attempts.length} รอบ)</span>
              </h3>
              {chapter.attempts.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  ยังไม่มีประวัติการบันทึกคะแนน
                </p>
              ) : (
                <div className="space-y-2">
                  {chapter.attempts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs"
                    >
                      <div className="flex items-center gap-2 tabular-nums">
                        <span className="font-bold">
                          {a.score}/{a.total} ({Math.round((a.score / Math.max(1, a.total)) * 100)}%)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1D212B] border border-[#E5E5E0] dark:border-[#262B36] text-[11px] font-medium">
                          {a.source === 'omr' ? 'สแกน OMR' : 'ทำในแอป'}
                        </span>
                      </div>
                      <span className="text-slate-500 tabular-nums">
                        {new Date(a.createdAt).toLocaleString('th-TH')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Slim Quick-Tool Dock (OMR Scan + Study Helpers only — never duplicates mode tabs!) */}
      {(flags.omr_scanner_enabled || flags.study_helpers_enabled) && (
        <div className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#161920] border-t border-[#E5E5E0] dark:border-[#262B36] px-3 pt-2 pb-safe">
          <div className="flex items-center gap-2">
            {flags.omr_scanner_enabled && (
              <button
                type="button"
                onClick={handleRequestScan}
                className={`flex-1 min-h-[46px] rounded-lg inline-flex items-center justify-center gap-2 text-xs font-semibold ${theme.btn}`}
              >
                <Camera className="w-4 h-4" />
                <span>สแกนกระดาษ OMR</span>
              </button>
            )}
            {flags.study_helpers_enabled && (
              <button
                type="button"
                onClick={onOpenHelpers}
                className={`flex-1 min-h-[46px] rounded-lg border inline-flex items-center justify-center gap-2 text-xs font-semibold ${
                  helpersOpen
                    ? theme.badge
                    : 'border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115]'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>ตัวช่วยทำโจทย์</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
