'use client';

import { useEffect, useState } from 'react';
import { AlertCircle, Camera, FileText, KeyRound, Plus, Printer, X } from 'lucide-react';
import type { UniversalOmrTemplate } from '@/lib/omr/universal-presets';
import type { AccentPalette } from '@/components/theme';
import { CHOICE_PRESETS } from '@/lib/storage/db';
import type { ChoicePresetKey, Subject } from '@/types/domain';

interface CreateSheetModalProps {
  open: boolean;
  onClose: () => void;
  existingSubjects: Subject[];
  defaultSubjectName?: string;
  omrScannerEnabled: boolean;
  theme: AccentPalette;
  onCreate: (input: {
    subjectName: string;
    chapterName: string;
    numQuestions: number;
    choices: string[];
  }) => void;
  universalTemplates?: UniversalOmrTemplate[];
  onPrintUniversalTemplate?: (tpl: UniversalOmrTemplate) => void;
  onQuickScanChapter?: (subjectId: string, chapterId: string, hasKey: boolean) => void;
}

const EXAM_TEMPLATES = [
  { label: "A-Level • 30 ข้อ 5 ตัวเลือก", subject: "A-Level", chapter: "ชุดฝึกทำที่ 1", count: 30, preset: "th5" as ChoicePresetKey },
  { label: "TGAT/TPAT • 60 ข้อ 5 ตัวเลือก", subject: "TGAT ความถนัดทั่วไป", chapter: "พาร์ทฝึกทำที่ 1", count: 60, preset: "th5" as ChoicePresetKey },
  { label: "ก.พ. ภาค ก. • 50 ข้อ ก-ง", subject: "ก.พ. ภาค ก.", chapter: "ชุดความสามารถทั่วไป", count: 50, preset: "th4" as ChoicePresetKey },
  { label: "TOEIC • 100 ข้อ A-D", subject: "TOEIC Reading/Listening", chapter: "Practice Test 1", count: 100, preset: "en4" as ChoicePresetKey },
  { label: "แบบฝึกท้ายบท • 20 ข้อ ก-ง", subject: "", chapter: "แบบฝึกหัดท้ายบทที่ 1", count: 20, preset: "th4" as ChoicePresetKey },
];

export function CreateSheetModal({
  open,
  onClose,
  existingSubjects,
  defaultSubjectName = '',
  omrScannerEnabled,
  theme,
  onCreate,
  universalTemplates = [],
  onPrintUniversalTemplate,
  onQuickScanChapter,
}: CreateSheetModalProps) {
  const [sheetMode, setSheetMode] = useState<'create' | 'quick-scan'>('create');
  const [subjectName, setSubjectName] = useState(defaultSubjectName);
  const [chapterName, setChapterName] = useState('');
  const [numQuestions, setNumQuestions] = useState(30);
  const [choicePreset, setChoicePreset] = useState<ChoicePresetKey>('th4');
  const [customChoices, setCustomChoices] = useState('ถูก, ผิด');

  const allChapters = existingSubjects.flatMap((s) =>
    s.chapters.map((c) => ({
      subjectId: s.id,
      subjectName: s.name,
      chapterId: c.id,
      chapterName: c.name,
      total: c.questions.length,
      keyCount: Object.keys(c.answerKey || {}).length,
    }))
  );

  useEffect(() => {
    if (!open) return;
    setSheetMode('create');
    setSubjectName(defaultSubjectName);
    setChapterName('');
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, defaultSubjectName, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = subjectName.trim() || 'วิชาทั่วไป';
    const c = chapterName.trim() || `ชุดฝึกทำที่ ${existingSubjects.reduce((sum, sub) => sum + sub.chapters.length, 0) + 1}`;

    const choices =
      choicePreset === 'custom'
        ? customChoices
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean)
            .slice(0, 5)
        : [...CHOICE_PRESETS[choicePreset].choices];

    onCreate({
      subjectName: s,
      chapterName: c,
      numQuestions: Math.max(1, Math.min(100, Number(numQuestions) || 20)),
      choices: choices.length >= 2 ? choices : ['ก', 'ข', 'ค', 'ง'],
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="สร้างกระดาษคำตอบหรือสแกนด่วน"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div className="bg-white dark:bg-[#13161D] border-t sm:border border-black/[0.08] dark:border-white/[0.08] rounded-t-2xl sm:rounded-2xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="px-5 py-3.5 border-b border-black/[0.06] dark:border-white/[0.07] flex items-center justify-between">
          <h2 data-tour="create-tabs" className="text-base font-bold">
            {sheetMode === 'create' ? 'สร้างกระดาษคำตอบใหม่' : 'สแกนกระดาษคำตอบ OMR'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="w-10 h-10 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1C202B] flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher: Create New vs Quick OMR Scan */}
        {omrScannerEnabled && onQuickScanChapter && !defaultSubjectName && (
          <div className="px-5 pt-4">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F0F0EC] dark:bg-[#0B0D11] border border-black/[0.05] dark:border-white/[0.07]">
              <button
                type="button"
                onClick={() => setSheetMode('create')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  sheetMode === 'create'
                    ? 'bg-white dark:bg-[#1C202B] text-[#18181B] dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <Plus className="w-4 h-4" />
                <span>สร้างชุดใหม่</span>
              </button>
              <button
                type="button"
                onClick={() => setSheetMode('quick-scan')}
                className={`min-h-[40px] rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
                  sheetMode === 'quick-scan'
                    ? 'bg-white dark:bg-[#1C202B] text-[#18181B] dark:text-white shadow-xs'
                    : 'text-slate-500'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>สแกน OMR</span>
              </button>
            </div>
          </div>
        )}

        {sheetMode === 'quick-scan' && onQuickScanChapter ? (
          <div className="overflow-y-auto p-5 space-y-3 pb-safe">
            {/* Universal Central OMR PDF Hub inside Scan Modal */}
            {universalTemplates.length > 0 && onPrintUniversalTemplate && (
              <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-500/10 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-800 dark:text-indigo-200">
                    <FileText className="w-4 h-4 shrink-0" />
                    <span>กระดาษคำตอบส่วนกลาง PDF</span>
                  </div>
                  <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                    ใช้ได้กับทุกข้อสอบ
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {universalTemplates.slice(0, 4).map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onPrintUniversalTemplate(tpl);
                      }}
                      className="text-left p-2.5 rounded-lg bg-white dark:bg-[#13161D] border border-indigo-200/70 dark:border-indigo-500/25 hover:border-indigo-500 transition-colors flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">{tpl.title}</div>
                        <div className="text-[10px] text-slate-500 tabular-nums truncate">
                          {tpl.numQuestions} ข้อ • {tpl.choices.join(" ")}
                        </div>
                      </div>
                      <Printer className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200/80 dark:border-amber-500/25 text-amber-900 dark:text-amber-200 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                ระบบต้องมี <strong>เฉลยคำตอบล่วงหน้า</strong> ก่อนสแกน เพื่อให้ตรวจคะแนนได้ทันที หากบทไหนยังไม่มีเฉลย แตะเพื่อไปตั้งเฉลยก่อนได้เลย
              </span>
            </div>

            {allChapters.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 space-y-3">
                <p>ยังไม่มีชุดข้อสอบในคลัง กรุณาสร้างชุดข้อสอบและตั้งเฉลยก่อนสแกน</p>
                <button
                  type="button"
                  onClick={() => setSheetMode('create')}
                  className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold ${theme.btn}`}
                >
                  ไปสร้างชุดใหม่
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[50dvh] overflow-y-auto">
                {allChapters.map((item) => {
                  const ready = item.keyCount > 0;
                  return (
                    <button
                      key={`${item.subjectId}-${item.chapterId}`}
                      type="button"
                      onClick={() => {
                        onClose();
                        onQuickScanChapter(item.subjectId, item.chapterId, ready);
                      }}
                      className={`w-full text-left flex items-center justify-between gap-3 p-3.5 rounded-xl border transition-colors ${
                        ready
                          ? 'bg-[#F5F5F3] dark:bg-[#1A1E28] border-black/[0.06] dark:border-white/[0.08] hover:border-emerald-500'
                          : 'bg-[#F5F5F3]/60 dark:bg-[#13161D] border-dashed border-amber-300 dark:border-amber-500/35 hover:border-amber-500'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 truncate">{item.subjectName}</div>
                        <div className="text-sm font-bold truncate">{item.chapterName}</div>
                        <div className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                          {item.total} ข้อ
                        </div>
                      </div>
                      {ready ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold shrink-0 tabular-nums">
                          <Camera className="w-3.5 h-3.5" />
                          <span>พร้อมสแกน {item.keyCount}/{item.total}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-xs font-semibold shrink-0">
                          <KeyRound className="w-3.5 h-3.5" />
                          <span>ตั้งเฉลยก่อน</span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4 pb-safe">
            {!defaultSubjectName && (
              <div>
                <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                  เทมเพลตข้อสอบมาตรฐาน
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EXAM_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => {
                        if (tpl.subject && !subjectName) setSubjectName(tpl.subject);
                        else if (tpl.subject) setSubjectName(tpl.subject);
                        setChapterName(tpl.chapter);
                        setNumQuestions(tpl.count);
                        setChoicePreset(tpl.preset);
                      }}
                      className="min-h-[42px] px-2.5 rounded-lg bg-[#F0F0EC] dark:bg-[#1C202B] hover:border-indigo-500 border border-transparent text-xs font-semibold transition-colors"
                    >
                      {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div>
              <label
                htmlFor="modal-subject"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                ชื่อหนังสือ / วิชา
              </label>
              <input
                id="modal-subject"
                type="text"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="เช่น คณิตศาสตร์, ฟิสิกส์ขนมหวาน เล่ม 1"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.08] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
              />
              {existingSubjects.length > 0 && !defaultSubjectName && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {existingSubjects.slice(0, 6).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSubjectName(sub.name)}
                      className="min-h-[40px] px-2.5 rounded-lg bg-[#F0F0EC] dark:bg-[#1C202B] hover:border-indigo-400 text-xs font-medium"
                    >
                      {sub.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label
                htmlFor="modal-chapter"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                บทเรียน / ชุดข้อสอบ
              </label>
              <input
                id="modal-chapter"
                type="text"
                value={chapterName}
                onChange={(e) => setChapterName(e.target.value)}
                placeholder="เช่น บทที่ 1 เซต, ข้อสอบชุดที่ 1"
                className="w-full min-h-[46px] px-3.5 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.08] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label
                htmlFor="modal-count"
                className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
              >
                จำนวนข้อ
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  id="modal-count"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={100}
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                  className="w-20 min-h-[44px] px-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.08] text-base sm:text-sm text-center font-bold tabular-nums"
                />
                {[10, 20, 30, 50, 100].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNumQuestions(n)}
                    className={`min-h-[44px] min-w-[44px] px-2.5 rounded-xl text-xs font-bold tabular-nums border ${
                      numQuestions === n
                        ? theme.badge
                        : 'border-black/[0.08] dark:border-white/[0.08] bg-[#F5F5F3] dark:bg-[#0B0D11]'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                รูปแบบตัวเลือก
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(CHOICE_PRESETS) as ChoicePresetKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setChoicePreset(key)}
                    className={`min-h-[42px] px-3 rounded-xl text-xs font-semibold border ${
                      choicePreset === key
                        ? theme.badge
                        : 'border-black/[0.08] dark:border-white/[0.08] bg-[#F5F5F3] dark:bg-[#0B0D11]'
                    }`}
                  >
                    {CHOICE_PRESETS[key].label}
                  </button>
                ))}
              </div>
              {choicePreset === 'custom' && (
                <input
                  type="text"
                  value={customChoices}
                  onChange={(e) => setCustomChoices(e.target.value)}
                  placeholder="คั่นด้วยลูกน้ำ เช่น ถูก, ผิด"
                  className="mt-2 w-full min-h-[42px] px-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.08] text-base sm:text-sm"
                />
              )}
            </div>

            <button
              type="submit"
              className={`w-full min-h-[48px] rounded-xl font-semibold text-sm inline-flex items-center justify-center gap-2 ${theme.btn}`}
            >
              <Plus className="w-4 h-4" />
              <span>สร้างและเริ่มทำข้อสอบ</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
