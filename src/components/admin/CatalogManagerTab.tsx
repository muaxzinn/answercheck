'use client';

import { useState } from 'react';
import { BookMarked, Edit3, ExternalLink, Eye, EyeOff, Plus, Save, Sparkles, Trash2, X } from 'lucide-react';
import { OFFICIAL_SOURCE_OPTIONS, getOfficialSourceMeta } from '@/lib/catalog/source-meta';
import { ACCENT_THEMES } from '@/components/theme';
import { formatAnswerKeyAsText, parseBulkAnswerKey } from '@/lib/storage/catalog-sync';
import { CHOICE_PRESETS } from '@/lib/storage/db';
import type { AccentThemeKey, CatalogBook, CatalogRequiredTier, OfficialSourceType } from '@/types/domain';

interface EditableChapter {
  id?: string;
  title: string;
  numQuestions: number;
  choices: string[];
  answerKeyText: string;
  sourceUrl: string;
  sourceType: OfficialSourceType | "";
  sourceLabel: string;
}

interface CatalogManagerTabProps {
  books: CatalogBook[];
  onRefresh: () => Promise<void>;
  showToast: (msg: string) => void;
}

function emptyChapter(idx: number): EditableChapter {
  return {
    title: `ชุดที่ ${idx}`,
    numQuestions: 30,
    choices: ['1', '2', '3', '4', '5'],
    answerKeyText: '',
    sourceUrl: '',
    sourceType: '',
    sourceLabel: '',
  };
}

export function CatalogManagerTab({ books, onRefresh, showToast }: CatalogManagerTabProps) {
  const [editingId, setEditingId] = useState<string | 'new' | null>(null);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSeedStarters = async () => {
    setSeeding(true);
    try {
      const res = await fetch("/api/admin/catalog/seed", { method: "POST" });
      const data = await res.json();
      if (res.ok && data.ok) {
        await onRefresh();
        showToast(`อัปเดตคลังข้อสอบทางการสำเร็จ +${data.addedCount} ชุด (ลบชุดจำลองเก่า ${data.removedLegacyCount ?? 0}, ข้ามซ้ำ ${data.skippedCount})`);
      }
    } finally {
      setSeeding(false);
    }
  };

  // Form state
  const [title, setTitle] = useState('');
  const [subjectCategory, setSubjectCategory] = useState('คณิตศาสตร์');
  const [publisher, setPublisher] = useState('');
  const [edition, setEdition] = useState('');
  const [description, setDescription] = useState('');
  const [coverAccent, setCoverAccent] = useState<AccentThemeKey>('indigo');
  const [sourceUrl, setSourceUrl] = useState('');
  const [sourceType, setSourceType] = useState<OfficialSourceType>('official_pdf');
  const [sourceLabel, setSourceLabel] = useState('');
  const [published, setPublished] = useState(true);
  const [requiredTier, setRequiredTier] = useState<CatalogRequiredTier>('free');
  const [chapters, setChapters] = useState<EditableChapter[]>([emptyChapter(1)]);

  const openCreate = () => {
    setEditingId('new');
    setTitle('');
    setSubjectCategory('คณิตศาสตร์');
    setPublisher('');
    setEdition('');
    setDescription('');
    setCoverAccent('indigo');
    setSourceUrl('');
    setSourceType('official_pdf');
    setSourceLabel('');
    setPublished(true);
    setRequiredTier('free');
    setChapters([emptyChapter(1)]);
  };

  const openEdit = (book: CatalogBook) => {
    setEditingId(book.id);
    setTitle(book.title);
    setSubjectCategory(book.subjectCategory);
    setPublisher(book.publisher);
    setEdition(book.edition);
    setDescription(book.description);
    setCoverAccent(book.coverAccent);
    setSourceUrl(book.sourceUrl || '');
    setSourceType(book.sourceType || 'official_portal');
    setSourceLabel(book.sourceLabel || '');
    setPublished(book.published);
    setRequiredTier(book.requiredTier || 'free');
    setChapters(
      book.chapters.length
        ? book.chapters.map((c) => ({
            id: c.id,
            title: c.title,
            numQuestions: c.numQuestions,
            choices: c.choices,
            answerKeyText: formatAnswerKeyAsText(c.answerKey, c.numQuestions),
            sourceUrl: c.sourceUrl || '',
            sourceType: (c.sourceType || '') as OfficialSourceType | '',
            sourceLabel: c.sourceLabel || '',
          }))
        : [emptyChapter(1)]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || chapters.length === 0) return;
    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        subjectCategory: subjectCategory.trim() || 'ทั่วไป',
        publisher: publisher.trim(),
        edition: edition.trim(),
        description: description.trim(),
        coverAccent,
        sourceUrl: sourceUrl.trim(),
        sourceType,
        sourceLabel: sourceLabel.trim(),
        published,
        requiredTier,
        chapters: chapters.map((c) => {
          const parsedKey = parseBulkAnswerKey(c.answerKeyText, c.choices, c.numQuestions);
          return {
            id: c.id,
            title: c.title.trim() || 'บทเรียน',
            numQuestions: Math.max(1, Math.min(100, Number(c.numQuestions) || 20)),
            choices: c.choices,
            answerKey: Object.fromEntries(
              Object.entries(parsedKey).map(([k, v]) => [String(k), v])
            ),
            sourceUrl: c.sourceUrl.trim(),
            sourceType: c.sourceType,
            sourceLabel: c.sourceLabel.trim(),
          };
        }),
      };

      const isNew = editingId === 'new';
      const url = isNew ? '/api/admin/catalog' : `/api/admin/catalog/${editingId}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        showToast(data.error || 'บันทึกหนังสือไม่สำเร็จ');
        return;
      }

      await onRefresh();
      setEditingId(null);
      showToast(
        isNew
          ? `เพิ่มหนังสือ "${data.book.title}" เข้าคลังกลางแล้ว`
          : `อัปเดต "${data.book.title}" เป็น v${data.book.version} แล้ว`
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (book: CatalogBook) => {
    if (!confirm(`ลบหนังสือ "${book.title}" ออกจากคลังกลาง?`)) return;
    const res = await fetch(`/api/admin/catalog/${book.id}`, { method: 'DELETE' });
    if (res.ok) {
      await onRefresh();
      showToast('ลบหนังสือออกจากคลังกลางแล้ว');
    }
  };

  if (editingId !== null) {
    return (
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-6 space-y-5"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#E5E5E0] dark:border-[#262B36]">
          <h2 className="text-base font-bold">
            {editingId === 'new' ? 'เพิ่มหนังสือเข้าคลังกลาง' : 'แก้ไขหนังสือ (จะอัปเดตเวอร์ชันอัตโนมัติ)'}
          </h2>
          <button
            type="button"
            onClick={() => setEditingId(null)}
            aria-label="ยกเลิก"
            className="w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Book Metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">ชื่อหนังสือ / ชุดข้อสอบ</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น ฟิสิกส์ขนมหวาน เล่ม 1, A-Level คณิต 1 รวมข้อสอบ 10 พ.ศ."
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">หมวดวิชา</label>
            <input
              type="text"
              required
              value={subjectCategory}
              onChange={(e) => setSubjectCategory(e.target.value)}
              placeholder="เช่น ฟิสิกส์, คณิตศาสตร์, TGAT, อังกฤษ"
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ผู้แต่ง / สำนักพิมพ์</label>
            <input
              type="text"
              value={publisher}
              onChange={(e) => setPublisher(e.target.value)}
              placeholder="เช่น อ.อำพล, สนพ.พ.ศ.พัฒนา"
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ระดับสิทธิ์ที่เข้าถึงได้</label>
            <select
              value={requiredTier}
              onChange={(e) => setRequiredTier(e.target.value as CatalogRequiredTier)}
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-medium"
            >
              <option value="free">ฟรีทุกคน (Free — ไม่ต้องใช้คีย์)</option>
              <option value="standard">ทั่วไป (Standard ขึ้นไป)</option>
              <option value="pro">เฉพาะ Pro ขึ้นไป (ล็อกคลังพิเศษ)</option>
              <option value="beta">เฉพาะ Beta / Admin</option>
              <option value="admin">เฉพาะ Admin เท่านั้น</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ครั้งที่พิมพ์ / ปี</label>
            <input
              type="text"
              value={edition}
              onChange={(e) => setEdition(e.target.value)}
              placeholder="เช่น พิมพ์ครั้งที่ 5 / 2569"
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">สีสันปกหนังสือ</label>
            <div className="grid grid-cols-5 gap-1.5">
              {(Object.keys(ACCENT_THEMES) as AccentThemeKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setCoverAccent(k)}
                  className={`min-h-[42px] rounded-lg border flex items-center justify-center ${
                    coverAccent === k
                      ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15'
                      : 'border-[#E5E5E0] dark:border-[#262B36]'
                  }`}
                  title={ACCENT_THEMES[k].name}
                >
                  <span className={`w-4 h-4 rounded-full ${ACCENT_THEMES[k].swatch}`} />
                </button>
              ))}
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">คำอธิบายสั้น</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="รายละเอียดเพิ่มเติมหรือหมายเหตุเกี่ยวกับหนังสือเล่มนี้..."
              className="w-full p-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">ประเภทลิงก์ต้นทาง (Official Link Type)</label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as OfficialSourceType)}
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            >
              {OFFICIAL_SOURCE_OPTIONS.map((opt) => (
                <option key={opt.type} value={opt.type}>
                  {opt.shortLabel}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">คำอธิบายลิงก์ต้นทาง</label>
            <input
              type="text"
              value={sourceLabel}
              onChange={(e) => setSourceLabel(e.target.value)}
              placeholder="เช่น mytcas.com — ข้อสอบจริงพร้อมเฉลยทางการ"
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold mb-1">ลิงก์ทางการระดับเล่ม (URL ของหน่วยงานเจ้าของข้อสอบ)</label>
            <input
              type="url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://www.mytcas.com/answers-t69/ หรือ https://www.niets.or.th/..."
              className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
            />
          </div>

          <label className="sm:col-span-2 flex items-center gap-2 text-sm font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 accent-indigo-600"
            />
            <span>เผยแพร่ให้นักเรียนมองเห็นในคลังหนังสือกลาง</span>
          </label>
        </div>

        {/* Chapters Builder */}
        <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold tabular-nums">
              รายการบท / ชุดข้อสอบ ({chapters.length} บท)
            </h3>
            <button
              type="button"
              onClick={() => setChapters((prev) => [...prev, emptyChapter(prev.length + 1)])}
              className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มบท</span>
            </button>
          </div>

          <div className="space-y-3">
            {chapters.map((ch, idx) => {
              const parsedCount = Object.keys(
                parseBulkAnswerKey(ch.answerKeyText, ch.choices, ch.numQuestions)
              ).length;
              return (
                <div
                  key={ch.id || `new-${idx}`}
                  className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-500 tabular-nums">
                      ชุดที่ {idx + 1}
                    </span>
                    {chapters.length > 1 && (
                      <button
                        type="button"
                        onClick={() =>
                          setChapters((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs font-semibold text-rose-600 hover:underline inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ลบบทนี้</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        ชื่อบท / ชุด
                      </label>
                      <input
                        type="text"
                        required
                        value={ch.title}
                        onChange={(e) =>
                          setChapters((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            )
                          )
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        จำนวนข้อ (1–100)
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={100}
                        value={ch.numQuestions}
                        onChange={(e) =>
                          setChapters((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, numQuestions: Number(e.target.value) } : item
                            )
                          )
                        }
                        className="w-full min-h-[42px] px-3 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-bold tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="block text-[11px] font-semibold text-slate-500 mb-1">
                      ตัวเลือก
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { label: "1–4", choices: ["1", "2", "3", "4"] },
                        { label: "1–5", choices: ["1", "2", "3", "4", "5"] },
                        { label: "1–3", choices: ["1", "2", "3"] },
                        { label: "ก–ง", choices: ["ก", "ข", "ค", "ง"] },
                        { label: "ก–จ", choices: ["ก", "ข", "ค", "ง", "จ"] },
                        { label: "A–D", choices: ["A", "B", "C", "D"] },
                        { label: "A–E", choices: ["A", "B", "C", "D", "E"] },
                      ].map((preset) => {
                        const active = ch.choices.join(",") === preset.choices.join(",");
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() =>
                              setChapters((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, choices: [...preset.choices] } : item
                                )
                              )
                            }
                            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold border ${
                              active
                                ? "bg-indigo-600 text-white border-indigo-600"
                                : "bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]"
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                      <input
                        type="text"
                        aria-label="กำหนดตัวเลือกเองสำหรับบทนี้"
                        defaultValue={ch.choices.join(", ")}
                        key={`ch-choices-${idx}-${ch.choices.length}`}
                        onBlur={(e) => {
                          const parsed = e.target.value
                            .split(/[,\s]+/)
                            .map((s) => s.trim())
                            .filter(Boolean)
                            .slice(0, 5);
                          if (parsed.length >= 2) {
                            setChapters((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, choices: parsed } : item
                              )
                            );
                          }
                        }}
                        placeholder="กำหนดเอง เช่น 1, 2, 3, 4"
                        className="w-40 min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] focus:border-indigo-500 text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-500">
                        เฉลยทางการ (พิมพ์รวดเดียว เช่น &quot;ก ข ค ง ก&quot; หรือ &quot;1:ก 2:ข&quot; — เว้นว่างได้)
                      </label>
                      <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        อ่านเฉลยได้ {parsedCount}/{ch.numQuestions} ข้อ
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      value={ch.answerKeyText}
                      onChange={(e) =>
                        setChapters((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, answerKeyText: e.target.value } : item
                          )
                        )
                      }
                      placeholder={`เช่น ${ch.choices.join(' ')} ...`}
                      className="w-full p-2.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        ประเภทลิงก์ชุดนี้ (ไม่บังคับ)
                      </label>
                      <select
                        value={ch.sourceType}
                        onChange={(e) =>
                          setChapters((prev) =>
                            prev.map((item, i) =>
                              i === idx
                                ? { ...item, sourceType: e.target.value as OfficialSourceType | "" }
                                : item
                            )
                          )
                        }
                        className="w-full min-h-[40px] px-2.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs"
                      >
                        <option value="">ใช้ตามระดับเล่ม</option>
                        {OFFICIAL_SOURCE_OPTIONS.map((opt) => (
                          <option key={opt.type} value={opt.type}>
                            {opt.shortLabel}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                        ลิงก์ทางการของชุดนี้ (เช่น ลิงก์ PDF ตรงจาก ทปอ. / สอวน.)
                      </label>
                      <input
                        type="url"
                        value={ch.sourceUrl}
                        onChange={(e) =>
                          setChapters((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, sourceUrl: e.target.value } : item
                            )
                          )
                        }
                        placeholder="https://assets.mytcas.com/..."
                        className="w-full min-h-[40px] px-2.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#E5E5E0] dark:border-[#262B36]">
          <button
            type="button"
            onClick={() => setEditingId(null)}
            className="min-h-[44px] px-4 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-sm font-semibold"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] inline-flex items-center gap-2 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'กำลังบันทึก...' : 'บันทึกเข้าคลังกลาง'}</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold">คลังหนังสือกลาง (Central Book Catalog)</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            เพิ่มหรืออัปเดตโครงสร้างบทเรียนและเฉลยของหนังสือที่ใช้ร่วมกัน นักเรียนทุกคนสามารถกดดึงและอัปเดตเข้าเครื่องได้ทันที
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            disabled={seeding}
            onClick={handleSeedStarters}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{seeding ? "กำลังอัปเดต..." : "เติมคลังข้อสอบทางการ (6 ชุด + เฉลย TCAS69)"}</span>
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มหนังสือใหม่</span>
          </button>
        </div>
      </div>

      {books.length === 0 ? (
        <div className="bg-white dark:bg-[#161920] border border-dashed border-[#D6D6D0] dark:border-[#262B36] rounded-xl p-10 text-center space-y-3">
          <BookMarked className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold">ยังไม่มีหนังสือในคลังกลาง</p>
          <button
            type="button"
            onClick={openCreate}
            className="min-h-[42px] px-4 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>สร้างหนังสือเล่มแรก</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {books.map((book) => {
            const totalQ = book.chapters.reduce((s, c) => s + c.numQuestions, 0);
            const spine = ACCENT_THEMES[book.coverAccent || 'indigo'].swatch;
            return (
              <div
                key={book.id}
                className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 flex gap-3"
              >
                <div className={`w-1.5 rounded-full shrink-0 ${spine}`} aria-hidden="true" />
                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-[11px] font-semibold">
                          {book.subjectCategory}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                          v{book.version}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                            book.published
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {book.published ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                          <span>{book.published ? 'เผยแพร่' : 'แบบร่าง'}</span>
                        </span>
                      </div>
                      <h3 className="font-bold text-sm mt-1 truncate">{book.title}</h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {book.chapters.length} ชุด • {totalQ} ข้อ
                        {book.publisher ? ` • ${book.publisher}` : ''}
                      </p>
                      {book.sourceUrl && (
                        <a
                          href={book.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline mt-1"
                        >
                          <span>{getOfficialSourceMeta(book.sourceType).shortLabel}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#E5E5E0] dark:border-[#262B36]">
                    <button
                      type="button"
                      onClick={() => openEdit(book)}
                      className="min-h-[38px] flex-1 inline-flex items-center justify-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>แก้ไข / อัปเดตบท & เฉลย</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(book)}
                      aria-label={`ลบ ${book.title}`}
                      className="w-10 h-[38px] inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
