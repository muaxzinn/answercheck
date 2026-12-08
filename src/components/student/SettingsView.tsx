'use client';

import Link from 'next/link';
import { Download, KeyRound, LogOut, Moon, Shield, Sun, Upload } from 'lucide-react';
import { ACCENT_THEMES } from '@/components/theme';
import type { AccentThemeKey, StudentAppearanceSettings } from '@/types/domain';

interface SettingsViewProps {
  settings: StudentAppearanceSettings;
  onChangeSettings: (patch: Partial<StudentAppearanceSettings>) => void;
  keyInfo?: {
    codePreview: string;
    tier: string;
    mode: string;
    expiresAt: string | null;
  };
  subjectCount: number;
  chapterCount: number;
  onExportBackup: () => void;
  onTriggerImport: () => void;
  onLogout: () => void;
}

export function SettingsView({
  settings,
  onChangeSettings,
  keyInfo,
  subjectCount,
  chapterCount,
  onExportBackup,
  onTriggerImport,
  onLogout,
}: SettingsViewProps) {
  return (
    <div className="space-y-5 max-w-2xl">
      {/* Appearance */}
      <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-4">
        <h2 className="text-sm font-bold">หน้าตาและการแสดงผล</h2>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">โหมดสีหน้าจอ</div>
            <p className="text-xs text-slate-500">สลับระหว่างโหมดสว่างและโหมดมืดถนอมสายตา</p>
          </div>
          <button
            type="button"
            onClick={() => onChangeSettings({ darkMode: !settings.darkMode })}
            className="min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold shrink-0"
          >
            {settings.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            <span>{settings.darkMode ? 'โหมดมืด' : 'โหมดสว่าง'}</span>
          </button>
        </div>

        <div className="space-y-2 pt-3 border-t border-[#E5E5E0] dark:border-[#262B36]">
          <span className="block text-sm font-semibold">สีธีมหลัก</span>
          <div className="grid grid-cols-5 gap-2">
            {(Object.keys(ACCENT_THEMES) as AccentThemeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onChangeSettings({ accent: key })}
                className={`min-h-[54px] rounded-lg border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 ${
                  settings.accent === key
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15'
                    : 'border-[#E5E5E0] dark:border-[#262B36]'
                }`}
              >
                <span className={`w-4 h-4 rounded-full ${ACCENT_THEMES[key].swatch}`} />
                <span>{ACCENT_THEMES[key].name}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between pt-3 border-t border-[#E5E5E0] dark:border-[#262B36] min-h-[44px] cursor-pointer">
          <div>
            <div className="text-sm font-semibold">แสดงข้อสอบ 2 คอลัมน์บนแท็บเล็ตและคอม</div>
            <p className="text-xs text-slate-500">ช่วยให้เห็นจำนวนข้อสอบได้มากขึ้นในหน้าจอเดียว</p>
          </div>
          <input
            type="checkbox"
            checked={settings.twoColumns}
            onChange={(e) => onChangeSettings({ twoColumns: e.target.checked })}
            className="w-5 h-5 accent-indigo-600 shrink-0"
          />
        </label>
      </section>

      {/* Local Browser Cache Backup */}
      <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-3.5">
        <div>
          <h2 className="text-sm font-bold">ข้อมูลในแคชเบราว์เซอร์</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            เก็บในเครื่องนี้ {subjectCount} วิชา / หนังสือ • {chapterCount} ชุดข้อสอบ (ไม่ส่งคำตอบขึ้นเซิร์ฟเวอร์)
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออกไฟล์สำรองข้อมูล (JSON)</span>
          </button>
          <button
            type="button"
            onClick={onTriggerImport}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
          >
            <Upload className="w-4 h-4" />
            <span>นำเข้าไฟล์สำรองข้อมูล</span>
          </button>
        </div>
      </section>

      {/* Access Key & Account */}
      <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-4">
        <h2 className="text-sm font-bold">สิทธิ์การเข้าใช้งาน</h2>

        {keyInfo && (
          <div className="p-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span className="font-mono font-bold">{keyInfo.codePreview}</span>
              <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold uppercase text-[10px]">
                {keyInfo.tier}
              </span>
            </div>
            <span className="text-slate-500 tabular-nums">
              {keyInfo.expiresAt
                ? `หมดอายุ ${new Date(keyInfo.expiresAt).toLocaleDateString('th-TH')}`
                : 'ใช้งานถาวร'}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/admin"
            className="min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
          >
            <Shield className="w-4 h-4" />
            <span>เปิดหน้าผู้ดูแลระบบ</span>
          </Link>

          <button
            type="button"
            onClick={onLogout}
            className="min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>ล็อกหน้าจอ</span>
          </button>
        </div>
      </section>
    </div>
  );
}
