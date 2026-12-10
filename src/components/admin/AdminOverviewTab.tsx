'use client';

import Link from 'next/link';
import {
  Activity,
  BookMarked,
  Calculator,
  Camera,
  ExternalLink,
  FileText,
  Flag,
  KeyRound,
  MessageSquareWarning,
  Printer,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import type { UniversalOmrTemplate } from '@/lib/omr/universal-presets';
import type {
  AccessKeyRecord,
  AuditLogRecord,
  CatalogBook,
  FeatureFlagKey,
  FeatureFlags,
  SiteSettings,
  UserReportRecord,
} from '@/types/domain';

type AdminNavTarget = 'overview' | 'catalog' | 'omr' | 'reports' | 'keys' | 'flags' | 'settings' | 'security';

interface AdminOverviewTabProps {
  books: CatalogBook[];
  omrTemplates: UniversalOmrTemplate[];
  reports: UserReportRecord[];
  keys: AccessKeyRecord[];
  flags: FeatureFlags;
  flagshipConnected: boolean;
  siteSettings: SiteSettings;
  logs: AuditLogRecord[];
  onNavigate: (tab: AdminNavTarget) => void;
  onToggleFlag: (key: FeatureFlagKey, nextVal: boolean) => Promise<void>;
  onOpenPrintStudio: () => void;
  onOpenScanner: () => void;
  onOpenHelpers: () => void;
  onRefresh: () => Promise<void>;
}

const MONITOR_FLAGS: Array<{ key: FeatureFlagKey; label: string }> = [
  { key: 'book_catalog_enabled', label: 'คลังหนังสือกลาง' },
  { key: 'omr_scanner_enabled', label: 'สแกน OMR' },
  { key: 'omr_print_enabled', label: 'ปริ้น PDF' },
  { key: 'study_helpers_enabled', label: 'ตัวช่วยทำโจทย์' },
  { key: 'answer_key_auto_grade', label: 'ตรวจอัตโนมัติ' },
  { key: 'maintenance_mode', label: 'ปิดปรับปรุงระบบ' },
];

export function AdminOverviewTab({
  books,
  omrTemplates,
  reports,
  keys,
  flags,
  flagshipConnected,
  siteSettings,
  logs,
  onNavigate,
  onToggleFlag,
  onOpenPrintStudio,
  onOpenScanner,
  onOpenHelpers,
  onRefresh,
}: AdminOverviewTabProps) {
  const totalChapters = books.reduce((sum, b) => sum + b.chapters.length, 0);
  const activeOmr = omrTemplates.filter((t) => t.active).length;
  const activeKeys = keys.filter((k) => k.status === 'active').length;
  const openReports = reports.filter((r) => r.status === 'open');

  return (
    <div className="space-y-5">
      {/* Live KPI Monitor Cards (clickable) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="text-left bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB] rounded-xl p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">คลังหนังสือทางการ</span>
            <BookMarked className="w-4 h-4 text-[#2563EB]" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1.5">{books.length}</div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            รวม {totalChapters} ชุดข้อสอบ
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('omr')}
          className="text-left bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB] rounded-xl p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">กระดาษคำตอบ PDF</span>
            <FileText className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1.5 text-indigo-600 dark:text-indigo-400">
            {activeOmr}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            เปิดแสดงจาก {omrTemplates.length} ชุด
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('keys')}
          className="text-left bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-emerald-500 rounded-xl p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">Access Keys</span>
            <KeyRound className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1.5 text-emerald-600 dark:text-emerald-400">
            {activeKeys}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            ใช้งานได้จาก {keys.length} คีย์
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reports')}
          className="text-left bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-amber-500 rounded-xl p-4 transition-colors"
        >
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold">รายงานรอตรวจสอบ</span>
            <MessageSquareWarning className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums mt-1.5 text-amber-600 dark:text-amber-400">
            {openReports.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
            ทั้งหมด {reports.length} รายการ
          </div>
        </button>
      </div>

      {/* All-in-One Command Center Tools (run any student-side command right inside Admin) */}
      <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">เครื่องมือใช้งานและทดสอบฟังก์ชันทั้งหมด</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              สั่งปริ้น PDF กำหนดเอง ทดสอบสแกน OMR และตรวจสูตรตัวช่วยทุกวิชาได้ทันทีจากหน้าแอดมิน
            </p>
          </div>
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[34px] px-3 rounded-xl border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>รีเฟรชข้อมูล</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          <button
            type="button"
            onClick={onOpenPrintStudio}
            className="p-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white text-left transition-colors shadow-sm"
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <Printer className="w-4 h-4 shrink-0" />
              <span>สตูดิโอปริ้น PDF</span>
            </div>
            <p className="text-[11px] text-blue-100 mt-1">
              กำหนดข้อ ตัวเลือก หัวกระดาษ หน้าปก และเข้าเล่ม A5
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenScanner}
            className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB] text-left transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <Camera className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>ทดสอบสแกน OMR</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              เปิดกล้องหรืออัปโหลดรูปตรวจความแม่นยำการสแกน
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenHelpers}
            className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB] text-left transition-colors"
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <Calculator className="w-4 h-4 text-indigo-600 shrink-0" />
              <span>ตัวช่วย & คลังสูตร</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              ตรวจสูตรคณิต ฟิสิกส์ เคมี ตารางธาตุ และเครื่องคิดเลข
            </p>
          </button>

          <Link
            href="/"
            target="_blank"
            className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-[#2563EB] text-left transition-colors block"
          >
            <div className="flex items-center gap-2 text-xs font-bold">
              <ExternalLink className="w-4 h-4 text-slate-600 dark:text-slate-300 shrink-0" />
              <span>เปิดหน้าเว็บผู้ใช้</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              ดูหน้าจอจริงในแท็บใหม่เพื่อตรวจการแสดงผล
            </p>
          </Link>
        </div>
      </section>

      {/* System Status & Quick Feature Flag Monitor */}
      <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-bold">มอนิเตอร์สถานะระบบ & Feature Flags</h2>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span
              className={`px-2 py-0.5 rounded-full font-semibold ${
                flagshipConnected
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}
            >
              {flagshipConnected ? 'Flagship เชื่อมต่อแล้ว' : 'ใช้ค่าใน D1'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
              ประกาศหน้าเว็บ: {siteSettings.announcementEnabled ? 'เปิดแสดง' : 'ปิดอยู่'}
            </span>
            <button
              type="button"
              onClick={() => onNavigate('flags')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              จัดการทั้งหมด
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {MONITOR_FLAGS.map((item) => {
            const on = Boolean(flags[item.key]);
            const isDanger = item.key === 'maintenance_mode' && on;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => onToggleFlag(item.key, !on)}
                className={`p-2.5 rounded-xl border text-left transition-colors ${
                  isDanger
                    ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40'
                    : on
                      ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                      : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36]'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  {item.key === 'maintenance_mode' ? (
                    <ShieldAlert className={`w-3.5 h-3.5 ${on ? 'text-rose-600' : 'text-slate-400'}`} />
                  ) : (
                    <Flag className={`w-3.5 h-3.5 ${on ? 'text-emerald-600' : 'text-slate-400'}`} />
                  )}
                  <span
                    className={`text-[10px] font-bold ${
                      isDanger
                        ? 'text-rose-600 dark:text-rose-400'
                        : on
                          ? 'text-emerald-700 dark:text-emerald-300'
                          : 'text-slate-400'
                    }`}
                  >
                    {on ? 'ON' : 'OFF'}
                  </span>
                </div>
                <div className="text-xs font-semibold mt-1.5 truncate">{item.label}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 2-Column Live Feed: Recent Reports + Recent Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">รายงานและข้อความล่าสุด</h2>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              ดูทั้งหมด ({reports.length})
            </button>
          </div>
          {reports.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">ยังไม่มีรายงานจากผู้ใช้</p>
          ) : (
            <div className="space-y-2">
              {reports.slice(0, 4).map((r) => (
                <div
                  key={r.id}
                  className="p-2.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] flex items-start justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{r.message}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {r.kind} • {new Date(r.createdAt).toLocaleString('th-TH')}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                      r.status === 'open'
                        ? 'bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300'
                        : 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                    }`}
                  >
                    {r.status === 'open' ? 'รอตรวจ' : 'เสร็จแล้ว'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">ประวัติการทำงานระบบล่าสุด</h2>
            <button
              type="button"
              onClick={() => onNavigate('security')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              ดู Log ทั้งหมด
            </button>
          </div>
          {logs.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">ยังไม่มีประวัติการทำงาน</p>
          ) : (
            <div className="space-y-2">
              {logs.slice(0, 5).map((l) => (
                <div
                  key={l.id}
                  className="px-3 py-2 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-mono font-semibold">{l.event_type}</span>
                    <span className="text-slate-500 ml-1.5">• {l.actor}</span>
                  </div>
                  <span className="text-[11px] text-slate-500 tabular-nums shrink-0">
                    {new Date(l.created_at).toLocaleTimeString('th-TH', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
