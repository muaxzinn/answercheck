'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Ban,
  BookMarked,
  Camera,
  LayoutDashboard,
  Printer,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Flag,
  KeyRound,
  Lock,
  LogOut,
  MessageSquareWarning,
  Palette,
  Plus,
  RefreshCw,
  RotateCcw,
  Shield,
  Smartphone,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_SITE_SETTINGS,
  type AccessKeyExpiryMode,
  type AccessKeyMode,
  type AccessKeyRecord,
  type AccessKeyTier,
  type AccentThemeKey,
  type AuditLogRecord,
  type CatalogBook,
  type FeatureFlagKey,
  type FeatureFlags,
  type SiteSettings,
  type UserReportRecord,
} from '@/types/domain';
import { BrandLogo } from '@/components/brand/BrandLogo';
import type { UniversalOmrTemplate } from '@/lib/omr/universal-presets';
import { CatalogManagerTab } from './CatalogManagerTab';
import { ReportsTab } from './ReportsTab';
import { UniversalOmrTab } from './UniversalOmrTab';
import { AdminOverviewTab } from './AdminOverviewTab';
import { OmrPrintModal } from '@/components/omr/OmrPrintModal';
import { OmrScannerModal } from '@/components/omr/OmrScannerModal';
import { StudyHelpersDrawer } from '@/components/helpers/StudyHelpersDrawer';

interface FlagDetail {
  key: FeatureFlagKey;
  value: boolean;
  source: 'admin_override' | 'cloudflare_flagship' | 'default';
}

const FLAG_LABELS: Record<FeatureFlagKey, { title: string; desc: string }> = {
  book_catalog_enabled: {
    title: 'คลังหนังสือกลาง (Central Book Catalog)',
    desc: 'ให้นักเรียนค้นหา เพิ่ม และอัปเดตหนังสือมาตรฐานจากคลังกลาง',
  },
  omr_scanner_enabled: {
    title: 'สแกนกระดาษคำตอบ OMR',
    desc: 'เปิดใช้งานการสแกนด้วยกล้องและอัปโหลดรูปภาพ',
  },
  omr_print_enabled: {
    title: 'ปริ้นกระดาษคำตอบ A4',
    desc: 'เปิดใช้งานการสร้างและปริ้นกระดาษฝน A4',
  },
  study_helpers_enabled: {
    title: 'แถบตัวช่วยทำโจทย์',
    desc: 'สวิตช์หลักสำหรับตัวช่วยทำโจทย์ทั้งหมด',
  },
  study_calculator_enabled: {
    title: 'เครื่องคิดเลขวิทยาศาสตร์ & แปลงหน่วย',
    desc: 'ตัวช่วยคำนวณข้างกระดาษคำตอบ',
  },
  study_scratchpad_enabled: {
    title: 'กระดาษทด',
    desc: 'โน้ตทดสูตรและวิธีคิดประจำบทเรียน',
  },
  study_timer_enabled: {
    title: 'จับเวลาสอบ',
    desc: 'จับเวลาเดินหน้าและนับถอยหลัง',
  },
  answer_key_auto_grade: {
    title: 'ตั้งเฉลยตรวจอัตโนมัติ',
    desc: 'บันทึกเฉลยประจำบทเพื่อใช้ตรวจซ้ำอัตโนมัติ',
  },
  pdf_export_enabled: {
    title: 'ส่งออกและปริ้น PDF',
    desc: 'เปิดใช้งานการสั่งปริ้นเอกสาร PDF',
  },
  maintenance_mode: {
    title: 'โหมดปิดปรับปรุงระบบ',
    desc: 'ล็อกหน้าเว็บฝั่งผู้ใช้ชั่วคราวทันที',
  },
};

type AdminTab = 'overview' | 'catalog' | 'omr' | 'reports' | 'keys' | 'flags' | 'settings' | 'security';

export function AdminConsole() {
  const [authState, setAuthState] = useState<'loading' | 'unauth' | 'auth'>('loading');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [printStudioOpen, setPrintStudioOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [helpersOpen, setHelpersOpen] = useState(false);
  const [adminScratchpad, setAdminScratchpad] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Catalog, Universal OMR & Reports state
  const [catalogBooks, setCatalogBooks] = useState<CatalogBook[]>([]);
  const [omrTemplates, setOmrTemplates] = useState<UniversalOmrTemplate[]>([]);
  const [reports, setReports] = useState<UserReportRecord[]>([]);

  // Keys state
  const [keys, setKeys] = useState<AccessKeyRecord[]>([]);
  const [keySearch, setKeySearch] = useState('');
  const [prefix, setPrefix] = useState('AC');
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState<AccessKeyMode>('single');
  const [maxDevices, setMaxDevices] = useState(2);
  const [tier, setTier] = useState<AccessKeyTier>('standard');
  const [expiryMode, setExpiryMode] = useState<AccessKeyExpiryMode>('from_activation');
  const [durationDays, setDurationDays] = useState(30);
  const [fixedDate, setFixedDate] = useState('');
  const [batchCount, setBatchCount] = useState(1);
  const [newlyCreated, setNewlyCreated] = useState<
    Array<{ plainCode: string; record: AccessKeyRecord }>
  >([]);

  // Flags state
  const [flags, setFlags] = useState<FeatureFlags>(DEFAULT_FEATURE_FLAGS);
  const [flagDetails, setFlagDetails] = useState<FlagDetail[]>([]);
  const [flagshipConnected, setFlagshipConnected] = useState(false);

  // Site settings state
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);

  // Audit & Password state
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? null : c)), 2600);
  }, []);

  const loadAllAdminData = useCallback(async () => {
    const sessRes = await fetch('/api/admin/session', { cache: 'no-store' });
    if (!sessRes.ok) {
      setAuthState('unauth');
      return;
    }
    const sessData = await sessRes.json();
    if (!sessData.authenticated) {
      setAuthState('unauth');
      return;
    }

    const [catalogRes, omrRes, reportsRes, keysRes, flagsRes, settingsRes, auditRes] = await Promise.all([
      fetch('/api/admin/catalog', { cache: 'no-store' }),
      fetch('/api/admin/omr-templates', { cache: 'no-store' }),
      fetch('/api/admin/reports', { cache: 'no-store' }),
      fetch('/api/admin/keys', { cache: 'no-store' }),
      fetch('/api/admin/flags', { cache: 'no-store' }),
      fetch('/api/admin/settings', { cache: 'no-store' }),
      fetch('/api/admin/audit', { cache: 'no-store' }),
    ]);

    if (keysRes.status === 401) {
      setAuthState('unauth');
      return;
    }

    const [catalogData, omrData, reportsData, keysData, flagsData, settingsData, auditData] = await Promise.all([
      catalogRes.json(),
      omrRes.json(),
      reportsRes.json(),
      keysRes.json(),
      flagsRes.json(),
      settingsRes.json(),
      auditRes.json(),
    ]);

    setCatalogBooks(catalogData.books || []);
    setOmrTemplates(omrData.templates || []);
    setReports(reportsData.reports || []);
    setKeys(keysData.keys || []);
    setFlags({ ...DEFAULT_FEATURE_FLAGS, ...(flagsData.flags || {}) });
    setFlagDetails(flagsData.details || []);
    setFlagshipConnected(Boolean(flagsData.flagshipConnected));
    setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...(settingsData.settings || {}) });
    setLogs(auditData.logs || []);
    setAuthState('auth');
  }, []);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setLoginError(data.error || 'รหัสผ่านไม่ถูกต้อง');
        return;
      }
      setPasswordInput('');
      await loadAllAdminData();
    } catch {
      setLoginError('ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' });
    setAuthState('unauth');
  };

  const handleCreateKeys = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prefix,
        label,
        mode,
        maxDevices: mode === 'multi' ? maxDevices : mode === 'single' ? 1 : undefined,
        tier,
        expiryMode,
        durationDays: expiryMode === 'from_activation' ? durationDays : null,
        expiresAt: expiryMode === 'fixed_date' && fixedDate ? fixedDate : null,
        count: batchCount,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      showToast(data.error || 'สร้างรหัสไม่สำเร็จ');
      return;
    }
    setNewlyCreated(data.created || []);
    setLabel('');
    await loadAllAdminData();
    showToast(`สร้างรหัสสำเร็จ ${(data.created || []).length} รหัส`);
  };

  const handleExportCsv = () => {
    if (!newlyCreated.length) return;
    const rows = [
      'Code,Label,Mode,MaxDevices,Tier,ExpiryMode,DurationDays,ExpiresAt',
      ...newlyCreated.map(({ plainCode, record }) =>
        [
          plainCode,
          `"${(record.label || '').replace(/"/g, '""')}"`,
          record.mode,
          record.max_devices,
          record.tier,
          record.expiry_mode,
          record.duration_days ?? '',
          record.expires_at ?? '',
        ].join(',')
      ),
    ];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AnswerCheck-Keys-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleToggleFlag = async (key: FeatureFlagKey, nextVal: boolean) => {
    const nextOverrides: Record<string, boolean> = { ...flags, [key]: nextVal };
    setFlags((prev) => ({ ...prev, [key]: nextVal }));
    const res = await fetch('/api/admin/flags', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ overrides: nextOverrides }),
    });
    if (res.ok) {
      const data = await res.json();
      setFlags({ ...DEFAULT_FEATURE_FLAGS, ...data.flags });
      setFlagDetails(data.details || []);
      showToast(`อัปเดต ${key} แล้ว`);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(siteSettings),
    });
    if (res.ok) {
      showToast('บันทึกการตั้งค่าแล้ว');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    const res = await fetch('/api/admin/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword: currentPw, newPassword: newPw }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setPwMsg(data.error || 'เปลี่ยนรหัสผ่านไม่สำเร็จ');
      return;
    }
    setCurrentPw('');
    setNewPw('');
    setPwMsg('เปลี่ยนรหัสผ่านเรียบร้อย');
  };

  if (authState === 'loading') {
    return (
      <div className="min-h-dvh flex items-center justify-center text-sm text-slate-500">
        กำลังโหลด...
      </div>
    );
  }

  if (authState === 'unauth') {
    return (
      <div className="min-h-dvh flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <h1 className="text-lg font-bold">AnswerCheck Admin</h1>
            </div>
            <p className="text-xs text-slate-500">
              กรอกรหัสผ่านผู้ดูแลระบบเพื่อจัดการคลังหนังสือกลาง รหัสเข้าใช้งาน และ Feature Flags
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <input
              type="password"
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="รหัสผ่านแอดมิน"
              required
              className="w-full min-h-[48px] px-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm focus:outline-none focus:border-indigo-500"
            />
            {loginError && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full min-h-[48px] rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm"
            >
              {loggingIn ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-[#E5E5E0] dark:border-[#262B36]">
            <Link href="/" className="text-xs font-medium text-slate-500 hover:text-indigo-600">
              กลับหน้าหลัก AnswerCheck
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const filteredKeys = keys.filter((k) => {
    if (!keySearch.trim()) return true;
    const q = keySearch.toLowerCase();
    return (
      k.code_preview.toLowerCase().includes(q) ||
      k.label.toLowerCase().includes(q) ||
      k.mode.includes(q) ||
      k.tier.includes(q)
    );
  });

  const handleResetDevices = async (id: string) => {
    await fetch(`/api/admin/keys/${id}/reset-devices`, { method: 'POST' });
    await loadAllAdminData();
    showToast('รีเซ็ตเครื่องที่ผูกไว้แล้ว');
  };

  const handleToggleKeyStatus = async (k: AccessKeyRecord) => {
    const nextStatus = k.status === 'active' ? 'revoked' : 'active';
    await fetch(`/api/admin/keys/${k.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadAllAdminData();
    showToast(nextStatus === 'revoked' ? 'ระงับคีย์แล้ว' : 'เปิดใช้คีย์แล้ว');
  };

  const handleDeleteKey = async (id: string) => {
    if (!confirm('ลบ Access Key นี้ถาวร?')) return;
    await fetch(`/api/admin/keys/${id}`, { method: 'DELETE' });
    await loadAllAdminData();
    showToast('ลบคีย์แล้ว');
  };

  const openReportCount = reports.filter((r) => r.status === 'open').length;
  const navItems: Array<{ id: AdminTab; label: string; shortLabel: string; icon: typeof Shield; badge?: number }> = [
    { id: 'overview', label: 'หน้าแรก', shortLabel: 'หน้าแรก', icon: LayoutDashboard },
    { id: 'catalog', label: 'คลังหนังสือกลาง', shortLabel: 'หนังสือ', icon: BookMarked },
    { id: 'omr', label: 'กระดาษส่วนกลาง', shortLabel: 'กระดาษ', icon: FileText },
    { id: 'reports', label: 'รายงาน & ข้อความ', shortLabel: 'รายงาน', icon: MessageSquareWarning, badge: openReportCount },
    { id: 'keys', label: 'Access Keys', shortLabel: 'คีย์', icon: KeyRound },
    { id: 'flags', label: 'Feature Flags', shortLabel: 'Flags', icon: Flag },
    { id: 'settings', label: 'ตั้งค่าเว็บไซต์', shortLabel: 'ตั้งค่า', icon: Palette },
    { id: 'security', label: 'ความปลอดภัย & Log', shortLabel: 'Log', icon: Lock },
  ];

  const currentTabTitle = navItems.find((n) => n.id === tab)?.label || 'Admin';

  return (
    <div className="min-h-dvh flex flex-col md:flex-row">
      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] text-xs font-semibold"
        >
          {toast}
        </div>
      )}

      {/* Tablet / Desktop Fixed Left Sidebar (matches Student AppShell!) */}
      <aside className="hidden md:flex md:flex-col md:w-[76px] lg:w-60 shrink-0 sticky top-0 h-dvh bg-white dark:bg-[#161920] border-r border-[#E5E5E0] dark:border-[#262B36]">
        <div className="pt-safe pb-2.5 min-h-[60px] px-3 lg:px-4 flex items-center justify-center lg:justify-start gap-2.5 border-b border-[#E5E5E0] dark:border-[#262B36]">
          <BrandLogo size={34} />
          <span className="hidden lg:inline font-bold text-sm truncate">AnswerCheck Admin</span>
        </div>

        <nav className="flex-1 p-2.5 lg:p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                title={item.label}
                aria-label={item.label}
                className={`w-full min-h-[44px] px-2.5 lg:px-3 rounded-lg flex items-center justify-center lg:justify-start gap-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#F3F3F0] dark:bg-[#1D212B] text-[#18181B] dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-[#F8F8F7] dark:hover:bg-[#1D212B]/60'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="hidden lg:inline truncate flex-1 text-left">{item.label}</span>
                {item.badge && item.badge > 0 ? (
                  <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold tabular-nums shrink-0">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-2.5 lg:p-3 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-1">
          <Link
            href="/"
            className="w-full min-h-[40px] px-2.5 lg:px-3 rounded-lg flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-[#F8F8F7] dark:hover:bg-[#1D212B]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">กลับหน้าผู้ใช้งาน</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full min-h-[40px] px-2.5 lg:px-3 rounded-lg flex items-center justify-center lg:justify-start gap-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden lg:inline">ออกจากระบบ</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col pb-24 md:pb-12">
        <header className="sticky top-0 z-20 pt-safe bg-white dark:bg-[#161920] border-b border-[#E5E5E0] dark:border-[#262B36]">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Link
                href="/"
                aria-label="กลับหน้าผู้ใช้งาน"
                className="md:hidden w-9 h-9 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-center shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <h1 className="text-base sm:text-lg font-bold truncate">{currentTabTitle}</h1>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setPrintStudioOpen(true)}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-lg bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold"
              >
                <Printer className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">สตูดิโอ PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setScannerOpen(true)}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 sm:px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
              >
                <Camera className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden sm:inline">สแกน OMR</span>
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="md:hidden min-h-[36px] inline-flex items-center gap-1 px-2.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>ออก</span>
              </button>
            </div>
          </div>
        </header>

        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 pt-5 space-y-5">
          {tab === 'overview' && (
            <AdminOverviewTab
              books={catalogBooks}
              omrTemplates={omrTemplates}
              reports={reports}
              keys={keys}
              flags={flags}
              flagshipConnected={flagshipConnected}
              siteSettings={siteSettings}
              logs={logs}
              onNavigate={setTab}
              onToggleFlag={handleToggleFlag}
              onOpenPrintStudio={() => setPrintStudioOpen(true)}
              onOpenScanner={() => setScannerOpen(true)}
              onOpenHelpers={() => setHelpersOpen(true)}
              onRefresh={loadAllAdminData}
            />
          )}

          {tab === 'omr' && (
            <UniversalOmrTab
              templates={omrTemplates}
              onRefresh={loadAllAdminData}
              showToast={showToast}
            />
          )}

          {tab === 'reports' && (
            <ReportsTab
              reports={reports}
              onRefresh={loadAllAdminData}
              showToast={showToast}
            />
          )}

          {tab === 'catalog' && (
            <CatalogManagerTab
              books={catalogBooks}
              onRefresh={loadAllAdminData}
              showToast={showToast}
            />
          )}

          {tab === 'keys' && (
            <div className="space-y-5">
              <form
                onSubmit={handleCreateKeys}
                className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold flex items-center gap-2">
                    <Plus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    <span>สร้าง Access Key ใหม่</span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { t: 'standard' as const, p: 'STD', lbl: 'คีย์ทั่วไป', cls: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30' },
                        { t: 'pro' as const, p: 'PRO', lbl: 'คีย์ Pro', cls: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30' },
                        { t: 'beta' as const, p: 'BETA', lbl: 'คีย์ Beta', cls: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30' },
                        { t: 'admin' as const, p: 'ADM', lbl: 'คีย์ Admin', cls: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30' },
                      ]
                    ).map((q) => (
                      <button
                        key={q.t}
                        type="button"
                        onClick={() => {
                          setTier(q.t);
                          setPrefix(q.p);
                          setLabel(q.lbl);
                        }}
                        className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-semibold ${q.cls}`}
                      >
                        {q.lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      รูปแบบอุปกรณ์
                    </label>
                    <select
                      value={mode}
                      onChange={(e) => setMode(e.target.value as AccessKeyMode)}
                      className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-medium"
                    >
                      <option value="single">เครื่องต่อเครื่อง (1 เครื่อง)</option>
                      <option value="multi">หลายเครื่อง (กำหนดจำนวน)</option>
                      <option value="unlimited">ไม่จำกัดเครื่อง</option>
                    </select>
                  </div>

                  {mode === 'multi' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        จำนวนเครื่องสูงสุด
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={2}
                        max={100}
                        value={maxDevices}
                        onChange={(e) => setMaxDevices(Number(e.target.value))}
                        className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-bold tabular-nums"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      วันหมดอายุ
                    </label>
                    <select
                      value={expiryMode}
                      onChange={(e) => setExpiryMode(e.target.value as AccessKeyExpiryMode)}
                      className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-medium"
                    >
                      <option value="from_activation">นับจากวันเปิดใช้ครั้งแรก</option>
                      <option value="fixed_date">กำหนดวันหมดอายุตายตัว</option>
                      <option value="lifetime">ถาวร</option>
                    </select>
                  </div>

                  {expiryMode === 'from_activation' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        ระยะเวลา (วัน)
                      </label>
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          inputMode="numeric"
                          min={1}
                          max={3650}
                          value={durationDays}
                          onChange={(e) => setDurationDays(Number(e.target.value))}
                          className="w-20 min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-bold tabular-nums"
                        />
                        {[
                          [7, '7 วัน'],
                          [30, '30 วัน'],
                          [365, '1 ปี'],
                        ].map(([d, lbl]) => (
                          <button
                            key={String(d)}
                            type="button"
                            onClick={() => setDurationDays(Number(d))}
                            className="min-h-[44px] px-2.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115] text-xs font-semibold"
                          >
                            {lbl}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {expiryMode === 'fixed_date' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        วันที่หมดอายุ
                      </label>
                      <input
                        type="date"
                        value={fixedDate}
                        onChange={(e) => setFixedDate(e.target.value)}
                        required
                        className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      ระดับสิทธิ์
                    </label>
                    <select
                      value={tier}
                      onChange={(e) => setTier(e.target.value as AccessKeyTier)}
                      className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-medium"
                    >
                      <option value="standard">ทั่วไป (Standard)</option>
                      <option value="pro">โปร (Pro — คลังพิเศษ + ฟีเจอร์ครบ)</option>
                      <option value="beta">เบต้า (Beta — ทดลองฟีเจอร์ใหม่)</option>
                      <option value="admin">แอดมิน (Admin — สิทธิ์สูงสุดทุกคลัง)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      ป้ายกำกับ / ชื่อผู้รับ
                    </label>
                    <input
                      type="text"
                      value={label}
                      onChange={(e) => setLabel(e.target.value)}
                      placeholder="เช่น รุ่น 1, น้องเอ"
                      className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        Prefix
                      </label>
                      <input
                        type="text"
                        value={prefix}
                        onChange={(e) => setPrefix(e.target.value.toUpperCase())}
                        maxLength={6}
                        className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                        จำนวน
                      </label>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={50}
                        value={batchCount}
                        onChange={(e) => setBatchCount(Number(e.target.value))}
                        className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-bold tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>สร้างรหัส</span>
                </button>
              </form>

              {newlyCreated.length > 0 && (
                <div className="bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
                      รหัสที่สร้างใหม่ ({newlyCreated.length} รหัส) — คัดลอกเก็บไว้ตอนนี้
                    </h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(
                            newlyCreated.map((c) => c.plainCode).join('\n')
                          );
                          showToast('คัดลอกทั้งหมดแล้ว');
                        }}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        <span>คัดลอกทั้งหมด</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleExportCsv}
                        className="min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 text-xs font-semibold"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>CSV</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {newlyCreated.map(({ plainCode, record }) => (
                      <div
                        key={record.id}
                        className="flex items-center justify-between px-3 py-2.5 rounded-lg bg-white dark:bg-[#0F1115] border border-emerald-200 dark:border-emerald-500/25 font-mono text-xs font-bold"
                      >
                        <span>{plainCode}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(plainCode);
                            showToast(`คัดลอก ${plainCode}`);
                          }}
                          className="text-emerald-600 dark:text-emerald-400 font-sans font-semibold"
                        >
                          คัดลอก
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                  <h2 className="text-sm font-bold tabular-nums">รายการคีย์ทั้งหมด ({keys.length})</h2>
                  <input
                    type="text"
                    value={keySearch}
                    onChange={(e) => setKeySearch(e.target.value)}
                    placeholder="ค้นหาคีย์ / ชื่อ / โหมด..."
                    className="min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs w-full sm:w-64"
                  />
                </div>

                {/* Mobile Card List */}
                <div className="md:hidden space-y-2.5">
                  {filteredKeys.map((k) => (
                    <div
                      key={k.id}
                      className="p-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-mono text-sm font-bold">{k.code_preview}</div>
                          <div className="text-xs text-slate-500">
                            {k.label || '—'} • <span className="uppercase">{k.tier}</span>
                          </div>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            k.status === 'active'
                              ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                          }`}
                        >
                          {k.status === 'active' ? 'ใช้งานได้' : 'ถูกระงับ'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Smartphone className="w-3.5 h-3.5" />
                          {k.active_devices ?? 0}/{k.mode === 'unlimited' ? '∞' : k.max_devices} ({k.mode})
                        </span>
                        <span>
                          {k.expiry_mode === 'lifetime'
                            ? 'ถาวร'
                            : k.expires_at
                              ? new Date(k.expires_at).toLocaleDateString('th-TH')
                              : `${k.duration_days} วัน`}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => handleResetDevices(k.id)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>รีเซ็ต</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleKeyStatus(k)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                        >
                          {k.status === 'active' ? (
                            <Ban className="w-3.5 h-3.5 text-amber-600" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          )}
                          <span>{k.status === 'active' ? 'ระงับ' : 'เปิดใช้'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteKey(k.id)}
                          className="min-h-[38px] inline-flex items-center justify-center gap-1 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-rose-600 text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>ลบ</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tablet / Desktop Table */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#E5E5E0] dark:border-[#262B36] text-slate-500">
                        <th className="py-2.5 pr-3">คีย์ / ป้ายกำกับ</th>
                        <th className="py-2.5 px-3">เครื่อง</th>
                        <th className="py-2.5 px-3">อายุการใช้งาน</th>
                        <th className="py-2.5 px-3">สถานะ</th>
                        <th className="py-2.5 pl-3 text-right">จัดการ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E5E5E0] dark:divide-[#262B36]">
                      {filteredKeys.map((k) => (
                        <tr key={k.id}>
                          <td className="py-3 pr-3">
                            <div className="font-mono font-bold">{k.code_preview}</div>
                            <div className="text-[11px] text-slate-500">
                              {k.label || '—'} • <span className="uppercase">{k.tier}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3 tabular-nums">
                            <div className="inline-flex items-center gap-1 font-semibold">
                              <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                              <span>
                                {k.active_devices ?? 0} /{' '}
                                {k.mode === 'unlimited' ? '∞' : k.max_devices}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500">{k.mode}</div>
                          </td>
                          <td className="py-3 px-3 tabular-nums">
                            {k.expiry_mode === 'lifetime'
                              ? 'ถาวร'
                              : k.expires_at
                                ? new Date(k.expires_at).toLocaleDateString('th-TH')
                                : `${k.duration_days} วัน (รอเปิดใช้)`}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded font-semibold text-[11px] ${
                                k.status === 'active'
                                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {k.status === 'active' ? 'ใช้งานได้' : 'ถูกระงับ'}
                            </span>
                          </td>
                          <td className="py-3 pl-3 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              title="รีเซ็ตเครื่อง"
                              onClick={() => handleResetDevices(k.id)}
                              className="p-2 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B]"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              title={k.status === 'active' ? 'ระงับคีย์' : 'เปิดใช้คีย์'}
                              onClick={() => handleToggleKeyStatus(k)}
                              className="p-2 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B]"
                            >
                              {k.status === 'active' ? (
                                <Ban className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              )}
                            </button>
                            <button
                              type="button"
                              title="ลบคีย์"
                              onClick={() => handleDeleteKey(k.id)}
                              className="p-2 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-rose-50 dark:hover:bg-rose-500/10 text-rose-600"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === 'flags' && (
            <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-sm font-bold">Feature Flags (Cloudflare Flagship)</h2>
                <span
                  className={`px-2.5 py-1 rounded text-xs font-semibold ${
                    flagshipConnected
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300'
                  }`}
                >
                  {flagshipConnected ? 'Flagship Connected' : 'Local / D1 Override'}
                </span>
              </div>

              <div className="divide-y divide-[#E5E5E0] dark:divide-[#262B36]">
                {(Object.keys(FLAG_LABELS) as FeatureFlagKey[]).map((key) => {
                  const detail = flagDetails.find((d) => d.key === key);
                  const enabled = flags[key];
                  return (
                    <div key={key} className="py-3.5 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold">{FLAG_LABELS[key].title}</span>
                          {detail && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-slate-500">
                              {detail.source}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{FLAG_LABELS[key].desc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={enabled}
                        onClick={() => handleToggleFlag(key, !enabled)}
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
            </div>
          )}

          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">ชื่อแอป</label>
                  <input
                    type="text"
                    value={siteSettings.appName}
                    onChange={(e) => setSiteSettings({ ...siteSettings, appName: e.target.value })}
                    className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">คำอธิบายสั้น</label>
                  <input
                    type="text"
                    value={siteSettings.appTagline}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, appTagline: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">หัวข้อหน้ากรอกรหัส</label>
                  <input
                    type="text"
                    value={siteSettings.lockScreenTitle}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, lockScreenTitle: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">คำอธิบายหน้ากรอกรหัส</label>
                  <input
                    type="text"
                    value={siteSettings.lockScreenSubtitle}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, lockScreenSubtitle: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ข้อความติดต่อขอรหัส</label>
                  <input
                    type="text"
                    value={siteSettings.contactLabel}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, contactLabel: e.target.value })
                    }
                    className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">ลิงก์ติดต่อ</label>
                  <input
                    type="url"
                    value={siteSettings.contactUrl}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, contactUrl: e.target.value })
                    }
                    placeholder="https://line.me/..."
                    className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-3">
                <label className="flex items-center gap-2 text-sm font-semibold min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={siteSettings.announcementEnabled}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, announcementEnabled: e.target.checked })
                    }
                    className="w-4 h-4 accent-indigo-600"
                  />
                  <span>แสดงแถบประกาศด้านบน</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={siteSettings.announcementText}
                    onChange={(e) =>
                      setSiteSettings({ ...siteSettings, announcementText: e.target.value })
                    }
                    placeholder="ข้อความประกาศ..."
                    className="sm:col-span-2 min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  />
                  <select
                    value={siteSettings.announcementTone}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        announcementTone: e.target.value as 'info' | 'success' | 'warning',
                      })
                    }
                    className="min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                  >
                    <option value="info">ข้อมูล</option>
                    <option value="success">ข่าวดี</option>
                    <option value="warning">แจ้งเตือน</option>
                  </select>
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <label className="text-xs font-semibold">ธีมสีเริ่มต้น</label>
                  <select
                    value={siteSettings.defaultAccent}
                    onChange={(e) =>
                      setSiteSettings({
                        ...siteSettings,
                        defaultAccent: e.target.value as AccentThemeKey,
                      })
                    }
                    className="min-h-[40px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                  >
                    <option value="indigo">คราม</option>
                    <option value="emerald">มรกต</option>
                    <option value="sky">ฟ้า</option>
                    <option value="rose">กุหลาบ</option>
                    <option value="amber">อำพัน</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  บันทึกการตั้งค่า
                </button>
              </div>
            </form>
          )}

          {tab === 'security' && (
            <div className="space-y-5">
              <form
                onSubmit={handleChangePassword}
                className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-3.5 max-w-lg"
              >
                <h2 className="text-sm font-bold">เปลี่ยนรหัสผ่านแอดมิน</h2>
                <input
                  type="password"
                  required
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="รหัสผ่านปัจจุบัน"
                  className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="รหัสผ่านใหม่ (อย่างน้อย 6 ตัวอักษร)"
                  className="w-full min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm"
                />
                {pwMsg && (
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">{pwMsg}</p>
                )}
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  บันทึกรหัสผ่านใหม่
                </button>
              </form>

              <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold">ประวัติความปลอดภัย</h2>
                  <button
                    type="button"
                    onClick={loadAllAdminData}
                    className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>รีเฟรช</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {logs.map((l) => (
                    <div
                      key={l.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 px-3 py-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-semibold">{l.event_type}</span>
                        <span className="text-slate-500">• {l.actor}</span>
                      </div>
                      <span className="text-[11px] text-slate-500 tabular-nums">
                        {new Date(l.created_at).toLocaleString('th-TH')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar for Admin (single-row horizontal scroll) */}
      <nav
        aria-label="แถบนำทางผู้ดูแลระบบ"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#161920] border-t border-[#E5E5E0] dark:border-[#262B36] px-2 pt-1.5 pb-safe"
      >
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-w-[60px] flex-1 min-h-[48px] px-1.5 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold shrink-0 ${
                  active
                    ? 'text-[#2563EB] dark:text-blue-400 bg-blue-50/80 dark:bg-blue-500/15'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Embedded Full-Power User Tools inside Admin */}
      <OmrPrintModal
        open={printStudioOpen}
        customizable
        onClose={() => setPrintStudioOpen(false)}
        config={{
          subjectName: 'กระดาษคำตอบ 50 ข้อ',
          chapterName: 'แบบปรนัยมาตรฐาน',
          numQuestions: 50,
          choices: ['1', '2', '3', '4', '5'],
        }}
      />

      <OmrScannerModal
        open={scannerOpen}
        onClose={() => setScannerOpen(false)}
        config={{
          subjectName: 'ทดสอบสแกน OMR (แอดมิน)',
          chapterName: 'แบบปรนัยมาตรฐาน',
          numQuestions: 30,
          choices: ['1', '2', '3', '4', '5'],
        }}
        onApplyAnswers={(answers) => {
          const filled = Object.values(answers).filter(Boolean).length;
          showToast(`สแกน OMR สำเร็จ ตรวจพบคำตอบ ${filled} ข้อ`);
        }}
      />

      <StudyHelpersDrawer
        open={helpersOpen}
        fullScreen
        onClose={() => setHelpersOpen(false)}
        flags={flags}
        totalQuestions={50}
        scratchpad={adminScratchpad}
        onScratchpadChange={setAdminScratchpad}
        elapsedSec={0}
        timerRunning={false}
        onToggleTimer={() => {}}
        onResetTimer={() => {}}
      />
    </div>
  );
}
