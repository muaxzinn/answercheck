'use client';

import { useEffect, useState } from 'react';
import { Camera, Plus, X } from 'lucide-react';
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
  onQuickScanChapter?: (subjectId: string, chapterId: string) => void;
}

export function CreateSheetModal({
  open,
  onClose,
  existingSubjects,
  defaultSubjectName = '',
  omrScannerEnabled,
  theme,
  onCreate,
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
    }))
  );

  useEffect(() => {
    if (open) {
      setSheetMode('create');
      setSubjectName(defaultSubjectName);
      setChapterName('');
    }
  }, [open, defaultSubjectName]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const s = subjectName.trim();
    const c = chapterName.trim();
    if (!s || !c) return;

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
      className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl sm:rounded-xl w-full max-w-lg max-h-[92dvh] flex flex-col overflow-hidden">
        <div className="pt-2.5 pb-1 flex justify-center sm:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="px-5 py-3.5 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between">
          <h2 className="text-base font-bold">
            {sheetMode === 'create' ? 'สร้างกระดาษคำตอบใหม่' : 'สแกน OMR ด่วน'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher when OMR & existing chapters are available */}
        {omrScannerEnabled && allChapters.length > 0 && onQuickScanChapter && !defaultSubjectName && (
          <div className="px-5 pt-3.5">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
              <button
                type="button"
                onClick={() => setSheetMode('create')}
                className={`min-h-[38px] rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  sheetMode === 'create'
                    ? 'bg-white dark:bg-[#1D212B] text-[#18181B] dark:text-white border border-[#E5E5E0] dark:border-[#262B36]'
                    : 'text-slate-500'
                }`}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>สร้างชุดใหม่</span>
              </button>
              <button
                type="button"
                onClick={() => setSheetMode('quick-scan')}
                className={`min-h-[38px] rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                  sheetMode === 'quick-scan'
                    ? 'bg-white dark:bg-[#1D212B] text-[#18181B] dark:text-white border border-[#E5E5E0] dark:border-[#262B36]'
                    : 'text-slate-500'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>สแกน OMR ด่วน</span>
              </button>
            </div>
          </div>
        )}

        {sheetMode === 'quick-scan' && onQuickScanChapter ? (
          <div className="overflow-y-auto p-5 space-y-2.5 pb-safe">
            <p className="text-xs text-slate-500">
              เลือกบทที่ต้องการนำคำตอบจากการสแกนกระดาษ OMR เข้าไปบันทึก:
            </p>
            <div className="space-y-2 max-h-[50dvh] overflow-y-auto">
              {allChapters.map((item) => (
                <button
                  key={`${item.subjectId}-${item.chapterId}`}
                  type="button"
                  onClick={() => {
                    onClose();
                    onQuickScanChapter(item.subjectId, item.chapterId);
                  }}
                  className="w-full text-left flex items-center justify-between gap-2 p-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-500"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] text-slate-500 truncate">{item.subjectName}</div>
                    <div className="text-sm font-bold truncate">{item.chapterName}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 shrink-0 tabular-nums">
                    <Camera className="w-3.5 h-3.5" />
                    <span>{item.total} ข้อ</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4 pb-safe">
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
                required
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="เช่น คณิตศาสตร์, ฟิสิกส์ขนมหวาน เล่ม 1"
                className="w-full min-h-[46px] px-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
              />
              {existingSubjects.length > 0 && !defaultSubjectName && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {existingSubjects.slice(0, 6).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSubjectName(sub.name)}
                      className="min-h-[32px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400 text-xs font-medium"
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
                required
                value={chapterName}
                onChange={(e) => setChapterName(e.target.value)}
                placeholder="เช่น บทที่ 1 เซต, ข้อสอบชุดที่ 1"
                className="w-full min-h-[46px] px-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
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
                  className="w-20 min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm text-center font-bold tabular-nums"
                />
                {[10, 20, 30, 50, 100].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setNumQuestions(n)}
                    className={`min-h-[44px] min-w-[44px] px-2.5 rounded-lg text-xs font-bold tabular-nums border ${
                      numQuestions === n
                        ? theme.badge
                        : 'border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115]'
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
                    className={`min-h-[42px] px-3 rounded-lg text-xs font-semibold border ${
                      choicePreset === key
                        ? theme.badge
                        : 'border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115]'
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
                  className="mt-2 w-full min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                />
              )}
            </div>

            <button
              type="submit"
              className={`w-full min-h-[48px] rounded-lg font-semibold text-sm inline-flex items-center justify-center gap-2 ${theme.btn}`}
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
