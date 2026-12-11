'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calculator,
  Camera,
  CheckCircle2,
  Check,
  ClipboardCheck,
  ClipboardPaste,
  Clock,
  Columns2,
  Copy,
  ExternalLink,
  FileSpreadsheet,
  Flag,
  Grid2X2,
  History,
  Lock,
  MessageSquareWarning,
  Pause,
  Play,
  Printer,
  RotateCcw,
  ShieldCheck,
  Unlock,
  Scissors,
  X,
  XCircle,
} from 'lucide-react';
import type { AccentPalette } from '@/components/theme';
import { getOfficialSourceMeta } from '@/lib/catalog/source-meta';
import { GradeMiniDashboard } from './GradeMiniDashboard';
import { ReportKeyModal } from './ReportKeyModal';
import { StudySourcePane } from './StudySourcePane';
import { openPrintableScoreReport } from '@/lib/omr/report';
import { findMissingKeyNumbers, parseBulkAnswerKey } from '@/lib/storage/catalog-sync';
import { arrangeTwoColumnQuestions } from '@/lib/storage/layout-order';
import {
  applyAnswerKeyGrading,
  getChapterStats,
  prepareChapterReset,
  recordChapterAttempt,
} from '@/lib/storage/db';
import type {
  Chapter,
  ColumnFlowMode,
  FeatureFlags,
  GradeMark,
  StudentAutomationSettings,
  StudentLocalDB,
  Subject,
} from '@/types/domain';

interface WorkspaceViewProps {
  subject: Subject;
  chapter: Chapter;
  retakeOnlyWrong: boolean;
  theme: AccentPalette;
  settings: StudentLocalDB['settings'];
  automations: StudentAutomationSettings;
  flags: FeatureFlags;
  wsTab: 'answer' | 'grade' | 'history';
  setWsTab: (t: 'answer' | 'grade' | 'history') => void;
  elapsedSec: number;
  timerRunning: boolean;
  onEnsureTimerStarted: () => void;
  onToggleTimer: () => void;
  onResetTimer: () => void;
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
  automations,
  flags,
  wsTab,
  setWsTab,
  elapsedSec,
  timerRunning,
  onEnsureTimerStarted,
  onToggleTimer,
  onResetTimer,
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
  const [focusedQuestion, setFocusedQuestion] = useState<number>(1);
  const [splitOpen, setSplitOpen] = useState<boolean>(Boolean(chapter.attachment));
  const [splitMobileTall, setSplitMobileTall] = useState<boolean>(false);
  const [showLockedCorrect, setShowLockedCorrect] = useState<boolean>(false);
  const [localColumnFlow, setLocalColumnFlow] = useState<ColumnFlowMode>(
    settings.columnFlow || 'col_ltr'
  );
  const [reportTarget, setReportTarget] = useState<{ qNum: number | null; currentAnswer: string } | null>(null);

  const officialKeySet = useMemo(() => {
    if (chapter.officialKeyNums && chapter.officialKeyNums.length > 0) {
      return new Set(chapter.officialKeyNums);
    }
    if (chapter.catalogChapterId && Object.keys(chapter.answerKey || {}).length > 0) {
      return new Set(Object.keys(chapter.answerKey || {}).map(Number));
    }
    return new Set<number>();
  }, [chapter.officialKeyNums, chapter.catalogChapterId, chapter.answerKey]);
  const hasOfficialKeys = officialKeySet.size > 0;
  const isPersonalKeyLocked = Boolean(chapter.answerKeyLocked);
  const lastChoiceTapRef = useRef<{
    qNum: number;
    choice: string;
    time: number;
    prevAnswer: string | null;
  } | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const officialUrl = chapter.sourceUrl || subject.sourceUrl || '';
  const officialType = chapter.sourceType || subject.sourceType;
  const officialLabel = chapter.sourceLabel || subject.sourceLabel || '';
  const officialMeta = officialUrl ? getOfficialSourceMeta(officialType) : null;

  useEffect(() => {
    if (settings.columnFlow) setLocalColumnFlow(settings.columnFlow);
  }, [settings.columnFlow]);

  const effectiveTwoCols = settings.twoColumns && !splitOpen;
  const stats = useMemo(() => getChapterStats(chapter), [chapter]);
  const missingKeyNums = useMemo(
    () => findMissingKeyNumbers(chapter.answerKey || {}, chapter.questions.length),
    [chapter.answerKey, chapter.questions.length]
  );

  const visibleQuestions = useMemo(() => {
    return chapter.questions.filter((q) => {
      if (retakeOnlyWrong && !showLockedCorrect && q.grade === 'correct') return false;
      if (wsTab === 'answer') {
        if (answerFilter === 'unanswered') return !q.answer;
        if (answerFilter === 'flagged') return q.flagged;
      } else if (wsTab === 'grade') {
        if (gradeFilter === 'correct') return q.grade === 'correct';
        if (gradeFilter === 'wrong') return q.grade === 'wrong';
      }
      return true;
    });
  }, [chapter.questions, retakeOnlyWrong, showLockedCorrect, wsTab, answerFilter, gradeFilter]);

  const scrollToQuestion = useCallback((num: number, closeMap = true) => {
    if (closeMap) setJumpMapOpen(false);
    setFocusedQuestion(num);
    const el = document.getElementById(`q-row-${num}`);
    if (el) {
      const rect = el.getBoundingClientRect();
      const outOfComfortZone = rect.top < 110 || rect.bottom > window.innerHeight - 110;
      if (outOfComfortZone) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, []);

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

  const handleToggleAnswer = useCallback(
    (qNum: number, choice: string | null) => {
      const targetQ = chapter.questions.find((q) => q.num === qNum);
      if (retakeOnlyWrong && targetQ?.grade === 'correct') {
        showToast('ข้อนี้ตอบถูกแล้ว ถูกล็อกไว้ในโหมดซ่อมข้อผิด');
        return;
      }
      if (automations.autoStartTimer && !timerRunning && choice !== null) {
        onEnsureTimerStarted();
      }
      setFocusedQuestion(qNum);

      let shouldAdvanceTo: number | null = null;

      onUpdateChapter((ch) => {
        const nextQs = ch.questions.map((q) => {
          if (q.num !== qNum) return q;
          if (eliminateMode && choice !== null) {
            const exists = q.eliminated.includes(choice);
            return {
              ...q,
              eliminated: exists
                ? q.eliminated.filter((c) => c !== choice)
                : [...q.eliminated, choice],
            };
          }
          const nextAnswer = choice === null ? null : q.answer === choice ? null : choice;
          if (nextAnswer && automations.autoAdvance && !eliminateMode) {
            // Find next unanswered visible question after qNum
            const nextBlank = ch.questions.find(
              (cand) =>
                cand.num > qNum &&
                !cand.answer &&
                (!retakeOnlyWrong || cand.grade !== 'correct')
            );
            shouldAdvanceTo = nextBlank ? nextBlank.num : Math.min(ch.questions.length, qNum + 1);
          }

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

      if (shouldAdvanceTo !== null && shouldAdvanceTo !== qNum) {
        const target = shouldAdvanceTo;
        setTimeout(() => scrollToQuestion(target, false), 60);
      }
    },
    [
      automations.autoAdvance,
      automations.autoStartTimer,
      eliminateMode,
      flags.answer_key_auto_grade,
      onEnsureTimerStarted,
      onUpdateChapter,
      retakeOnlyWrong,
      scrollToQuestion,
      timerRunning,
    ]
  );

  // Rapid double-tap / double-click on any bubble -> Toggle Choice Elimination (ตัดช้อยส์)
  const handleBubbleClick = useCallback(
    (qNum: number, choice: string) => {
      const targetQ = chapter.questions.find((q) => q.num === qNum);
      if (retakeOnlyWrong && targetQ?.grade === 'correct') {
        showToast('ข้อนี้ตอบถูกแล้ว ถูกล็อกไว้ในโหมดซ่อมข้อผิด');
        return;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try { navigator.vibrate(8); } catch {}
      }
      const now = Date.now();
      const prevTap = lastChoiceTapRef.current;

      if (
        !eliminateMode &&
        prevTap &&
        prevTap.qNum === qNum &&
        prevTap.choice === choice &&
        now - prevTap.time <= 320
      ) {
        lastChoiceTapRef.current = null;
        if (advanceTimerRef.current) {
          window.clearTimeout(advanceTimerRef.current);
          advanceTimerRef.current = null;
        }
        const restoredAnswer = prevTap.prevAnswer === choice ? null : prevTap.prevAnswer;
        onUpdateChapter((ch) => ({
          ...ch,
          questions: ch.questions.map((q) => {
            if (q.num !== qNum) return q;
            const alreadyElim = q.eliminated.includes(choice);
            const nextElim = alreadyElim
              ? q.eliminated.filter((c) => c !== choice)
              : [...q.eliminated, choice];
            const expected = ch.answerKey?.[qNum];
            const nextGrade: GradeMark =
              expected && flags.answer_key_auto_grade
                ? restoredAnswer
                  ? restoredAnswer === expected
                    ? 'correct'
                    : 'wrong'
                  : null
                : q.grade;
            return {
              ...q,
              answer: restoredAnswer,
              grade: nextGrade,
              eliminated: nextElim,
            };
          }),
          updatedAt: Date.now(),
        }));
        return;
      }

      const currentQ = chapter.questions.find((q) => q.num === qNum);
      lastChoiceTapRef.current = {
        qNum,
        choice,
        time: now,
        prevAnswer: currentQ?.answer ?? null,
      };
      handleToggleAnswer(qNum, choice);
    },
    [chapter.questions, eliminateMode, flags.answer_key_auto_grade, handleToggleAnswer, onUpdateChapter, retakeOnlyWrong, showToast]
  );

  // Keyboard Fast-Entry Automation (1-5, A-E, F, ArrowUp/Down, Backspace)
  useEffect(() => {
    if (!automations.keyboardShortcuts || wsTab !== 'answer') return;

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toUpperCase();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        scrollToQuestion(Math.min(chapter.questions.length, focusedQuestion + 1), false);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        scrollToQuestion(Math.max(1, focusedQuestion - 1), false);
        return;
      }
      if (key === 'F') {
        e.preventDefault();
        onUpdateChapter((ch) => ({
          ...ch,
          questions: ch.questions.map((item) =>
            item.num === focusedQuestion ? { ...item, flagged: !item.flagged } : item
          ),
        }));
        return;
      }
      if (e.key === 'Backspace' || e.key === 'Delete') {
        e.preventDefault();
        handleToggleAnswer(focusedQuestion, null);
        return;
      }

      // Digit 1..5 -> choice index 0..4
      if (/^[1-5]$/.test(key)) {
        const idx = Number(key) - 1;
        if (idx < chapter.choices.length) {
          e.preventDefault();
          handleToggleAnswer(focusedQuestion, chapter.choices[idx]);
        }
        return;
      }

      // Letter A..E -> choice index 0..4 or exact match
      if (/^[A-E]$/.test(key)) {
        const exact = chapter.choices.find((c) => c.toUpperCase() === key);
        const byIdx = chapter.choices[key.charCodeAt(0) - 65];
        const chosen = exact || byIdx;
        if (chosen) {
          e.preventDefault();
          handleToggleAnswer(focusedQuestion, chosen);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    automations.keyboardShortcuts,
    chapter.choices,
    chapter.questions.length,
    focusedQuestion,
    handleToggleAnswer,
    onUpdateChapter,
    scrollToQuestion,
    wsTab,
  ]);

  const handleSetAnswerKey = (qNum: number, choice: string) => {
    if (officialKeySet.has(qNum)) {
      showToast('ข้อนี้เป็นเฉลยทางการถูกล็อกไว้ — หากพบข้อผิดพลาดกรุณากดปุ่มรายงานแอดมิน');
      return;
    }
    if (isPersonalKeyLocked) {
      showToast('เฉลยถูกล็อกกันมือโดนอยู่ กดปุ่ม "ปลดล็อกเฉลย" ก่อนแก้ไข');
      return;
    }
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
    if (isPersonalKeyLocked) {
      showToast('เฉลยถูกล็อกอยู่ กดปุ่มปลดล็อกก่อนวางเฉลย');
      return;
    }
    const parsed = parseBulkAnswerKey(bulkKeyText, chapter.choices, chapter.questions.length);
    for (const num of officialKeySet) {
      delete parsed[num];
    }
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
    setScanNeedsKeyBanner(false);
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

  const formatShortTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const pct = stats.total > 0 ? Math.round((stats.answered / stats.total) * 100) : 0;
  const firstUnanswered = useMemo(
    () => chapter.questions.find((q) => !q.answer && !(retakeOnlyWrong && q.grade === 'correct')) ?? null,
    [chapter.questions, retakeOnlyWrong]
  );
  const isAllAnswered = stats.total > 0 && stats.answered >= stats.total;

  return (
    <div
      className={
        splitOpen
          ? 'h-dvh overflow-hidden flex flex-col'
          : `min-h-dvh ${helpersOpen ? 'pb-[56dvh] lg:pb-12' : 'pb-28 md:pb-14'}`
      }
    >
      {/* Distraction-Free Focus Header with iPhone Dynamic Island / Notch Safe Clearance */}
      <header className="no-print sticky top-0 z-30 pt-safe pb-1.5 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-md border-b border-black/[0.06] dark:border-white/[0.07]">
        <div className="max-w-5xl mx-auto px-3.5 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 flex-1 min-w-0 overflow-hidden">
            <button
              type="button"
              onClick={onBack}
              aria-label="กลับหน้ารวมบทเรียน"
              className="w-10 h-10 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] flex items-center justify-center shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 min-w-0 overflow-hidden">
              <h1 className="text-sm sm:text-base font-bold truncate whitespace-nowrap">{chapter.name}</h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate whitespace-nowrap tabular-nums">
                {subject.name} • ตอบ {stats.answered}/{stats.total}
                {stats.graded > 0 ? ` • ถูก ${stats.correct} ผิด ${stats.wrong}` : ''}
                {elapsedSec > 0 ? ` • ${formatShortTimer(elapsedSec)}` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-tour="ws-split"
              onClick={() => setSplitOpen((o) => !o)}
              aria-label="เปิดโจทย์คู่กระดาษ (Split-Screen)"
              className={`min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                splitOpen
                  ? theme.badge
                  : 'border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B]'
              }`}
            >
              <Columns2 className="w-4 h-4" />
              <span className="hidden xl:inline">
                {chapter.attachment ? 'โจทย์แนบแล้ว' : 'เปิดโจทย์คู่'}
              </span>
              {chapter.attachment && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              data-tour="ws-jumpmap"
              onClick={() => setJumpMapOpen((o) => !o)}
              aria-label="แผนที่ข้อสอบ"
              className={`min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 ${
                jumpMapOpen
                  ? theme.badge
                  : 'border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B]'
              }`}
            >
              <Grid2X2 className="w-4 h-4" />
              <span className="hidden xl:inline">ข้ามข้อ</span>
            </button>

            {flags.omr_print_enabled && (
              <button
                type="button"
                onClick={onOpenPrint}
                aria-label="ปริ้นกระดาษ OMR"
                className="min-h-[40px] px-2.5 sm:px-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span className="hidden xl:inline">ปริ้น OMR</span>
              </button>
            )}

            {flags.omr_scanner_enabled && (
              <button
                type="button"
                onClick={handleRequestScan}
                className={`hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3.5 rounded-xl text-xs font-semibold ${theme.btn}`}
              >
                <Camera className="w-4 h-4" />
                <span className="hidden lg:inline">สแกน OMR</span>
                <span className="lg:hidden">สแกน</span>
              </button>
            )}

            {flags.study_timer_enabled && (
              <div className="hidden md:inline-flex items-center rounded-xl border border-black/[0.08] dark:border-white/[0.1] overflow-hidden">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  title={timerRunning ? 'หยุดจับเวลาชั่วคราว' : 'เริ่มจับเวลาทำข้อสอบ'}
                  className={`min-h-[40px] px-2.5 inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums transition-colors ${
                    timerRunning
                      ? 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      : 'hover:bg-slate-100 dark:hover:bg-[#1C202B] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{formatShortTimer(elapsedSec)}</span>
                </button>
                {elapsedSec > 0 && (
                  <button
                    type="button"
                    onClick={onResetTimer}
                    aria-label="รีเซ็ตเวลา"
                    title="รีเซ็ตเวลา"
                    className="min-h-[40px] px-2 border-l border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-slate-500"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {flags.study_helpers_enabled && (
              <button
                type="button"
                data-tour="ws-helpers-desktop"
                onClick={onOpenHelpers}
                className={`hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3 rounded-xl border text-xs font-semibold ${
                  helpersOpen
                    ? theme.badge
                    : 'border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B]'
                }`}
              >
                <Calculator className="w-4 h-4" />
                <span>ตัวช่วย</span>
              </button>
            )}
          </div>
        </div>

        <div className="h-[3px] bg-slate-100 dark:bg-[#1C202B]">
          <div
            className={`h-full transition-[width] duration-200 ${theme.bar}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </header>

      <main
        className={`mx-auto transition-[padding] duration-150 ${
          splitOpen
            ? 'w-full max-w-[1440px] flex-1 min-h-0 flex flex-col lg:px-5 lg:py-4'
            : 'max-w-3xl px-4 sm:px-6 pt-6 sm:pt-8'
        } ${helpersOpen ? 'lg:pr-[456px]' : ''}`}
      >
        <div
          className={
            splitOpen
              ? 'flex-1 min-h-0 flex flex-col lg:flex-row lg:gap-4'
              : ''
          }
        >
          {splitOpen && (
            <div
              className={`no-print shrink-0 min-h-0 lg:h-full lg:w-1/2 ${
                splitMobileTall ? 'h-[58%]' : 'h-[42%]'
              }`}
            >
              <StudySourcePane
                attachment={chapter.attachment}
                officialUrl={officialUrl}
                officialType={officialType}
                officialLabel={officialLabel}
                theme={theme}
                mobileTall={splitMobileTall}
                onToggleMobileTall={() => setSplitMobileTall((v) => !v)}
                onChangeAttachment={(next) =>
                  onUpdateChapter((ch) => ({
                    ...ch,
                    attachment: next,
                    updatedAt: Date.now(),
                  }))
                }
                onClose={() => setSplitOpen(false)}
                showToast={showToast}
              />
            </div>
          )}

          <div
            className={
              splitOpen
                ? 'flex-1 min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] px-3 pt-3 pb-24 lg:px-2 lg:pt-0 lg:pb-12 space-y-4'
                : 'space-y-4'
            }
          >
            {/* Official Source Strip (shown when Split pane is closed) */}
            {!splitOpen && officialUrl && officialMeta && (
              <div className="no-print px-1 py-0.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold shrink-0 ${officialMeta.badgeClass}`}>
                    {officialMeta.shortLabel}
                  </span>
                  <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {officialLabel || subject.publisher || 'แหล่งข้อสอบทางการ'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[42px] px-2.5 rounded-lg border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <span>เปิดเว็บทางการ</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setSplitOpen(true)}
                    className={`min-h-[42px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${theme.btn}`}
                  >
                    <Columns2 className="w-3.5 h-3.5" />
                    <span>อัปโหลดโจทย์เปิด Split</span>
                  </button>
                </div>
              </div>
            )}

        {/* Unified Mode Switch */}
        <div
          role="tablist"
          aria-label="โหมดการทำงาน"
          className="no-print grid grid-cols-3 gap-1 p-1 rounded-xl bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07]"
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
                  : 'text-slate-600 dark:text-slate-400 hover:bg-[#F5F5F3] dark:hover:bg-[#1C202B]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Collapsible Quick Question Jump Grid */}
        {jumpMapOpen && (
          <section className="no-print bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-3.5 space-y-2.5">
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
                          : 'bg-[#F5F5F3] dark:bg-[#0B0D11] border-black/[0.06] dark:border-white/[0.07] text-slate-500';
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
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>โหมดซ่อมข้อผิด — ล็อกข้อที่ตอบถูกแล้ว ({stats.correct} ข้อ) ไม่ให้แก้ไข</span>
            </span>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowLockedCorrect((v) => !v)}
                className="underline"
              >
                {showLockedCorrect ? 'ซ่อนข้อที่ถูก' : 'ดูข้อที่ถูก (ล็อก)'}
              </button>
              <button type="button" onClick={onClearRetakeFilter} className="underline">
                ออกจากโหมดซ่อม
              </button>
            </div>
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
                    className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold tabular-nums border transition-colors ${
                      answerFilter === id
                        ? theme.badge
                        : 'border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#13161D]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {effectiveTwoCols && (
                  <div className="hidden md:inline-flex items-center p-0.5 rounded-lg bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.06] dark:border-white/[0.08] text-[11px] font-semibold">
                    {(
                      [
                        ['col_ltr', 'ซ้าย 1→N'],
                        ['col_rtl', 'ขวา 1→N'],
                        ['row', 'แนวนอน'],
                      ] as const
                    ).map(([mode, label]) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setLocalColumnFlow(mode)}
                        className={`px-2 py-1 rounded-md transition-colors ${
                          localColumnFlow === mode
                            ? 'bg-white dark:bg-[#1C202B] shadow-sm text-slate-900 dark:text-white'
                            : 'text-slate-500'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}
                <span className="hidden sm:inline text-[11px] text-slate-500">
                  แตะ 2 ครั้งเร็ว ๆ บนตัวเลือก = ตัดช้อยส์
                </span>
                <button
                  type="button"
                  data-tour="ws-eliminate"
                  onClick={() => setEliminateMode(!eliminateMode)}
                  className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-xl text-xs font-semibold border transition-colors ${
                    eliminateMode
                      ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300'
                      : 'border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#13161D]'
                  }`}
                >
                  <Scissors className="w-3.5 h-3.5" />
                  <span>{eliminateMode ? 'ตัดช้อยส์: เปิด' : 'ตัดช้อยส์'}</span>
                </button>
              </div>
            </div>

            {(() => {
              const renderQuestionCard = (q: (typeof visibleQuestions)[number]) => {
                const isFocused = focusedQuestion === q.num;
                const isLockedCorrect = retakeOnlyWrong && q.grade === 'correct';
                const showChunkHeader =
                  answerFilter === 'all' &&
                  chapter.questions.length >= 15 &&
                  (q.num - 1) % 5 === 0;
                const chunkEnd = Math.min(q.num + 4, chapter.questions.length);
                return (
                  <div key={q.num} className={showChunkHeader && q.num > 1 ? 'pt-2' : ''}>
                    {showChunkHeader && (
                      <div className="flex items-center gap-2 px-1 pb-1.5">
                        <span className="text-[10px] font-bold font-mono tabular-nums text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                          ข้อ {q.num}–{chunkEnd}
                        </span>
                        <span className="flex-1 h-px bg-black/[0.05] dark:bg-white/[0.06]" />
                      </div>
                    )}
                  <div
                    id={`q-row-${q.num}`}
                    data-tour={q.num <= 5 ? `ws-q${q.num}` : undefined}
                    onClick={() => setFocusedQuestion(q.num)}
                    className={`flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-2 sm:py-2.5 rounded-2xl border transition-colors ${
                      isLockedCorrect
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 opacity-85'
                        : q.answer
                          ? theme.cardActive
                          : isFocused
                            ? 'bg-white dark:bg-[#161B26] border-indigo-400/70'
                            : 'bg-white dark:bg-[#13161D] border-black/[0.06] dark:border-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center gap-0.5 sm:gap-1.5 shrink-0">
                      <span className="w-6 sm:w-8 text-xs sm:text-sm font-bold font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {q.num}.
                      </span>
                      {isLockedCorrect ? (
                        <span
                          title="ข้อนี้ตอบถูกแล้ว ล็อกไว้ในโหมดซ่อม"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold"
                        >
                          <Lock className="w-3 h-3" />
                          <span>ถูกแล้ว</span>
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateChapter((ch) => ({
                              ...ch,
                              questions: ch.questions.map((item) =>
                                item.num === q.num ? { ...item, flagged: !item.flagged } : item
                              ),
                            }));
                          }}
                          aria-label={`ปักธงข้อ ${q.num}`}
                          className={`w-10 h-10 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl flex items-center justify-center transition-colors ${
                            q.flagged
                              ? 'text-amber-600 bg-amber-50 dark:bg-amber-500/15'
                              : 'text-slate-400 hover:text-amber-500'
                          }`}
                        >
                          <Flag className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-1 min-[400px]:gap-1.5 sm:gap-2 flex-nowrap justify-end shrink-0">
                      {chapter.choices.map((c) => {
                        const active = q.answer === c;
                        const elim = q.eliminated.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            disabled={isLockedCorrect}
                            data-tour={q.num <= 5 ? `ws-q${q.num}-c-${c}` : undefined}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleBubbleClick(q.num, c);
                            }}
                            aria-pressed={active}
                            className={`w-9 h-9 min-[400px]:w-10 min-[400px]:h-10 sm:w-11 sm:h-11 rounded-full text-xs sm:text-sm font-bold border transition-colors shrink-0 ${
                              active
                                ? isLockedCorrect
                                  ? 'bg-emerald-600 text-white border-emerald-600 cursor-not-allowed'
                                  : theme.bubbleActive
                                : elim
                                  ? 'bg-[#F5F5F3] dark:bg-[#0B0D11] text-slate-400 line-through opacity-45 border-black/[0.06] dark:border-white/[0.06]'
                                  : 'bg-white dark:bg-[#1C202B] border-black/[0.12] dark:border-white/[0.12] hover:border-indigo-500'
                            } ${isLockedCorrect ? 'cursor-not-allowed' : ''}`}
                          >
                            {c}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  </div>
                );
              };

              if (!effectiveTwoCols) {
                return <div className="grid grid-cols-1 gap-2.5">{visibleQuestions.map(renderQuestionCard)}</div>;
              }

              const { left, right } = arrangeTwoColumnQuestions(visibleQuestions, localColumnFlow);
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-start">
                  <div className="space-y-2.5">{left.map(renderQuestionCard)}</div>
                  <div className="space-y-2.5">{right.map(renderQuestionCard)}</div>
                </div>
              );
            })()}
          </div>
        )}

        {scanNeedsKeyBanner && stats.keyCount === 0 && (
          <div className="flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-semibold">
            <span>
              กรุณาตั้งเฉลยล่วงหน้าอย่างน้อย 1 ข้อก่อนสแกน OMR เพื่อให้ระบบตรวจคะแนนให้อัตโนมัติทันทีหลังสแกน
            </span>
            <button
              type="button"
              onClick={() => setScanNeedsKeyBanner(false)}
              className="underline shrink-0"
            >
              รับทราบ
            </button>
          </div>
        )}

        {/* TAB 2: SMART ANSWER KEY & GRADE */}
        {wsTab === 'grade' && (
          <div className="space-y-3">
            <div data-tour="ws-mini-dashboard"><GradeMiniDashboard
              chapter={chapter}
              stats={stats}
              elapsedSec={elapsedSec}
              onJumpToQuestion={(n) => {
                setGradeFilter('all');
                scrollToQuestion(n);
              }}
              onGoToMistakeRepair={() => setWsTab('history')}
            /></div>
            <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {flags.answer_key_auto_grade && (
                    <button
                      type="button"
                      onClick={() => setGradeSubMode('key')}
                      className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 ${
                        gradeSubMode === 'key'
                          ? theme.badge
                          : 'border-black/[0.08] dark:border-white/[0.1]'
                      }`}
                    >
                      ตั้งเฉลยอัตโนมัติ
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setGradeSubMode('manual')}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border whitespace-nowrap shrink-0 ${
                      gradeSubMode === 'manual'
                        ? theme.badge
                        : 'border-black/[0.08] dark:border-white/[0.1]'
                    }`}
                  >
                    ติ๊กถูก / ผิดเอง
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {gradeSubMode === 'key' && flags.answer_key_auto_grade && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateChapter((ch) => ({
                            ...ch,
                            answerKeyLocked: !ch.answerKeyLocked,
                            updatedAt: Date.now(),
                          }))
                        }
                        className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border text-xs font-semibold ${
                          isPersonalKeyLocked
                            ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-200'
                            : 'border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B]'
                        }`}
                      >
                        {isPersonalKeyLocked ? (
                          <Lock className="w-4 h-4" />
                        ) : (
                          <Unlock className="w-4 h-4" />
                        )}
                        <span>{isPersonalKeyLocked ? 'ล็อกเฉลยอยู่' : 'ล็อกเฉลย'}</span>
                      </button>

                      {hasOfficialKeys && (
                        <button
                          type="button"
                          onClick={() => setReportTarget({ qNum: null, currentAnswer: '' })}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs font-semibold"
                        >
                          <MessageSquareWarning className="w-4 h-4" />
                          <span>แจ้งเฉลยผิด</span>
                        </button>
                      )}

                      {!isPersonalKeyLocked && (
                        <button
                          type="button"
                          onClick={() => setBulkKeyOpen((o) => !o)}
                          className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold"
                        >
                          <ClipboardPaste className="w-4 h-4" />
                          <span>วางเฉลยรวดเดียว</span>
                        </button>
                      )}
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveAttempt}
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                  >
                    <ClipboardCheck className="w-4 h-4" />
                    <span>บันทึกคะแนน</span>
                  </button>
                  {flags.pdf_export_enabled && (
                    <button
                      type="button"
                      onClick={() => openPrintableScoreReport(subject, chapter, elapsedSec)}
                      className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] text-xs font-semibold"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      <span>ใบสรุป PDF</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    aria-label="คัดลอกสรุปคะแนน"
                    className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] text-xs font-semibold"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Answer Key Completeness Status & Quick Jump to Missing Key */}
              {gradeSubMode === 'key' && (
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-black/[0.06] dark:border-white/[0.07] text-xs">
                  {missingKeyNums.length === 0 ? (
                    <span className="font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                      ตั้งเฉลยครบทั้ง {chapter.questions.length} ข้อแล้ว • พร้อมสแกน OMR และตรวจซ้ำอัตโนมัติ
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-1.5 text-slate-500">
                      <span className="tabular-nums">
                        ตั้งเฉลยแล้ว {stats.keyCount}/{stats.total} ข้อ • ยังขาดข้อ:
                      </span>
                      {missingKeyNums.slice(0, 8).map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => scrollToQuestion(n)}
                          className="px-2 py-0.5 rounded bg-[#F0F0EC] dark:bg-[#1C202B] font-mono font-bold text-[#18181B] dark:text-white tabular-nums"
                        >
                          #{n}
                        </button>
                      ))}
                      {missingKeyNums.length > 8 && (
                        <span className="tabular-nums">+{missingKeyNums.length - 8} ข้อ</span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Inline Bulk Answer Key Input */}
              {bulkKeyOpen && (
                <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] space-y-2">
                  <label
                    htmlFor="bulk-key-box"
                    className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
                  >
                    พิมพ์หรือก๊อปวางเฉลยท้ายเล่มได้ทุกรูปแบบ (เช่น &quot;ก ข ค ง ก&quot;, &quot;1:ก 2:ข&quot;, หรือ &quot;ข้อ 1 ตอบ ข&quot;)
                  </label>
                  <textarea
                    id="bulk-key-box"
                    rows={3}
                    value={bulkKeyText}
                    onChange={(e) => setBulkKeyText(e.target.value)}
                    placeholder={`วางเฉลยของบทนี้ (${chapter.choices.join(' ')})...`}
                    className="w-full p-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.1] text-base sm:text-sm font-mono focus:outline-none focus:border-indigo-500"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setBulkKeyOpen(false)}
                      className="min-h-[38px] px-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] text-xs font-semibold"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="button"
                      onClick={handleApplyBulkKey}
                      className={`min-h-[38px] px-4 rounded-xl text-xs font-semibold ${theme.btn}`}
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
                  className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold tabular-nums border ${
                    gradeFilter === id
                      ? theme.badge
                      : 'border-black/[0.08] dark:border-white/[0.08] bg-white dark:bg-[#13161D]'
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
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-3 rounded-2xl border transition-colors ${
                      q.grade === 'correct'
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                        : q.grade === 'wrong'
                          ? 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
                          : 'bg-white dark:bg-[#13161D] border-black/[0.06] dark:border-white/[0.07]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-8 text-sm font-bold font-mono tabular-nums">{q.num}.</span>
                      <span className="px-2 py-1 rounded-lg bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.06] dark:border-white/[0.07] text-xs font-semibold">
                        ตอบ: {q.answer || '—'}
                      </span>
                      {savedKey && (
                        <span className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
                          เฉลย: {savedKey}
                        </span>
                      )}
                    </div>

                    {gradeSubMode === 'key' && flags.answer_key_auto_grade ? (() => {
                      const isOfficial = officialKeySet.has(q.num);
                      const locked = isOfficial || isPersonalKeyLocked;
                      return (
                        <div className="flex items-center gap-1.5 flex-wrap justify-end">
                          {isOfficial && (
                            <span
                              title="เฉลยทางการจากคลังกลาง ไม่สามารถแก้ไขเองได้"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30 text-[11px] font-semibold"
                            >
                              <ShieldCheck className="w-3 h-3" />
                              <span>ทางการ</span>
                            </span>
                          )}
                          {chapter.choices.map((c) => (
                            <button
                              key={c}
                              type="button"
                              disabled={isOfficial}
                              onClick={() => handleSetAnswerKey(q.num, c)}
                              className={`w-10 h-10 rounded-full text-xs font-bold border transition-colors ${
                                savedKey === c
                                  ? 'bg-emerald-600 text-white border-emerald-600'
                                  : 'bg-white dark:bg-[#1C202B] border-black/[0.12] dark:border-white/[0.12]'
                              } ${locked ? 'opacity-70 cursor-not-allowed' : ''}`}
                            >
                              {c}
                            </button>
                          ))}
                          {isOfficial && (
                            <button
                              type="button"
                              onClick={() =>
                                setReportTarget({ qNum: q.num, currentAnswer: savedKey || '' })
                              }
                              title="รายงานแก้ไขเฉลยข้อนี้ถึงแอดมิน"
                              className="min-h-[36px] px-2.5 rounded-lg border border-amber-300 dark:border-amber-500/40 bg-amber-50/70 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 text-[11px] font-semibold inline-flex items-center gap-1"
                            >
                              <MessageSquareWarning className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">รายงาน</span>
                            </button>
                          )}
                        </div>
                      );
                    })() : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleManualGrade(q.num, 'correct')}
                          className={`min-h-[40px] inline-flex items-center gap-1 px-3 rounded-xl text-xs font-semibold border ${
                            q.grade === 'correct'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1C202B]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>ถูก</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleManualGrade(q.num, 'wrong')}
                          className={`min-h-[40px] inline-flex items-center gap-1 px-3 rounded-xl text-xs font-semibold border ${
                            q.grade === 'wrong'
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#1C202B]'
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                disabled={stats.wrong === 0}
                onClick={() => {
                  onUpdateChapter((ch) => prepareChapterReset(ch, 'retake'));
                  setWsTab('answer');
                  showToast(`รีเซ็ตเฉพาะ ${stats.wrong} ข้อที่ผิดแล้ว`);
                }}
                className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-left space-y-1 disabled:opacity-40"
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
                className="p-4 rounded-2xl bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-indigo-400 text-left space-y-1"
              >
                <div className="text-sm font-bold tabular-nums">
                  ทำใหม่ทั้งบท ({stats.total} ข้อ)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ล้างคำตอบทั้งหมดเพื่อฝึกทำซ้ำ โดยไม่ต้องตั้งเฉลยใหม่
                </p>
              </button>

              {flags.pdf_export_enabled && (
                <button
                  type="button"
                  onClick={() => openPrintableScoreReport(subject, chapter, elapsedSec)}
                  className="p-4 rounded-2xl bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] hover:border-indigo-400 text-left space-y-1"
                >
                  <div className="text-sm font-bold flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>ปริ้นใบสรุปคะแนน A4</span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    ส่งออกรายงานผลสอบและรายการข้อผิดเป็นเอกสาร PDF
                  </p>
                </button>
              )}
            </div>

            <div className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 space-y-3">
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
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.06] dark:border-white/[0.07] text-xs"
                    >
                      <div className="flex items-center gap-2 tabular-nums">
                        <span className="font-bold">
                          {a.score}/{a.total} ({Math.round((a.score / Math.max(1, a.total)) * 100)}%)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1C202B] border border-black/[0.06] dark:border-white/[0.07] text-[11px] font-medium">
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
          </div>
        </div>
      </main>

      {/* Tablet & Desktop Floating Right-Edge Thumb-Zone Action Pill (Two-Handed iPad Ergonomics) */}
      <div className="no-print hidden md:flex fixed bottom-5 right-5 z-30 items-center gap-2">
        {wsTab === 'answer' && firstUnanswered && stats.answered > 0 && (
          <button
            type="button"
            onClick={() => scrollToQuestion(firstUnanswered.num)}
            className="min-h-[46px] px-4 rounded-full shadow-md bg-white dark:bg-[#161920] border border-black/[0.1] dark:border-white/[0.12] hover:border-indigo-400 text-xs font-bold tabular-nums inline-flex items-center gap-1.5"
          >
            <span>ข้อว่าง #{firstUnanswered.num}</span>
          </button>
        )}
        {wsTab === 'answer' ? (
          <button
            type="button"
            data-tour="ws-grade-desktop"
            onClick={() => {
              setWsTab('grade');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[46px] px-5 rounded-full shadow-lg inline-flex items-center gap-2 text-xs font-bold tabular-nums transition-transform hover:scale-[1.02] active:scale-[0.98] ${
              isAllAnswered ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : theme.btn
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>
              {isAllAnswered
                ? `ครบแล้ว! ตรวจเลย (${stats.total})`
                : `ตรวจคำตอบ (${stats.answered}/${stats.total})`}
            </span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setWsTab('answer');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`min-h-[46px] px-5 rounded-full shadow-lg inline-flex items-center gap-2 text-xs font-bold transition-transform hover:scale-[1.02] active:scale-[0.98] ${theme.btn}`}
          >
            <span>กลับไปทำข้อสอบ</span>
          </button>
        )}
      </div>

      {/* Mobile Ergonomic Thumb-Zone Action Dock (Fitts's Law: primary CTA in natural thumb reach) */}
      <div className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-[#13161D]/95 backdrop-blur-md border-t border-black/[0.08] dark:border-white/[0.08] px-3 pt-2 pb-safe">
        <div className="flex items-center gap-2">
          {wsTab === 'answer' && firstUnanswered && stats.answered > 0 && (
            <button
              type="button"
              onClick={() => scrollToQuestion(firstUnanswered.num)}
              aria-label={`ไปข้อว่างข้อ ${firstUnanswered.num}`}
              className="min-h-[46px] px-2.5 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-200 text-[11px] font-bold tabular-nums shrink-0"
            >
              #{firstUnanswered.num}
            </button>
          )}
          {wsTab === 'answer' ? (
            <button
              type="button"
              data-tour="ws-grade-mobile"
              onClick={() => { setWsTab('grade'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`flex-1 min-h-[46px] px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-bold tabular-nums ${
                isAllAnswered ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : theme.btn
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isAllAnswered
                  ? 'ครบแล้ว! ตรวจเลย'
                  : `ตรวจ (${stats.answered}/${stats.total})`}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => { setWsTab('answer'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className={`flex-1 min-h-[46px] px-3 rounded-xl inline-flex items-center justify-center gap-1.5 text-xs font-bold ${theme.btn}`}
            >
              <span>กลับไปทำข้อสอบ</span>
            </button>
          )}
          {flags.omr_scanner_enabled && (
            <button
              type="button"
              onClick={handleRequestScan}
              aria-label="สแกนกระดาษ OMR"
              className="min-h-[46px] px-3.5 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F3] dark:bg-[#0B0D11] inline-flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0"
            >
              <Camera className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>สแกน</span>
            </button>
          )}
          {flags.study_helpers_enabled && (
            <button
              type="button"
              data-tour="ws-helpers-mobile"
              onClick={onOpenHelpers}
              aria-label="ตัวช่วยทำโจทย์"
              className={`min-h-[46px] px-3.5 rounded-xl border inline-flex items-center justify-center gap-1.5 text-xs font-semibold shrink-0 ${
                helpersOpen
                  ? theme.badge
                  : 'border-black/[0.08] dark:border-white/[0.1] bg-[#F5F5F3] dark:bg-[#0B0D11]'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>ตัวช่วย</span>
            </button>
          )}
        </div>
      </div>
      {reportTarget && (
        <ReportKeyModal
          subjectTitle={subject.name}
          chapterTitle={chapter.name}
          catalogBookId={subject.catalogBookId}
          catalogChapterId={chapter.catalogChapterId}
          questionNum={reportTarget.qNum}
          currentAnswer={reportTarget.currentAnswer}
          choices={chapter.choices}
          theme={theme}
          onClose={() => setReportTarget(null)}
          showToast={showToast}
        />
      )}
    </div>
  );
}
