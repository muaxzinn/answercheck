'use client';

import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Inbox,
  MessageSquareWarning,
  Trash2,
  XCircle,
} from 'lucide-react';
import type { UserReportKind, UserReportRecord, UserReportStatus } from '@/types/domain';

interface ReportsTabProps {
  reports: UserReportRecord[];
  onRefresh: () => Promise<void>;
  showToast: (msg: string) => void;
}

const KIND_LABELS: Record<UserReportKind, { label: string; cls: string }> = {
  key_errata: {
    label: 'แจ้งเฉลยผิด',
    cls: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
  },
  bug: {
    label: 'แจ้งปัญหาใช้งาน',
    cls: 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30',
  },
  book_request: {
    label: 'ขอเพิ่มหนังสือ/ข้อสอบ',
    cls: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30',
  },
  feedback: {
    label: 'ข้อความ / ข้อเสนอแนะ',
    cls: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30',
  },
};

export function ReportsTab({ reports, onRefresh, showToast }: ReportsTabProps) {
  const [filter, setFilter] = useState<'all' | 'open' | 'key_errata' | 'resolved'>('open');
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const openCount = useMemo(
    () => reports.filter((r) => r.status === 'open').length,
    [reports]
  );

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (filter === 'open') return r.status === 'open';
      if (filter === 'resolved') return r.status !== 'open';
      if (filter === 'key_errata') return r.kind === 'key_errata';
      return true;
    });
  }, [reports, filter]);

  const handleUpdateStatus = async (report: UserReportRecord, status: UserReportStatus) => {
    setBusyId(report.id);
    try {
      const adminNote = notes[report.id] ?? report.adminNote ?? '';
      const res = await fetch(`/api/admin/reports/${report.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNote }),
      });
      if (res.ok) {
        await onRefresh();
        showToast(
          status === 'resolved'
            ? 'ทำเครื่องหมายแก้ไขเรียบร้อยแล้ว'
            : status === 'dismissed'
              ? 'ปิดรายการรายงานแล้ว'
              : 'เปิดสถานะรอตรวจสอบอีกครั้ง'
        );
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('ลบรายงานนี้ถาวร?')) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/reports/${id}`, { method: 'DELETE' });
      if (res.ok) {
        await onRefresh();
        showToast('ลบรายงานแล้ว');
      }
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-sm sm:text-base font-bold flex items-center gap-2">
            <MessageSquareWarning className="w-4 h-4 text-amber-500" />
            <span>รายงานเฉลย &amp; ข้อความจากผู้ใช้</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            รอตรวจสอบ {openCount} รายการ • ทั้งหมด {reports.length} รายการ
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['open', `รอตรวจ (${openCount})`],
              ['key_errata', 'แจ้งเฉลยผิด'],
              ['resolved', 'จัดการแล้ว'],
              ['all', 'ทั้งหมด'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold border ${
                filter === id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#161920] border border-dashed border-[#D6D6D0] dark:border-[#262B36] rounded-xl p-10 text-center space-y-2">
          <Inbox className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-semibold">ไม่มีรายการในหมวดนี้</p>
          <p className="text-xs text-slate-500">
            เมื่อผู้ใช้แจ้งแก้ไขเฉลยทางการ หรือส่งข้อความจากหน้าตั้งค่า รายการจะมาปรากฏที่นี่ทันที
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rep) => {
            const kindMeta = KIND_LABELS[rep.kind] || KIND_LABELS.feedback;
            const noteVal = notes[rep.id] ?? rep.adminNote;
            return (
              <div
                key={rep.id}
                className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${kindMeta.cls}`}>
                      {kindMeta.label}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        rep.status === 'open'
                          ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-200'
                          : rep.status === 'resolved'
                            ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-800 dark:text-emerald-200'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                      }`}
                    >
                      {rep.status === 'open'
                        ? 'รอตรวจสอบ'
                        : rep.status === 'resolved'
                          ? 'แก้ไขแล้ว'
                          : 'ปิดเรื่อง'}
                    </span>
                    {rep.reporterKeyLabel && (
                      <span className="text-[11px] font-mono text-slate-500">
                        รหัส: {rep.reporterKeyLabel}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {new Date(rep.createdAt).toLocaleString('th-TH')}
                  </span>
                </div>

                {(rep.subjectTitle || rep.chapterTitle || rep.questionNum !== null) && (
                  <div className="p-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs space-y-0.5">
                    {rep.subjectTitle && <div className="font-bold">{rep.subjectTitle}</div>}
                    {rep.chapterTitle && <div className="text-slate-500">{rep.chapterTitle}</div>}
                    {rep.questionNum !== null && (
                      <div className="font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
                        ข้อที่ {rep.questionNum}
                        {rep.currentAnswer ? ` • เฉลยเดิม: ${rep.currentAnswer}` : ''}
                        {rep.suggestedAnswer ? ` → เสนอแก้เป็น: ${rep.suggestedAnswer}` : ''}
                      </div>
                    )}
                  </div>
                )}

                <p className="text-sm whitespace-pre-wrap leading-relaxed">{rep.message}</p>

                {rep.contactInfo && (
                  <p className="text-xs text-slate-500">
                    ช่องทางติดต่อกลับ: <strong className="text-slate-700 dark:text-slate-200">{rep.contactInfo}</strong>
                  </p>
                )}

                <div className="pt-2 border-t border-[#E5E5E0] dark:border-[#262B36] flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  <input
                    type="text"
                    value={noteVal}
                    onChange={(e) =>
                      setNotes((prev) => ({ ...prev, [rep.id]: e.target.value }))
                    }
                    placeholder="โน้ตบันทึกของแอดมิน (ไม่บังคับ)..."
                    className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs"
                  />
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={busyId === rep.id}
                      onClick={() => handleUpdateStatus(rep, 'resolved')}
                      className="min-h-[38px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>แก้ไขแล้ว</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === rep.id}
                      onClick={() => handleUpdateStatus(rep, 'dismissed')}
                      className="min-h-[38px] px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold inline-flex items-center gap-1 disabled:opacity-60"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>ปิดเรื่อง</span>
                    </button>
                    <button
                      type="button"
                      disabled={busyId === rep.id}
                      onClick={() => handleDelete(rep.id)}
                      aria-label="ลบรายงาน"
                      className="w-9 h-[38px] rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600 inline-flex items-center justify-center"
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
