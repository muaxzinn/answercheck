'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Download,
  KeyRound,
  CheckCircle2,
  LogOut,
  MessageSquare,
  Moon,
  Send,
  Sun,
  Upload,
  Zap,
} from 'lucide-react';
import { ACCENT_THEMES } from '@/components/theme';
import type {
  AccentThemeKey,
  StudentAppearanceSettings,
  StudentAutomationSettings,
} from '@/types/domain';

interface SettingsViewProps {
  settings: StudentAppearanceSettings;
  automations: StudentAutomationSettings;
  onChangeSettings: (patch: Partial<StudentAppearanceSettings>) => void;
  onChangeAutomations: (patch: Partial<StudentAutomationSettings>) => void;
  keyInfo?: {
    codePreview: string;
    tier: string;
    mode: string;
    expiresAt: string | null;
  };
  subjectCount: number;
  chapterCount: number;
  needsBackupReminder: boolean;
  lastBackupAt?: number;
  onExportBackup: () => void;
  onTriggerImport: () => void;
  onOpenGuide: () => void;
  onStartSandboxMission?: () => void;
  onResetAllTours?: () => void;
  onLogout: () => void;
}

export function SettingsView({
  settings,
  automations,
  onChangeSettings,
  onChangeAutomations,
  keyInfo,
  subjectCount,
  chapterCount,
  needsBackupReminder,
  lastBackupAt,
  onExportBackup,
  onTriggerImport,
  onOpenGuide,
  onStartSandboxMission,
  onResetAllTours,
  onLogout,
}: SettingsViewProps) {
  const [msgKind, setMsgKind] = useState<'feedback' | 'bug' | 'book_request' | 'key_errata'>('feedback');
  const [msgText, setMsgText] = useState('');
  const [msgContact, setMsgContact] = useState('');
  const [msgSending, setMsgSending] = useState(false);
  const [msgStatus, setMsgStatus] = useState<{ ok: boolean; text: string } | null>(null);

  const handleSendAdminMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (msgText.trim().length < 3) {
      setMsgStatus({ ok: false, text: 'กรุณาพิมพ์ข้อความอย่างน้อย 3 ตัวอักษร' });
      return;
    }
    setMsgSending(true);
    setMsgStatus(null);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: msgKind,
          message: msgText.trim(),
          contactInfo: msgContact.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMsgStatus({ ok: false, text: data.error || 'ส่งข้อความไม่สำเร็จ' });
        return;
      }
      setMsgText('');
      setMsgContact('');
      setMsgStatus({ ok: true, text: 'ส่งข้อความถึงแอดมินเรียบร้อยแล้ว ทีมงานจะตรวจสอบโดยเร็วที่สุด' });
    } catch {
      setMsgStatus({ ok: false, text: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' });
    } finally {
      setMsgSending(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl">
      {/* Help & Guide Banner */}
      <section
        data-tour="set-guide"
        className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span>คู่มือการใช้งาน & ภารกิจทดลองใช้งานจริง</span>
            </h2>
            <p className="text-xs text-slate-500">
              ฝึกฝนใช้งานจริงพร้อมระบบออโตเมชั่น หรือรีเซ็ตให้คำแนะนำทุกหน้าแสดงใหม่อีกครั้ง
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenGuide}
            className="min-h-[42px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0"
          >
            เปิดคู่มือใช้งาน
          </button>
        </div>
        {(onStartSandboxMission || onResetAllTours) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-black/[0.06] dark:border-white/[0.07]">
            {onStartSandboxMission && (
              <button
                type="button"
                onClick={onStartSandboxMission}
                className="min-h-[40px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
              >
                เริ่มภารกิจทดลองใช้งานจริง (5 ข้อ + ออโตเมชั่น)
              </button>
            )}
            {onResetAllTours && (
              <button
                type="button"
                onClick={onResetAllTours}
                className="min-h-[40px] px-3.5 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold"
              >
                รีเซ็ตคำแนะนำทุกหน้า
              </button>
            )}
          </div>
        )}
      </section>

      {/* Smart Automations Section */}
      <section data-tour="set-appearance" className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-500" />
            <span>ระบบอัตโนมัติอัจฉริยะ (Smart Automations)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ปรับการทำงานอัตโนมัติระหว่างทำโจทย์และซิงก์ข้อมูลตามสไตล์ความถนัดของคุณ
          </p>
        </div>

        <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          {(
            [
              [
                'autoAdvance',
                'เลื่อนไปข้อถัดไปอัตโนมัติหลังตอบ',
                'เมื่อแตะฝนช้อยส์แล้ว ระบบจะเลื่อนโฟกัสไปยังข้อถัดไปที่ยังไม่ได้ตอบให้อัตโนมัติ',
              ],
              [
                'autoStartTimer',
                'เริ่มจับเวลาอัตโนมัติเมื่อฝนข้อแรก',
                'ไม่ต้องกลัวลืมกดจับเวลา ระบบเริ่มเดินนาฬิกาทันทีที่แตะทำข้อแรกของบท',
              ],
              [
                'keyboardShortcuts',
                'คีย์ลัดคีย์บอร์ด (1–5, A–E, F, ลูกศร)',
                'ทำข้อสอบความเร็วสูงบนแท็บเล็ตต่อคีย์บอร์ดหรือคอมพิวเตอร์',
              ],
              [
                'autoSyncCatalog',
                'ซิงก์อัปเดตหนังสือจากคลังกลางอัตโนมัติ',
                'ดึงบทใหม่และเฉลยที่แอดมินแก้ไขเข้าคลังอัตโนมัติโดยไม่ลบคำตอบเดิมของคุณ',
              ],
            ] as const
          ).map(([key, title, desc]) => {
            const enabled = Boolean(automations[key]);
            return (
              <div key={key} className="py-3.5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{title}</div>
                  <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enabled}
                  onClick={() => onChangeAutomations({ [key]: !enabled })}
                  className={`w-12 h-7 rounded-full transition-colors p-1 shrink-0 ${
                    enabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                      enabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">เป้าหมายการฝึกทำโจทย์รายวัน</div>
            <p className="text-xs text-slate-500">แสดงหลอดความคืบหน้าประจำวันบนหน้าหลัก</p>
          </div>
          <div className="flex items-center gap-1.5">
            {[15, 30, 50, 100].map((goal) => (
              <button
                key={goal}
                type="button"
                onClick={() => onChangeAutomations({ dailyGoalQuestions: goal })}
                className={`min-h-[36px] px-3 rounded-xl text-xs font-bold tabular-nums border ${
                  automations.dailyGoalQuestions === goal
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'border-black/[0.08] dark:border-white/[0.1]'
                }`}
              >
                {goal} ข้อ
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-4">
        <h2 className="text-sm font-bold">หน้าตาและการแสดงผล</h2>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-semibold">โหมดสีหน้าจอ</div>
            <p className="text-xs text-slate-500">สลับระหว่างโหมดสว่างและโหมดมืดถนอมสายตา</p>
          </div>
          <button
            type="button"
            onClick={() => onChangeSettings({ darkMode: !settings.darkMode })}
            className="min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold shrink-0"
          >
            {settings.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            <span>{settings.darkMode ? 'โหมดมืด' : 'โหมดสว่าง'}</span>
          </button>
        </div>

        <div className="space-y-2 pt-3 border-t border-black/[0.06] dark:border-white/[0.07]">
          <span className="block text-sm font-semibold">สีธีมหลัก</span>
          <div className="grid grid-cols-5 gap-2">
            {(Object.keys(ACCENT_THEMES) as AccentThemeKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => onChangeSettings({ accent: key })}
                className={`min-h-[54px] rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 ${
                  settings.accent === key
                    ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15'
                    : 'border-black/[0.08] dark:border-white/[0.08]'
                }`}
              >
                <span className={`w-4 h-4 rounded-full ${ACCENT_THEMES[key].swatch}`} />
                <span>{ACCENT_THEMES[key].name}</span>
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between pt-3 border-t border-black/[0.06] dark:border-white/[0.07] min-h-[44px] cursor-pointer">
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

        {settings.twoColumns && (
          <div className="space-y-2 pt-2">
            <div>
              <div className="text-xs font-semibold">ลำดับการเรียงข้อเมื่อแสดง 2 คอลัมน์</div>
              <p className="text-[11px] text-slate-500">
                (เมื่อเปิดโหมด Split ดูโจทย์ ระบบจะปรับเป็น 1 คอลัมน์อัตโนมัติ)
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
              {(
                [
                  ['col_ltr', 'ซ้าย 1→N • ขวาต่อ'],
                  ['col_rtl', 'ขวา 1→N • ซ้ายต่อ'],
                  ['row', 'แนวนอน 1 ซ้าย 2 ขวา'],
                ] as const
              ).map(([flow, label]) => {
                const active = (settings.columnFlow || 'col_ltr') === flow;
                return (
                  <button
                    key={flow}
                    type="button"
                    onClick={() => onChangeSettings({ columnFlow: flow })}
                    className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold border ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'border-black/[0.08] dark:border-white/[0.1]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Local Browser Cache Backup */}
      <section data-tour="set-backup" className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-3.5">
        <div>
          <h2 className="text-sm font-bold">ข้อมูลในแคชเบราว์เซอร์ & สำรองข้อมูล</h2>
          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
            เก็บในเครื่องนี้ {subjectCount} วิชา / หนังสือ • {chapterCount} ชุดข้อสอบ
            {lastBackupAt
              ? ` • สำรองล่าสุด ${new Date(lastBackupAt).toLocaleDateString('th-TH')}`
              : ''}
          </p>
        </div>

        {needsBackupReminder && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 flex items-start gap-2.5 text-xs text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              แนะนำให้กดส่งออกไฟล์สำรองข้อมูล (JSON) เก็บไว้เป็นระยะ เพื่อป้องกันข้อมูลสูญหายหากมีการล้างแคชเบราว์เซอร์
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onExportBackup}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold"
          >
            <Download className="w-4 h-4" />
            <span>ส่งออกไฟล์สำรองข้อมูล (JSON)</span>
          </button>
          <button
            type="button"
            onClick={onTriggerImport}
            className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 rounded-xl border border-black/[0.08] dark:border-white/[0.1] hover:bg-slate-100 dark:hover:bg-[#1C202B] text-xs font-semibold"
          >
            <Upload className="w-4 h-4" />
            <span>นำเข้าไฟล์สำรองข้อมูล</span>
          </button>
        </div>
      </section>

      {/* Contact / Send Message to Admin */}
      <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>ติดต่อ / ส่งข้อความถึงแอดมิน</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            ขอเพิ่มหนังสือหรือข้อสอบทางการ แจ้งปัญหาการใช้งาน แจ้งเฉลยผิด หรือส่งข้อเสนอแนะถึงผู้ดูแลระบบโดยตรง
          </p>
        </div>

        <form onSubmit={handleSendAdminMessage} className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(
              [
                ['feedback', 'ข้อเสนอแนะ'],
                ['book_request', 'ขอเพิ่มข้อสอบ'],
                ['bug', 'แจ้งปัญหา'],
                ['key_errata', 'แจ้งเฉลยผิด'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMsgKind(k)}
                className={`min-h-[38px] px-2.5 rounded-xl text-xs font-semibold border transition-colors ${
                  msgKind === k
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-black/[0.08] dark:border-white/[0.1]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            required
            value={msgText}
            onChange={(e) => {
              setMsgText(e.target.value);
              setMsgStatus(null);
            }}
            placeholder="พิมพ์รายละเอียดข้อความถึงแอดมิน (เช่น อยากให้เพิ่มข้อสอบ A-Level ปี 68 หรือพบปัญหา...)"
            className="w-full p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-black/[0.08] dark:border-white/[0.1] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
          />

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={msgContact}
              onChange={(e) => setMsgContact(e.target.value)}
              placeholder="ช่องทางติดต่อกลับ LINE / อีเมล (ไม่บังคับ)"
              className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-black/[0.08] dark:border-white/[0.1] text-base sm:text-sm"
            />
            <button
              type="submit"
              disabled={msgSending}
              className="min-h-[42px] px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{msgSending ? 'กำลังส่ง...' : 'ส่งข้อความ'}</span>
            </button>
          </div>

          {msgStatus && (
            <div
              className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                msgStatus.ok
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/30'
                  : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-500/30'
              }`}
            >
              {msgStatus.ok && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              <span>{msgStatus.text}</span>
            </div>
          )}
        </form>
      </section>

      {/* Access Key & Account */}
      <section className="bg-white dark:bg-[#13161D] border border-black/[0.06] dark:border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-4">
        <h2 className="text-sm font-bold">สิทธิ์การเข้าใช้งาน</h2>

        {keyInfo && (
          <div className="p-3.5 rounded-xl bg-[#F5F5F3] dark:bg-[#0B0D11] border border-black/[0.06] dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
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

        <div className="flex flex-wrap items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onLogout}
            className="min-h-[42px] inline-flex items-center gap-2 px-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 text-xs font-semibold"
          >
            <LogOut className="w-4 h-4" />
            <span>ล็อกหน้าจอ</span>
          </button>
        </div>
      </section>
    </div>
  );
}
