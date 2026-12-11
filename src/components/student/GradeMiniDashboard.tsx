'use client';

import { CheckCircle2, Clock, Flag, RotateCcw, Target, XCircle } from 'lucide-react';
import { computeSectionBreakdown } from '@/lib/storage/section-breakdown';
import type { Chapter } from '@/types/domain';

interface GradeMiniDashboardProps {
  chapter: Chapter;
  stats: {
    total: number;
    answered: number;
    correct: number;
    wrong: number;
    flagged: number;
    graded: number;
    accuracy: number | null;
    keyCount: number;
  };
  elapsedSec: number;
  onJumpToQuestion: (qNum: number) => void;
  onGoToMistakeRepair: () => void;
}

export function GradeMiniDashboard({
  chapter,
  stats,
  elapsedSec,
  onJumpToQuestion,
  onGoToMistakeRepair,
}: GradeMiniDashboardProps) {
  const scorePct = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;
  const attemptedAccuracy = stats.accuracy ?? 0;
  const isComplete = stats.total > 0 && stats.graded >= stats.total;
  const ungraded = Math.max(0, stats.total - stats.graded);
  const avgSec = stats.answered > 0 && elapsedSec > 0 ? Math.round(elapsedSec / stats.answered) : 0;
  const wrongNums = chapter.questions.filter((q) => q.grade === 'wrong').map((q) => q.num);
  const sectionBlocks = computeSectionBreakdown(chapter.questions);

  // SVG Ring math — always reflects true score out of TOTAL questions (correct / total)
  const r = 34;
  const circumference = 2 * Math.PI * r;
  const ringRatio = stats.graded > 0 ? scorePct / 100 : 0;
  const strokeOffset = circumference * (1 - ringRatio);

  const tier =
    stats.graded === 0
      ? { label: 'รอตรวจคะแนน', cls: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300' }
      : !isComplete
        ? {
            label: `ทำแล้ว ${stats.graded}/${stats.total} • แม่นยำ ${attemptedAccuracy}%`,
            cls: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
          }
        : scorePct >= 80
          ? { label: 'ยอดเยี่ยม (≥80%)', cls: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' }
          : scorePct >= 60
            ? { label: 'ผ่านเกณฑ์ดี (≥60%)', cls: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' }
            : { label: 'ควรทบทวนเพิ่ม (<60%)', cls: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300' };

  const ringStroke =
    stats.graded === 0
      ? 'stroke-slate-300 dark:stroke-slate-700'
      : scorePct >= 80
        ? 'stroke-emerald-500'
        : scorePct >= 60
          ? 'stroke-indigo-500'
          : 'stroke-amber-500';

  return (
    <section
      aria-label="แดชบอร์ดสรุปผลคะแนน"
      className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-4"
    >
      {/* Top Row: Ring Gauge + 4 KPI Cards */}
      <div className="flex flex-wrap items-center gap-4">
        {/* Ring Score Card */}
        <div className="flex items-center gap-3.5 shrink-0">
          <div className="relative w-20 h-20 shrink-0">
            <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={r}
                fill="none"
                strokeWidth="7"
                className="stroke-slate-100 dark:stroke-[#1C202B]"
              />
              <circle
                cx="40"
                cy="40"
                r={r}
                fill="none"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                className={`transition-[stroke-dashoffset] duration-300 ${ringStroke}`}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold font-mono tabular-nums leading-none">
                {stats.graded > 0 ? `${scorePct}%` : '—'}
              </span>
              <span className="text-[10px] text-slate-500 mt-0.5 tabular-nums">
                {stats.correct}/{stats.total}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-semibold text-slate-500 block">Mini Dashboard สรุปผล</span>
            <div className="text-base font-bold tabular-nums">
              ได้ {stats.correct} จาก {stats.total} ข้อ
            </div>
            <span className={`inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold ${tier.cls}`}>
              {tier.label}
            </span>
          </div>
        </div>

        {/* 4 Compact KPI Tiles */}
        <div className="flex-1 min-w-[240px] grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20">
            <div className="flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>ตอบถูก</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-emerald-700 dark:text-emerald-300 mt-0.5">
              {stats.correct}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20">
            <div className="flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap text-rose-700 dark:text-rose-300">
              <XCircle className="w-3.5 h-3.5" />
              <span>ตอบผิด</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-rose-700 dark:text-rose-300 mt-0.5">
              {stats.wrong}
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-black/[0.06] dark:border-white/[0.07]">
            <div className="flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap text-slate-500">
              <Target className="w-3.5 h-3.5" />
              <span>ยังไม่ตรวจ</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums mt-0.5">{ungraded}</div>
          </div>

          <div className="p-2.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-black/[0.06] dark:border-white/[0.07]">
            <div className="flex items-center gap-1 text-[11px] font-semibold whitespace-nowrap text-slate-500">
              <Clock className="w-3.5 h-3.5" />
              <span>เฉลี่ย/ข้อ</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums mt-0.5">
              {avgSec > 0 ? `${avgSec}วิ` : '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Peak-End Section Breakdown (auto 20Q / 10Q / 5Q blocks — pinpoints weakest part immediately) */}
      {stats.graded > 0 && sectionBlocks.length >= 2 && (
        <div className="space-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.07]">
          <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
            <span className="font-semibold">คะแนนแยกตามช่วงข้อ (แตะเพื่อข้ามไปทบทวนช่วงนั้น)</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {sectionBlocks.map((blk) => (
              <button
                key={blk.label}
                type="button"
                onClick={() => onJumpToQuestion(blk.start)}
                className={`p-2.5 rounded-xl border text-left transition-colors space-y-1.5 ${
                  blk.isWeakest
                    ? 'bg-amber-50/80 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/35'
                    : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-black/[0.05] dark:border-white/[0.07] hover:border-indigo-400'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    {blk.label}
                  </span>
                  {blk.isWeakest ? (
                    <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[9px] font-bold shrink-0">
                      ควรเน้น
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono font-bold tabular-nums text-slate-500">
                      {blk.pct}%
                    </span>
                  )}
                </div>
                <div className="h-1.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      blk.pct >= 80
                        ? 'bg-emerald-500'
                        : blk.pct >= 60
                          ? 'bg-indigo-500'
                          : 'bg-amber-500'
                    }`}
                    style={{ width: `${blk.pct}%` }}
                  />
                </div>
                <div className="text-[10px] font-mono text-slate-500 tabular-nums">
                  ถูก {blk.correct}/{blk.total}{blk.wrong > 0 ? ` • ผิด ${blk.wrong}` : ''}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Question Status Heatmap Strip */}
      <div className="space-y-1.5 pt-3 border-t border-black/[0.06] dark:border-white/[0.07]">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
          <span className="font-semibold">แผนที่ผลตรวจรายข้อ (แตะเลขข้อเพื่อดูเฉลยทันที)</span>
          <div className="flex items-center gap-2.5 shrink-0">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-emerald-500" /> ถูก
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-sm bg-rose-500" /> ผิด
            </span>
            <span className="inline-flex items-center gap-1">
              <Flag className="w-2.5 h-2.5 text-amber-500" /> ปักธง ({stats.flagged})
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1">
          {chapter.questions.map((q) => {
            const tileCls =
              q.grade === 'correct'
                ? 'bg-emerald-500 text-white border-emerald-600'
                : q.grade === 'wrong'
                  ? 'bg-rose-500 text-white border-rose-600'
                  : q.answer
                    ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-200 border-indigo-200 dark:border-indigo-500/30'
                    : 'bg-[#F5F5F3] dark:bg-[#1C202B] text-slate-500 border-black/[0.06] dark:border-white/[0.07]';
            return (
              <button
                key={q.num}
                type="button"
                onClick={() => onJumpToQuestion(q.num)}
                title={`ข้อ ${q.num}${q.answer ? ` • ตอบ ${q.answer}` : ''}${chapter.answerKey?.[q.num] ? ` • เฉลย ${chapter.answerKey[q.num]}` : ''}`}
                className={`w-10 h-10 rounded-md border text-[11px] font-mono font-bold tabular-nums flex items-center justify-center relative ${tileCls} ${
                  q.flagged ? 'ring-2 ring-amber-400 ring-offset-1 dark:ring-offset-[#13161D]' : ''
                }`}
              >
                {q.num}
              </button>
            );
          })}
        </div>
      </div>

      {/* Wrong Questions Callout + 1-Tap Mistake Repair */}
      {wrongNums.length > 0 && (
        <div className="p-3 rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
            <span className="font-bold">ข้อที่ตอบผิด ({wrongNums.length} ข้อ): </span>
            <span className="font-mono tabular-nums">
              {wrongNums.slice(0, 14).map((n) => `#${n}`).join(', ')}
              {wrongNums.length > 14 ? ` และอีก ${wrongNums.length - 14} ข้อ` : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={onGoToMistakeRepair}
            className="min-h-[36px] px-3 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>ซ่อมเฉพาะข้อที่ผิด</span>
          </button>
        </div>
      )}
    </section>
  );
}
