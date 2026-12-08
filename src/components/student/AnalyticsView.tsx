'use client';

import { useMemo } from 'react';
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Flag,
  History,
  RotateCcw,
} from 'lucide-react';
import type { AccentPalette } from '@/components/theme';
import { computeStudyAnalytics } from '@/lib/storage/analytics';
import type { StudentLocalDB } from '@/types/domain';

interface AnalyticsViewProps {
  db: StudentLocalDB;
  theme: AccentPalette;
  onStartRetakeChapter: (subjectId: string, chapterId: string) => void;
  onOpenChapter: (subjectId: string, chapterId: string) => void;
}

export function AnalyticsView({
  db,
  theme,
  onStartRetakeChapter,
  onOpenChapter,
}: AnalyticsViewProps) {
  const data = useMemo(() => computeStudyAnalytics(db), [db]);

  if (data.totalChapters === 0) {
    return (
      <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-8 text-center space-y-2 max-w-lg mx-auto mt-4">
        <BarChart3 className="w-8 h-8 text-slate-400 mx-auto" />
        <h2 className="text-base font-bold">ยังไม่มีสถิติการฝึกทำโจทย์</h2>
        <p className="text-xs sm:text-sm text-slate-500">
          เมื่อคุณเริ่มทำข้อสอบและตรวจคะแนน สถิติความแม่นยำและคลังข้อผิดจะถูกรวบรวมไว้ที่นี่อัตโนมัติ
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Compact Real Stats Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 space-y-1">
          <div className="text-xs font-medium text-slate-500">ความแม่นยำรวม</div>
          <div className="text-2xl font-bold tabular-nums">
            {data.overallAccuracy !== null ? `${data.overallAccuracy}%` : '—'}
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            ถูก {data.totalCorrect} • ผิด {data.totalWrong}
          </div>
        </div>

        <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 space-y-1">
          <div className="text-xs font-medium text-slate-500">ทำไปแล้วทั้งหมด</div>
          <div className="text-2xl font-bold tabular-nums">{data.totalAnswered}</div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            จากทั้งหมด {data.totalQuestions} ข้อ
          </div>
        </div>

        <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 space-y-1">
          <div className="text-xs font-medium text-slate-500">ข้อที่ต้องซ่อม</div>
          <div className="text-2xl font-bold tabular-nums text-rose-600 dark:text-rose-400">
            {data.totalWrong}
          </div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            กระจายใน {data.mistakeChapters.length} บท
          </div>
        </div>

        <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 space-y-1">
          <div className="text-xs font-medium text-slate-500">รอบที่บันทึก</div>
          <div className="text-2xl font-bold tabular-nums">{data.totalAttempts}</div>
          <div className="text-[11px] text-slate-500 tabular-nums">
            ในแอป {data.digitalAttempts} • สแกน OMR {data.omrAttempts}
          </div>
        </div>
      </section>

      {/* Priority #1: Global Mistake Bank */}
      <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span className="tabular-nums">
              คลังข้อผิดที่ควรซ่อม ({data.mistakeChapters.length} บท)
            </span>
          </h2>
        </div>

        {data.mistakeChapters.length === 0 ? (
          <div className="py-5 text-center text-xs text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-2 font-semibold">
            <CheckCircle2 className="w-4 h-4" />
            <span>ยอดเยี่ยม! ไม่มีข้อผิดค้างให้ซ่อมในตอนนี้</span>
          </div>
        ) : (
          <div className="space-y-2">
            {data.mistakeChapters.map((item) => (
              <div
                key={`${item.subjectId}-${item.chapterId}`}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]"
              >
                <div className="min-w-0">
                  <div className="text-xs text-slate-500 truncate">{item.subjectName}</div>
                  <div className="text-sm font-bold truncate">{item.chapterName}</div>
                  <div className="text-xs text-rose-600 dark:text-rose-400 font-semibold tabular-nums mt-0.5">
                    ผิด {item.wrongCount} ข้อ จาก {item.totalQuestions} ข้อ
                    {item.accuracy !== null ? ` (ถูก ${item.accuracy}%)` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onStartRetakeChapter(item.subjectId, item.chapterId)}
                  className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 ${theme.btn}`}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>ซ่อมข้อผิดทันที</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Subject Mastery Breakdown & Flagged Items */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-3.5">
          <h2 className="text-sm font-bold">ความแม่นยำแยกตามวิชา / หนังสือ</h2>
          <div className="space-y-3">
            {data.subjectMastery.map((sub) => {
              const pct = sub.accuracy ?? 0;
              return (
                <div key={sub.subjectId} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold truncate">{sub.subjectName}</span>
                    <span className="font-mono font-bold tabular-nums text-slate-600 dark:text-slate-300 shrink-0">
                      {sub.accuracy !== null ? `${sub.accuracy}%` : 'ยังไม่ตรวจ'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-[#262B36] overflow-hidden">
                    <div
                      className={`h-full ${
                        sub.accuracy === null
                          ? 'bg-slate-300 dark:bg-slate-600'
                          : pct >= 80
                            ? 'bg-emerald-600'
                            : pct >= 50
                              ? 'bg-amber-500'
                              : 'bg-rose-600'
                      }`}
                      style={{ width: `${sub.accuracy !== null ? pct : 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-3.5">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Flag className="w-4 h-4 text-amber-500" />
            <span className="tabular-nums">ข้อที่ปักธงไว้ทบทวน ({data.totalFlagged})</span>
          </h2>
          {data.flaggedChapters.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">
              ยังไม่มีข้อที่ปักธงไว้ในตอนนี้
            </p>
          ) : (
            <div className="space-y-2">
              {data.flaggedChapters.map((item) => (
                <button
                  key={`${item.subjectId}-${item.chapterId}`}
                  type="button"
                  onClick={() => onOpenChapter(item.subjectId, item.chapterId)}
                  className="w-full text-left flex items-center justify-between gap-2 p-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500 truncate">{item.subjectName}</div>
                    <div className="text-xs font-bold truncate">{item.chapterName}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-bold tabular-nums shrink-0">
                    {item.flaggedCount} ข้อ
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Recent Attempts Timeline */}
      <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-3">
        <h2 className="text-sm font-bold flex items-center gap-2">
          <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <span>ประวัติการบันทึกคะแนนล่าสุด</span>
        </h2>
        {data.recentAttempts.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">
            ยังไม่มีประวัติการบันทึกคะแนน
          </p>
        ) : (
          <div className="space-y-2">
            {data.recentAttempts.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onOpenChapter(a.subjectId, a.chapterId)}
                className="w-full text-left flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400 text-xs"
              >
                <div className="min-w-0">
                  <span className="font-bold">{a.chapterName}</span>
                  <span className="text-slate-500 ml-1.5">({a.subjectName})</span>
                </div>
                <div className="flex items-center gap-2 tabular-nums">
                  <span className="font-bold text-emerald-700 dark:text-emerald-400">
                    {a.score}/{a.total} ({Math.round((a.score / Math.max(1, a.total)) * 100)}%)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1D212B] border border-[#E5E5E0] dark:border-[#262B36] text-[11px]">
                    {a.source === 'omr' ? 'OMR' : 'ในแอป'}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
