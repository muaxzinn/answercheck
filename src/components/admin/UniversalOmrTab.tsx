'use client';

import { useState } from 'react';
import {
  FileText,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import { OmrPrintModal } from '@/components/omr/OmrPrintModal';
import {
  universalTemplateToSheetConfig,
  type UniversalOmrTemplate,
} from '@/lib/omr/universal-presets';
import type { OmrSheetConfig } from '@/lib/omr/layout';

interface UniversalOmrTabProps {
  templates: UniversalOmrTemplate[];
  onRefresh: () => Promise<void>;
  showToast: (msg: string) => void;
}

const CHOICE_PRESET_OPTIONS = [
  { label: '1 2 3 4 5', choices: ['1', '2', '3', '4', '5'] },
  { label: 'ก ข ค ง', choices: ['ก', 'ข', 'ค', 'ง'] },
  { label: 'ก ข ค ง จ', choices: ['ก', 'ข', 'ค', 'ง', 'จ'] },
  { label: 'A B C D', choices: ['A', 'B', 'C', 'D'] },
  { label: 'A B C D E', choices: ['A', 'B', 'C', 'D', 'E'] },
];

export function UniversalOmrTab({
  templates,
  onRefresh,
  showToast,
}: UniversalOmrTabProps) {
  const [items, setItems] = useState<UniversalOmrTemplate[]>(templates);
  const [saving, setSaving] = useState(false);
  const [previewConfig, setPreviewConfig] = useState<OmrSheetConfig | null>(null);

  // Sync if parent refreshes from server
  const [lastSyncedJson, setLastSyncedJson] = useState(() => JSON.stringify(templates));
  const incomingJson = JSON.stringify(templates);
  if (incomingJson !== lastSyncedJson) {
    setLastSyncedJson(incomingJson);
    setItems(templates);
  }

  // New template form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [numQuestions, setNumQuestions] = useState(30);
  const [choiceIdx, setChoiceIdx] = useState(0);
  const [badge, setBadge] = useState('แนะนำ');

  const persist = async (next: UniversalOmrTemplate[], successMsg: string) => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/omr-templates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templates: next }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) {
        showToast(json.error || 'บันทึกไม่สำเร็จ');
      } else {
        setItems(next);
        showToast(successMsg);
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      showToast('กรุณากรอกชื่อกระดาษคำตอบ');
      return;
    }
    const preset = CHOICE_PRESET_OPTIONS[choiceIdx] || CHOICE_PRESET_OPTIONS[0];
    const nextItem: UniversalOmrTemplate = {
      id: `uni-${Date.now().toString(36)}`,
      title: cleanTitle,
      subtitle: subtitle.trim() || `${numQuestions} ข้อ • ${preset.choices.length} ตัวเลือก`,
      numQuestions: Math.max(1, Math.min(100, Number(numQuestions) || 30)),
      choices: [...preset.choices],
      badge: badge.trim() || undefined,
      active: true,
    };
    const next = [...items, nextItem];
    await persist(next, 'เพิ่มกระดาษคำตอบส่วนกลางเรียบร้อย');
    setTitle('');
    setSubtitle('');
  };

  const handleToggleActive = async (id: string) => {
    const next = items.map((t) => (t.id === id ? { ...t, active: !t.active } : t));
    await persist(next, 'อัปเดตสถานะการแสดงผลแล้ว');
  };

  const handleDelete = async (id: string) => {
    if (items.length <= 1) {
      showToast('ต้องมีกระดาษคำตอบส่วนกลางอย่างน้อย 1 ชุด');
      return;
    }
    const next = items.filter((t) => t.id !== id);
    await persist(next, 'ลบกระดาษคำตอบออกจากรายการแล้ว');
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/admin/omr-templates', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reset: true }),
      });
      if (res.ok) {
        showToast('คืนค่าชุดกระดาษคำตอบมาตรฐานแล้ว');
        await onRefresh();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Form */}
      <form
        onSubmit={handleAdd}
        className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">จัดการกระดาษคำตอบส่วนกลาง PDF</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              ชุดกระดาษที่เปิดใช้งานจะแสดงบนหน้าแรกและในหน้าต่างสแกน OMR เพื่อให้ผู้ใช้ดาวน์โหลดหรือสั่งปริ้นได้ทันที
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleResetDefaults}
            className="min-h-[38px] px-3 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>คืนค่าเริ่มต้น</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <label className="block space-y-1 sm:col-span-2">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              ชื่อชุดกระดาษคำตอบ
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น กระดาษคำตอบกลาง 60 ข้อ"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.1] text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              จำนวนข้อ
            </span>
            <input
              type="number"
              min={1}
              max={100}
              value={numQuestions}
              onChange={(e) => setNumQuestions(Number(e.target.value))}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.1] text-sm font-mono tabular-nums"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              รูปแบบตัวเลือก
            </span>
            <select
              value={choiceIdx}
              onChange={(e) => setChoiceIdx(Number(e.target.value))}
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.1] text-sm"
            >
              {CHOICE_PRESET_OPTIONS.map((opt, idx) => (
                <option key={opt.label} value={idx}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 sm:col-span-2 lg:col-span-3">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              คำอธิบายสั้น
            </span>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="เช่น ใช้ได้กับข้อสอบ TGAT และ TPAT ทุกพาร์ท"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.1] text-sm"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              ป้ายกำกับ
            </span>
            <input
              type="text"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="เช่น ยอดนิยม"
              className="w-full min-h-[42px] px-3 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.08] dark:border-white/[0.1] text-sm"
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[42px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            {saving ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>เพิ่มชุดกระดาษคำตอบ</span>
          </button>
        </div>
      </form>

      {/* Active Templates List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((tpl) => (
          <div
            key={tpl.id}
            className={`bg-white dark:bg-[#13161D] border rounded-2xl p-4 flex flex-col justify-between gap-3 ${
              tpl.active
                ? 'border-black/[0.06] dark:border-white/[0.07]'
                : 'border-dashed border-slate-300 dark:border-slate-700 opacity-65'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <h3 className="text-sm font-bold truncate">{tpl.title}</h3>
                  {tpl.badge && (
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold">
                      {tpl.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">{tpl.subtitle}</p>
                <div className="text-[11px] font-mono text-slate-500 tabular-nums">
                  {tpl.numQuestions} ข้อ • ตัวเลือก {tpl.choices.join(' ')}
                </div>
              </div>
              <button
                type="button"
                onClick={() => handleToggleActive(tpl.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 ${
                  tpl.active
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {tpl.active ? 'แสดงอยู่' : 'ซ่อนอยู่'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
              <button
                type="button"
                onClick={() => setPreviewConfig(universalTemplateToSheetConfig(tpl))}
                className="min-h-[36px] px-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>พรีวิว / ปริ้น PDF</span>
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDelete(tpl.id)}
                className="min-h-[36px] px-2.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบ</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {previewConfig && (
        <OmrPrintModal
          open
          onClose={() => setPreviewConfig(null)}
          config={previewConfig}
        />
      )}
    </div>
  );
}
