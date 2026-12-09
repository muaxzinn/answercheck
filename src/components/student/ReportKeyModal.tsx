'use client';

import { useState } from 'react';
import { MessageSquareWarning, Send, X } from 'lucide-react';
import type { AccentPalette } from '@/components/theme';

interface ReportKeyModalProps {
  subjectTitle: string;
  chapterTitle: string;
  catalogBookId?: string;
  catalogChapterId?: string;
  questionNum: number | null;
  currentAnswer: string;
  choices: string[];
  theme: AccentPalette;
  onClose: () => void;
  showToast: (msg: string) => void;
}

export function ReportKeyModal({
  subjectTitle,
  chapterTitle,
  catalogBookId,
  catalogChapterId,
  questionNum,
  currentAnswer,
  choices,
  theme,
  onClose,
  showToast,
}: ReportKeyModalProps) {
  const [suggestedAnswer, setSuggestedAnswer] = useState('');
  const [message, setMessage] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 3) {
      setError('กรุณาระบุเหตุผลหรือรายละเอียดอย่างน้อย 3 ตัวอักษร');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'key_errata',
          subjectTitle,
          chapterTitle,
          catalogBookId: catalogBookId || null,
          catalogChapterId: catalogChapterId || null,
          questionNum,
          currentAnswer,
          suggestedAnswer,
          message: message.trim(),
          contactInfo: contactInfo.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || 'ส่งรายงานไม่สำเร็จ กรุณาลองใหม่');
        return;
      }
      showToast('ส่งรายงานเฉลยถึงแอดมินเรียบร้อยแล้ว');
      onClose();
    } catch {
      setError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="รายงานแก้ไขเฉลยทางการ"
      className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
    >
      <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl sm:rounded-xl w-full max-w-md overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <MessageSquareWarning className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <h2 className="text-sm sm:text-base font-bold truncate">รายงานแก้ไขเฉลยทางการ</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิด"
            className="w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs space-y-1">
            <div className="font-bold truncate">{subjectTitle}</div>
            <div className="text-slate-500 truncate">{chapterTitle}</div>
            {questionNum !== null && (
              <div className="font-mono font-semibold text-indigo-600 dark:text-indigo-400 pt-0.5">
                ข้อที่ {questionNum} • เฉลยทางการปัจจุบัน: {currentAnswer || '—'}
              </div>
            )}
          </div>

          {questionNum !== null && (
            <div className="space-y-1.5">
              <span className="block text-xs font-semibold">เฉลยที่คิดว่าถูกต้อง (ไม่บังคับ)</span>
              <div className="flex flex-wrap gap-1.5">
                {choices.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSuggestedAnswer((prev) => (prev === c ? '' : c))}
                    className={`min-w-[40px] h-10 px-3 rounded-full text-xs font-bold border ${
                      suggestedAnswer === c
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-[#1C202B] border-[#E5E5E0] dark:border-[#262B36]'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="errata-msg" className="block text-xs font-semibold mb-1">
              รายละเอียด / แหล่งอ้างอิงที่ตรวจพบ
            </label>
            <textarea
              id="errata-msg"
              rows={3}
              required
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setError('');
              }}
              placeholder="เช่น ทปอ. ประกาศแก้เฉลยข้อนี้เป็นตัวเลือก 3 หรือให้คะแนนฟรี..."
              className="w-full p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label htmlFor="errata-contact" className="block text-xs font-semibold mb-1">
              ช่องทางติดต่อกลับ (LINE / อีเมล — ไม่บังคับ)
            </label>
            <input
              id="errata-contact"
              type="text"
              value={contactInfo}
              onChange={(e) => setContactInfo(e.target.value)}
              placeholder="เช่น @lineid หรือ email@example.com"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          {error && <p className="text-xs text-rose-600 font-semibold">{error}</p>}

          <div className="flex items-center justify-end gap-2 pt-2 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 rounded-xl border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60 ${theme.btn}`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'กำลังส่ง...' : 'ส่งรายงานถึงแอดมิน'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
