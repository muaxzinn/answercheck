'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  Download,
  Flag,
  History,
  KeyRound,
  ListChecks,
  Lock,
  LogOut,
  Moon,
  Plus,
  Printer,
  RefreshCw,
  Scissors,
  Settings,
  Shield,
  SlidersHorizontal,
  Sun,
  Trash2,
  Upload,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { StudyHelpersDrawer } from '@/components/helpers/StudyHelpersDrawer';
import { OmrPrintModal } from '@/components/omr/OmrPrintModal';
import { OmrScannerModal } from '@/components/omr/OmrScannerModal';
import { ACCENT_THEMES } from '@/components/theme';
import {
  applyAnswerKeyGrading,
  CHOICE_PRESETS,
  createEmptyDB,
  createQuestions,
  exportDBToJson,
  getChapterStats,
  getOrCreateDeviceId,
  getSubjectStats,
  importDBFromJson,
  loadLocalDB,
  prepareChapterReset,
  recordChapterAttempt,
  saveLocalDB,
  uid,
} from '@/lib/storage/db';
import {
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_SITE_SETTINGS,
  type AccentThemeKey,
  type Chapter,
  type ChoicePresetKey,
  type FeatureFlags,
  type GradeMark,
  type SiteSettings,
  type StudentLocalDB,
  type Subject,
} from '@/types/domain';

interface SessionInfo {
  authenticated: boolean;
  key?: {
    id: string;
    codePreview: string;
    label: string;
    mode: string;
    tier: string;
    expiresAt: string | null;
  };
  flags: FeatureFlags;
  siteSettings: SiteSettings;
}

type ViewState =
  | { name: 'home' }
  | { name: 'subject'; subjectId: string }
  | {
      name: 'workspace';
      subjectId: string;
      chapterId: string;
      retakeOnlyWrong: boolean;
    };

export function AnswerCheckApp() {
  const [loadingSession, setLoadingSession] = useState(true);
  const [session, setSession] = useState<SessionInfo>({
    authenticated: false,
    flags: DEFAULT_FEATURE_FLAGS,
    siteSettings: DEFAULT_SITE_SETTINGS,
  });

  // Unlock form state
  const [keyInput, setKeyInput] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);

  // Local-first student cache DB
  const [db, setDb] = useState<StudentLocalDB>(createEmptyDB());
  const [dbLoaded, setDbLoaded] = useState(false);

  // Navigation
  const [view, setView] = useState<ViewState>({ name: 'home' });

  // Create Chapter Form
  const [subjectInput, setSubjectInput] = useState('');
  const [chapterInput, setChapterInput] = useState('');
  const [questionCountInput, setQuestionCountInput] = useState(30);
  const [choicePreset, setChoicePreset] = useState<ChoicePresetKey>('th4');
  const [customChoicesText, setCustomChoicesText] = useState('ถูก, ผิด');

  // Workspace controls
  const [wsTab, setWsTab] = useState<'answer' | 'grade' | 'history'>('answer');
  const [gradeSubMode, setGradeSubMode] = useState<'key' | 'manual'>('key');
  const [eliminateMode, setEliminateMode] = useState(false);
  const [answerFilter, setAnswerFilter] = useState<'all' | 'unanswered' | 'flagged'>('all');
  const [gradeFilter, setGradeFilter] = useState<'all' | 'correct' | 'wrong'>('all');

  // Modals & Drawers
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [helpersOpen, setHelpersOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);

  // Exam timer state
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2600);
  }, []);

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch('/api/access/session', { cache: 'no-store' });
      const data = await res.json();
      setSession({
        authenticated: Boolean(data.authenticated),
        key: data.key,
        flags: { ...DEFAULT_FEATURE_FLAGS, ...(data.flags || {}) },
        siteSettings: { ...DEFAULT_SITE_SETTINGS, ...(data.siteSettings || {}) },
      });
    } catch {
      // Keep defaults on transient network error
    } finally {
      setLoadingSession(false);
    }
  }, []);

  useEffect(() => {
    fetchSession();
    loadLocalDB().then((loaded) => {
      setDb(loaded);
      setDbLoaded(true);
    });
  }, [fetchSession]);

  useEffect(() => {
    if (!dbLoaded) return;
    document.documentElement.classList.toggle('dark', db.settings.darkMode);
    saveLocalDB(db);
  }, [db, dbLoaded]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const theme = ACCENT_THEMES[db.settings.accent] || ACCENT_THEMES.indigo;

  const updateChapter = useCallback(
    (subjectId: string, chapterId: string, updater: (ch: Chapter) => Chapter) => {
      setDb((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) => {
          if (s.id !== subjectId) return s;
          return {
            ...s,
            updatedAt: Date.now(),
            chapters: s.chapters.map((ch) => (ch.id === chapterId ? updater(ch) : ch)),
          };
        }),
      }));
    },
    []
  );

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyInput.trim()) return;
    setUnlocking(true);
    setUnlockError(null);
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch('/api/access/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: keyInput.trim(),
          deviceId,
          deviceLabel: navigator.userAgent.slice(0, 80),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setUnlockError(data.error || 'ไม่สามารถปลดล็อกรหัสนี้ได้');
        return;
      }
      setSession({
        authenticated: true,
        key: data.key,
        flags: { ...DEFAULT_FEATURE_FLAGS, ...(data.flags || {}) },
        siteSettings: { ...DEFAULT_SITE_SETTINGS, ...(data.siteSettings || {}) },
      });
      setKeyInput('');
      showToast('ปลดล็อกสำเร็จ');
    } catch {
      setUnlockError('เชื่อมต่อเซิร์ฟเวอร์ไม่สำเร็จ กรุณาลองใหม่');
    } finally {
      setUnlocking(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/access/logout', { method: 'POST' });
    setSession((prev) => ({ ...prev, authenticated: false, key: undefined }));
    setView({ name: 'home' });
  };

  const handleCreateChapter = (e: React.FormEvent) => {
    e.preventDefault();
    const sName = subjectInput.trim();
    const cName = chapterInput.trim();
    if (!sName || !cName) return;

    const choices =
      choicePreset === 'custom'
        ? customChoicesText
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean)
            .slice(0, 5)
        : [...CHOICE_PRESETS[choicePreset].choices];

    const finalChoices = choices.length >= 2 ? choices : ['ก', 'ข', 'ค', 'ง'];
    const count = Math.max(1, Math.min(100, Number(questionCountInput) || 20));
    const newChapterId = uid('ch');
    const newChapter: Chapter = {
      id: newChapterId,
      name: cName,
      choices: finalChoices,
      questions: createQuestions(count),
      answerKey: {},
      attempts: [],
      scratchpad: '',
      updatedAt: Date.now(),
    };

    let targetSubjectId = '';
    setDb((prev) => {
      const existing = prev.subjects.find((s) => s.name.toLowerCase() === sName.toLowerCase());
      if (existing) {
        targetSubjectId = existing.id;
        return {
          ...prev,
          subjects: prev.subjects.map((s) =>
            s.id === existing.id
              ? { ...s, updatedAt: Date.now(), chapters: [newChapter, ...s.chapters] }
              : s
          ),
        };
      }
      targetSubjectId = uid('sub');
      const newSub: Subject = {
        id: targetSubjectId,
        name: sName,
        updatedAt: Date.now(),
        chapters: [newChapter],
      };
      return { ...prev, subjects: [newSub, ...prev.subjects] };
    });

    setChapterInput('');
    setWsTab('answer');
    setElapsedSec(0);
    setTimerRunning(false);
    setView({
      name: 'workspace',
      subjectId: targetSubjectId,
      chapterId: newChapterId,
      retakeOnlyWrong: false,
    });
    showToast(`สร้าง "${cName}" (${count} ข้อ) แล้ว`);
  };

  const currentSubject = useMemo(() => {
    if (view.name === 'home') return null;
    return db.subjects.find((s) => s.id === view.subjectId) || null;
  }, [db.subjects, view]);

  const currentChapter = useMemo(() => {
    if (view.name !== 'workspace' || !currentSubject) return null;
    return currentSubject.chapters.find((c) => c.id === view.chapterId) || null;
  }, [currentSubject, view]);

  const handleExportBackup = () => {
    const json = exportDBToJson(db);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AnswerCheck-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ส่งออกไฟล์สำรองข้อมูลแล้ว');
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = importDBFromJson(String(reader.result || ''));
        setDb(imported);
        showToast(`นำเข้าข้อมูลสำเร็จ (${imported.subjects.length} วิชา)`);
      } catch {
        showToast('ไฟล์สำรองข้อมูลไม่ถูกต้อง');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // ============================================================================
  // Loading / Maintenance / Lock Screen States
  // ============================================================================
  if (loadingSession) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-4">
        <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>กำลังตรวจสอบสิทธิ์การเข้าใช้งาน...</span>
        </div>
      </div>
    );
  }

  if (session.flags.maintenance_mode) {
    return (
      <div className="min-h-dvh flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-6 text-center space-y-4">
          <Wrench className="w-8 h-8 text-amber-600 dark:text-amber-400 mx-auto" />
          <h1 className="text-lg font-bold">{session.siteSettings.appName} อยู่ระหว่างปรับปรุงระบบ</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            ข้อมูลการทำข้อสอบทั้งหมดยังปลอดภัยอยู่ในเครื่อง กรุณากลับมาใช้งานใหม่ภายหลัง
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>เข้าสู่ระบบผู้ดูแล</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!session.authenticated) {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-6 sm:p-7 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className={`w-9 h-9 rounded-lg ${theme.solid} flex items-center justify-center`}>
                <Lock className="w-4 h-4" />
              </div>
              <h1 className="text-xl font-bold tracking-tight">
                {session.siteSettings.lockScreenTitle}
              </h1>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {session.siteSettings.lockScreenSubtitle}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div>
              <label htmlFor="access-key-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                รหัสการเข้าใช้งาน
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="access-key-input"
                  type="text"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
                  placeholder="AC-XXXX-XXXX"
                  autoComplete="off"
                  autoCapitalize="characters"
                  required
                  className="w-full min-h-[48px] pl-10 pr-4 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] font-mono text-base font-semibold tracking-wider focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {unlockError && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{unlockError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={unlocking}
              className={`w-full min-h-[48px] rounded-lg font-semibold text-sm transition-colors disabled:opacity-60 ${theme.btn}`}
            >
              {unlocking ? 'กำลังตรวจสอบรหัส...' : 'ปลดล็อกเข้าใช้งาน'}
            </button>
          </form>

          <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] flex flex-col gap-2.5 text-center">
            {session.siteSettings.contactUrl ? (
              <a
                href={session.siteSettings.contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                {session.siteSettings.contactLabel}
              </a>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {session.siteSettings.contactLabel}
              </p>
            )}

            <Link
              href="/admin"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>ผู้ดูแลระบบ</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================================
  // Authenticated Student App (Mobile & Tablet First)
  // ============================================================================
  return (
    <div className={`min-h-dvh ${view.name === 'workspace' ? 'pb-24 md:pb-12' : 'pb-12'}`}>
      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-lg bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] text-xs font-semibold border border-black/10"
        >
          {toast}
        </div>
      )}

      {/* Announcement Banner */}
      {session.siteSettings.announcementEnabled && session.siteSettings.announcementText && (
        <div
          className={`no-print px-4 py-2 text-center text-xs font-medium border-b ${
            session.siteSettings.announcementTone === 'warning'
              ? 'bg-amber-50 text-amber-900 border-amber-200 dark:bg-amber-500/15 dark:text-amber-200 dark:border-amber-500/25'
              : session.siteSettings.announcementTone === 'success'
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-200 dark:border-emerald-500/25'
                : 'bg-indigo-50 text-indigo-900 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-200 dark:border-indigo-500/25'
          }`}
        >
          {session.siteSettings.announcementText}
        </div>
      )}

      {/* Solid Hairline Sticky Header */}
      <header className="no-print sticky top-0 z-30 pt-safe bg-white dark:bg-[#161920] border-b border-[#E5E5E0] dark:border-[#262B36]">
        <div className="max-w-5xl mx-auto px-3 sm:px-5 h-14 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {view.name !== 'home' ? (
              <button
                type="button"
                onClick={() =>
                  view.name === 'workspace' && currentSubject
                    ? setView({ name: 'subject', subjectId: currentSubject.id })
                    : setView({ name: 'home' })
                }
                aria-label="ย้อนกลับ"
                className="w-10 h-10 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-center hover:bg-slate-100 dark:hover:bg-[#1D212B] shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            ) : (
              <div className={`w-9 h-9 rounded-lg ${theme.solid} flex items-center justify-center shrink-0`}>
                <CheckCircle2 className="w-4 h-4" />
              </div>
            )}

            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-bold tracking-tight truncate">
                {view.name === 'home'
                  ? session.siteSettings.appName
                  : view.name === 'subject'
                    ? currentSubject?.name || 'วิชา'
                    : currentChapter?.name || 'กระดาษคำตอบ'}
              </h1>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {view.name === 'home'
                  ? session.siteSettings.appTagline
                  : view.name === 'workspace' && currentSubject
                    ? currentSubject.name
                    : 'คลังบทเรียนและสถิติ'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setCustomizeOpen(true)}
              aria-label="ปรับแต่งหน้าตา"
              className="min-h-[40px] px-2.5 sm:px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] inline-flex items-center gap-1.5 text-xs font-semibold"
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span className="hidden sm:inline">ปรับแต่ง</span>
            </button>
            <Link
              href="/admin"
              aria-label="หน้าผู้ดูแลระบบ"
              className="w-10 h-10 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-600 dark:text-slate-300"
            >
              <Shield className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="ล็อกหน้าจอ"
              className="w-10 h-10 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:border-rose-300 dark:hover:border-rose-500/40 hover:text-rose-600 flex items-center justify-center text-slate-500"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <input
        ref={importFileRef}
        type="file"
        accept="application/json"
        onChange={handleImportBackup}
        className="hidden"
      />

      {/* ==================================================================== */}
      {/* VIEW 1: HOME HUB                                                     */}
      {/* ==================================================================== */}
      {view.name === 'home' && (
        <main className="max-w-5xl mx-auto px-3 sm:px-5 pt-5 space-y-6">
          {/* Compact Key & Backup Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs">
            <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 flex-wrap">
              <KeyRound className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="font-mono font-semibold">{session.key?.codePreview}</span>
              <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold uppercase text-[10px]">
                {session.key?.tier || 'standard'}
              </span>
              {session.key?.expiresAt && (
                <span className="text-slate-500 tabular-nums">
                  หมดอายุ {new Date(session.key.expiresAt).toLocaleDateString('th-TH')}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleExportBackup}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>สำรอง</span>
              </button>
              <button
                type="button"
                onClick={() => importFileRef.current?.click()}
                className="min-h-[36px] inline-flex items-center gap-1.5 px-2.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] font-semibold"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>นำเข้า</span>
              </button>
            </div>
          </div>

          {/* Create New Answer Sheet */}
          <section className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 sm:p-6">
            <h2 className="text-base font-bold mb-4">สร้างกระดาษคำตอบใหม่</h2>

            <form onSubmit={handleCreateChapter} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="sub-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    หมวด / วิชา
                  </label>
                  <input
                    id="sub-input"
                    type="text"
                    required
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    placeholder="เช่น คณิตศาสตร์, ฟิสิกส์"
                    className="w-full min-h-[44px] px-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-sm focus:outline-none focus:border-indigo-500"
                  />
                  {db.subjects.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {db.subjects.slice(0, 6).map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSubjectInput(s.name)}
                          className="min-h-[32px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400 text-xs font-medium"
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="ch-input" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    หัวข้อย่อย / บท / ชุดข้อสอบ
                  </label>
                  <input
                    id="ch-input"
                    type="text"
                    required
                    value={chapterInput}
                    onChange={(e) => setChapterInput(e.target.value)}
                    placeholder="เช่น บทที่ 1 เซต, ข้อสอบชุดที่ 1"
                    className="w-full min-h-[44px] px-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-sm focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="q-count" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    จำนวนข้อ
                  </label>
                  <div className="flex items-center gap-2 flex-wrap">
                    <input
                      id="q-count"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={100}
                      value={questionCountInput}
                      onChange={(e) => setQuestionCountInput(Number(e.target.value))}
                      className="w-20 min-h-[44px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-center font-bold tabular-nums"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {[10, 20, 30, 50, 100].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setQuestionCountInput(n)}
                          className={`min-h-[44px] min-w-[44px] px-2.5 rounded-lg text-xs font-bold tabular-nums border transition-colors ${
                            questionCountInput === n
                              ? theme.badge
                              : 'border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115]'
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                    ตัวเลือก
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {(Object.keys(CHOICE_PRESETS) as ChoicePresetKey[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setChoicePreset(key)}
                        className={`min-h-[44px] px-3 rounded-lg text-xs font-semibold border transition-colors ${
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
                      value={customChoicesText}
                      onChange={(e) => setCustomChoicesText(e.target.value)}
                      placeholder="คั่นด้วยลูกน้ำ เช่น ถูก, ผิด"
                      className="mt-2 w-full min-h-[40px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs"
                    />
                  )}
                </div>
              </div>

              <button
                type="submit"
                className={`w-full min-h-[48px] rounded-lg font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors ${theme.btn}`}
              >
                <Plus className="w-4 h-4" />
                <span>สร้างและเปิดกระดาษคำตอบ</span>
              </button>
            </form>
          </section>

          {/* Subject Library */}
          <section className="space-y-3">
            <h2 className="text-sm font-bold flex items-center gap-2 text-slate-700 dark:text-slate-200">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <span className="tabular-nums">คลังวิชา ({db.subjects.length})</span>
            </h2>

            {db.subjects.length === 0 ? (
              <div className="p-8 text-center rounded-xl border border-dashed border-[#D6D6D0] dark:border-[#262B36] text-slate-500 text-sm">
                ยังไม่มีชุดข้อสอบ สร้างชุดแรกด้านบนได้เลย
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {db.subjects.map((sub) => {
                  const st = getSubjectStats(sub);
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setView({ name: 'subject', subjectId: sub.id })}
                      className="text-left bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400 dark:hover:border-indigo-500/60 rounded-xl p-4 transition-colors space-y-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm truncate">{sub.name}</h3>
                          <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                            {st.chapters} บท • {st.total} ข้อ
                          </p>
                        </div>
                        {st.accuracy !== null && (
                          <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold tabular-nums shrink-0">
                            {st.accuracy}%
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 tabular-nums">
                        <span>ตอบแล้ว {st.answered}/{st.total}</span>
                        {st.wrong > 0 && (
                          <span className="text-rose-600 dark:text-rose-400 font-semibold">
                            ผิด {st.wrong} ข้อ
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 2: SUBJECT DETAIL                                               */}
      {/* ==================================================================== */}
      {view.name === 'subject' && currentSubject && (
        <main className="max-w-5xl mx-auto px-3 sm:px-5 pt-5 space-y-4">
          <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">{currentSubject.name}</h2>
              <p className="text-xs text-slate-500 tabular-nums">
                {currentSubject.chapters.length} ชุดข้อสอบ
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                if (confirm(`ลบวิชา "${currentSubject.name}" และทุกบทในวิชานี้?`)) {
                  setDb((prev) => ({
                    ...prev,
                    subjects: prev.subjects.filter((s) => s.id !== currentSubject.id),
                  }));
                  setView({ name: 'home' });
                }
              }}
              className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-lg bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-100 dark:hover:bg-rose-500/20"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>ลบวิชา</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {currentSubject.chapters.map((ch) => {
              const st = getChapterStats(ch);
              return (
                <div
                  key={ch.id}
                  className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-sm">{ch.name}</h3>
                      {st.keyCount > 0 && (
                        <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold tabular-nums">
                          มีเฉลย {st.keyCount}/{st.total}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      ตอบแล้ว {st.answered}/{st.total} • ถูก {st.correct} • ผิด {st.wrong}
                      {st.accuracy !== null ? ` (${st.accuracy}%)` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setWsTab('answer');
                        setElapsedSec(0);
                        setTimerRunning(false);
                        setView({
                          name: 'workspace',
                          subjectId: currentSubject.id,
                          chapterId: ch.id,
                          retakeOnlyWrong: false,
                        });
                      }}
                      className={`flex-1 sm:flex-none min-h-[42px] px-4 rounded-lg text-xs font-semibold ${theme.btn}`}
                    >
                      เปิดกระดาษ
                    </button>
                    {st.wrong > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          updateChapter(currentSubject.id, ch.id, (c) =>
                            prepareChapterReset(c, 'retake')
                          );
                          setWsTab('answer');
                          setView({
                            name: 'workspace',
                            subjectId: currentSubject.id,
                            chapterId: ch.id,
                            retakeOnlyWrong: true,
                          });
                          showToast('เปิดโหมดซ่อมข้อผิด');
                        }}
                        className="min-h-[42px] px-3.5 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-xs font-semibold tabular-nums"
                      >
                        ซ่อมผิด ({st.wrong})
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm(`ลบบท "${ch.name}"?`)) {
                          setDb((prev) => ({
                            ...prev,
                            subjects: prev.subjects.map((s) =>
                              s.id === currentSubject.id
                                ? { ...s, chapters: s.chapters.filter((c) => c.id !== ch.id) }
                                : s
                            ),
                          }));
                        }
                      }}
                      className="w-10 h-10 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center justify-center shrink-0"
                      aria-label="ลบบทนี้"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* ==================================================================== */}
      {/* VIEW 3: HYBRID WORKSPACE                                             */}
      {/* ==================================================================== */}
      {view.name === 'workspace' && currentSubject && currentChapter && (
        <WorkspaceView
          subject={currentSubject}
          chapter={currentChapter}
          retakeOnlyWrong={view.retakeOnlyWrong}
          theme={theme}
          settings={db.settings}
          flags={session.flags}
          wsTab={wsTab}
          setWsTab={setWsTab}
          gradeSubMode={gradeSubMode}
          setGradeSubMode={setGradeSubMode}
          eliminateMode={eliminateMode}
          setEliminateMode={setEliminateMode}
          answerFilter={answerFilter}
          setAnswerFilter={setAnswerFilter}
          gradeFilter={gradeFilter}
          setGradeFilter={setGradeFilter}
          elapsedSec={elapsedSec}
          helpersOpen={helpersOpen}
          onOpenPrint={() => setPrintOpen(true)}
          onOpenScan={() => setScanOpen(true)}
          onOpenHelpers={() => setHelpersOpen((o) => !o)}
          onUpdateChapter={(updater) => updateChapter(currentSubject.id, currentChapter.id, updater)}
          onClearRetakeFilter={() =>
            setView({
              name: 'workspace',
              subjectId: currentSubject.id,
              chapterId: currentChapter.id,
              retakeOnlyWrong: false,
            })
          }
          showToast={showToast}
        />
      )}

      {/* OMR Print Modal */}
      {currentSubject && currentChapter && (
        <OmrPrintModal
          open={printOpen}
          onClose={() => setPrintOpen(false)}
          config={{
            subjectName: currentSubject.name,
            chapterName: currentChapter.name,
            numQuestions: currentChapter.questions.length,
            choices: currentChapter.choices,
          }}
        />
      )}

      {/* OMR Scanner Modal */}
      {currentSubject && currentChapter && (
        <OmrScannerModal
          open={scanOpen}
          onClose={() => setScanOpen(false)}
          config={{
            subjectName: currentSubject.name,
            chapterName: currentChapter.name,
            numQuestions: currentChapter.questions.length,
            choices: currentChapter.choices,
          }}
          onApplyAnswers={(scannedMap) => {
            updateChapter(currentSubject.id, currentChapter.id, (ch) => {
              const updatedQs = ch.questions.map((q) => ({
                ...q,
                answer: scannedMap[q.num] ?? q.answer,
              }));
              const hasKey = Object.keys(ch.answerKey || {}).length > 0;
              const gradedQs = hasKey
                ? applyAnswerKeyGrading(updatedQs, ch.answerKey)
                : updatedQs;
              let next: Chapter = { ...ch, questions: gradedQs, updatedAt: Date.now() };
              if (hasKey) {
                const st = getChapterStats(next);
                next = recordChapterAttempt(next, {
                  mode: 'full',
                  source: 'omr',
                  score: st.correct,
                  total: st.total,
                  durationSec: elapsedSec,
                });
              }
              return next;
            });
            setWsTab('grade');
            showToast('นำคำตอบจากสแกน OMR เข้ากระดาษแล้ว');
          }}
        />
      )}

      {/* Study Helpers Drawer / Bottom Sheet */}
      {currentChapter && session.flags.study_helpers_enabled && (
        <StudyHelpersDrawer
          open={helpersOpen}
          onClose={() => setHelpersOpen(false)}
          flags={session.flags}
          totalQuestions={currentChapter.questions.length}
          scratchpad={currentChapter.scratchpad}
          onScratchpadChange={(val) => {
            if (!currentSubject) return;
            updateChapter(currentSubject.id, currentChapter.id, (ch) => ({
              ...ch,
              scratchpad: val,
            }));
          }}
          elapsedSec={elapsedSec}
          timerRunning={timerRunning}
          onToggleTimer={() => setTimerRunning((r) => !r)}
          onResetTimer={() => {
            setTimerRunning(false);
            setElapsedSec(0);
          }}
        />
      )}

      {/* Customize Appearance Modal */}
      {customizeOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ปรับแต่งหน้าตา"
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl sm:rounded-xl w-full max-w-md p-5 space-y-5 pb-safe">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Settings className="w-4 h-4" />
                <span>ปรับแต่งหน้าตา</span>
              </h2>
              <button
                type="button"
                onClick={() => setCustomizeOpen(false)}
                aria-label="ปิด"
                className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold">โหมดสีหน้าจอ</span>
                <button
                  type="button"
                  onClick={() =>
                    setDb((p) => ({
                      ...p,
                      settings: { ...p.settings, darkMode: !p.settings.darkMode },
                    }))
                  }
                  className="min-h-[40px] inline-flex items-center gap-2 px-3.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                >
                  {db.settings.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  <span>{db.settings.darkMode ? 'โหมดมืด' : 'โหมดสว่าง'}</span>
                </button>
              </div>

              <div>
                <span className="block text-sm font-semibold mb-2">สีหลัก</span>
                <div className="grid grid-cols-5 gap-2">
                  {(Object.keys(ACCENT_THEMES) as AccentThemeKey[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() =>
                        setDb((p) => ({ ...p, settings: { ...p.settings, accent: key } }))
                      }
                      className={`min-h-[54px] rounded-lg border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 ${
                        db.settings.accent === key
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

              <label className="flex items-center justify-between min-h-[44px] cursor-pointer">
                <span className="text-sm font-semibold">แสดง 2 คอลัมน์บนแท็บเล็ต/คอม</span>
                <input
                  type="checkbox"
                  checked={db.settings.twoColumns}
                  onChange={(e) =>
                    setDb((p) => ({
                      ...p,
                      settings: { ...p.settings, twoColumns: e.target.checked },
                    }))
                  }
                  className="w-5 h-5 accent-indigo-600"
                />
              </label>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// Workspace Subcomponent (Thumb-Zone Mobile Dock + Tablet Split-Pane)
// ============================================================================

interface WorkspaceViewProps {
  subject: Subject;
  chapter: Chapter;
  retakeOnlyWrong: boolean;
  theme: (typeof ACCENT_THEMES)[AccentThemeKey];
  settings: StudentLocalDB['settings'];
  flags: FeatureFlags;
  wsTab: 'answer' | 'grade' | 'history';
  setWsTab: (t: 'answer' | 'grade' | 'history') => void;
  gradeSubMode: 'key' | 'manual';
  setGradeSubMode: (m: 'key' | 'manual') => void;
  eliminateMode: boolean;
  setEliminateMode: (v: boolean) => void;
  answerFilter: 'all' | 'unanswered' | 'flagged';
  setAnswerFilter: (f: 'all' | 'unanswered' | 'flagged') => void;
  gradeFilter: 'all' | 'correct' | 'wrong';
  setGradeFilter: (f: 'all' | 'correct' | 'wrong') => void;
  elapsedSec: number;
  helpersOpen: boolean;
  onOpenPrint: () => void;
  onOpenScan: () => void;
  onOpenHelpers: () => void;
  onUpdateChapter: (updater: (ch: Chapter) => Chapter) => void;
  onClearRetakeFilter: () => void;
  showToast: (m: string) => void;
}

function WorkspaceView({
  subject,
  chapter,
  retakeOnlyWrong,
  theme,
  settings,
  flags,
  wsTab,
  setWsTab,
  gradeSubMode,
  setGradeSubMode,
  eliminateMode,
  setEliminateMode,
  answerFilter,
  setAnswerFilter,
  gradeFilter,
  setGradeFilter,
  elapsedSec,
  helpersOpen,
  onOpenPrint,
  onOpenScan,
  onOpenHelpers,
  onUpdateChapter,
  onClearRetakeFilter,
  showToast,
}: WorkspaceViewProps) {
  const stats = useMemo(() => getChapterStats(chapter), [chapter]);

  const visibleQuestions = useMemo(() => {
    return chapter.questions.filter((q) => {
      if (retakeOnlyWrong && q.grade === 'correct') return false;
      if (wsTab === 'answer') {
        if (answerFilter === 'unanswered') return !q.answer;
        if (answerFilter === 'flagged') return q.flagged;
      } else if (wsTab === 'grade') {
        if (gradeFilter === 'correct') return q.grade === 'correct';
        if (gradeFilter === 'wrong') return q.grade === 'wrong';
      }
      return true;
    });
  }, [chapter.questions, retakeOnlyWrong, wsTab, answerFilter, gradeFilter]);

  const handleToggleAnswer = (qNum: number, choice: string) => {
    onUpdateChapter((ch) => {
      const nextQs = ch.questions.map((q) => {
        if (q.num !== qNum) return q;
        if (eliminateMode) {
          const exists = q.eliminated.includes(choice);
          return {
            ...q,
            eliminated: exists
              ? q.eliminated.filter((c) => c !== choice)
              : [...q.eliminated, choice],
          };
        }
        const nextAnswer = q.answer === choice ? null : choice;
        const expected = ch.answerKey?.[qNum];
        const nextGrade: GradeMark =
          expected && flags.answer_key_auto_grade
            ? nextAnswer
              ? nextAnswer === expected
                ? 'correct'
                : 'wrong'
              : null
            : q.grade;
        return { ...q, answer: nextAnswer, grade: nextGrade };
      });
      return { ...ch, questions: nextQs, updatedAt: Date.now() };
    });
  };

  const handleSetAnswerKey = (qNum: number, choice: string) => {
    onUpdateChapter((ch) => {
      const nextKey = { ...(ch.answerKey || {}) };
      if (nextKey[qNum] === choice) {
        delete nextKey[qNum];
      } else {
        nextKey[qNum] = choice;
      }
      const gradedQs = applyAnswerKeyGrading(ch.questions, nextKey);
      return { ...ch, answerKey: nextKey, questions: gradedQs, updatedAt: Date.now() };
    });
  };

  const handleManualGrade = (qNum: number, mark: 'correct' | 'wrong') => {
    onUpdateChapter((ch) => ({
      ...ch,
      questions: ch.questions.map((q) =>
        q.num === qNum ? { ...q, grade: q.grade === mark ? null : mark } : q
      ),
      updatedAt: Date.now(),
    }));
  };

  const handleSaveAttempt = () => {
    onUpdateChapter((ch) =>
      recordChapterAttempt(ch, {
        mode: retakeOnlyWrong ? 'retake' : 'full',
        source: 'digital',
        score: stats.correct,
        total: stats.total,
        durationSec: elapsedSec,
      })
    );
    showToast(`บันทึกคะแนน ${stats.correct}/${stats.total} แล้ว`);
  };

  const handleCopySummary = () => {
    const wrongNums = chapter.questions.filter((q) => q.grade === 'wrong').map((q) => q.num);
    const text = [
      `AnswerCheck — ${subject.name} : ${chapter.name}`,
      `คะแนน: ${stats.correct}/${stats.total} (${stats.accuracy ?? 0}%)`,
      wrongNums.length ? `ข้อที่ผิด: ${wrongNums.join(', ')}` : 'ไม่มีข้อผิด',
    ].join('\n');
    navigator.clipboard.writeText(text);
    showToast('คัดลอกสรุปคะแนนแล้ว');
  };

  return (
    <>
      <main
        className={`max-w-5xl mx-auto px-3 sm:px-5 pt-4 space-y-4 transition-[padding] duration-150 ${
          helpersOpen ? 'lg:pr-[400px]' : ''
        }`}
      >
        {/* Compact Status & Actions Bar */}
        <section className="no-print bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-3.5 sm:p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-3 text-xs sm:text-sm font-semibold tabular-nums">
              <span>
                ตอบ {stats.answered}/{stats.total}
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">ถูก {stats.correct}</span>
              <span className="text-rose-600 dark:text-rose-400">ผิด {stats.wrong}</span>
              {stats.accuracy !== null && (
                <span className="px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                  {stats.accuracy}%
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              {flags.omr_print_enabled && (
                <button
                  type="button"
                  onClick={onOpenPrint}
                  className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
                >
                  <Printer className="w-4 h-4" />
                  <span>ปริ้น OMR</span>
                </button>
              )}
              {flags.omr_scanner_enabled && (
                <button
                  type="button"
                  onClick={onOpenScan}
                  className={`hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3.5 rounded-lg text-xs font-semibold ${theme.btn}`}
                >
                  <Camera className="w-4 h-4" />
                  <span>สแกนคำตอบ</span>
                </button>
              )}
              {flags.study_helpers_enabled && (
                <button
                  type="button"
                  onClick={onOpenHelpers}
                  className={`hidden md:inline-flex min-h-[40px] items-center gap-1.5 px-3 rounded-lg border text-xs font-semibold ${
                    helpersOpen
                      ? theme.badge
                      : 'border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B]'
                  }`}
                >
                  <Clock className="w-4 h-4" />
                  <span>ตัวช่วย</span>
                </button>
              )}
            </div>
          </div>

          {/* Slim Progress Track */}
          <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#262B36] overflow-hidden">
            <div
              className={`h-full transition-[width] duration-200 ${theme.bar}`}
              style={{ width: `${stats.total > 0 ? (stats.answered / stats.total) * 100 : 0}%` }}
            />
          </div>

          {/* Desktop/Tablet Tabs (hidden on mobile because mobile uses bottom thumb-dock) */}
          <div className="hidden md:grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
            {(
              [
                ['answer', 'ทำข้อสอบ'],
                ['grade', 'เฉลย & ตรวจ'],
                ['history', 'ประวัติ & ซ่อม'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setWsTab(id)}
                className={`min-h-[38px] rounded-md text-xs font-semibold transition-colors ${
                  wsTab === id
                    ? 'bg-white dark:bg-[#1D212B] text-[#18181B] dark:text-white border border-[#E5E5E0] dark:border-[#262B36]'
                    : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {retakeOnlyWrong && (
          <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 text-xs font-semibold">
            <span>โหมดซ่อมข้อผิด — ระบบใช้เฉลยเดิมตรวจอัตโนมัติ</span>
            <button type="button" onClick={onClearRetakeFilter} className="underline shrink-0">
              แสดงทุกข้อ
            </button>
          </div>
        )}

        {/* TAB 1: ANSWER SHEET */}
        {wsTab === 'answer' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                {(
                  [
                    ['all', 'ทั้งหมด'],
                    ['unanswered', 'ยังไม่ตอบ'],
                    ['flagged', `ปักธง ${stats.flagged}`],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setAnswerFilter(id)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold tabular-nums border transition-colors ${
                      answerFilter === id
                        ? theme.badge
                        : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setEliminateMode(!eliminateMode)}
                className={`min-h-[38px] inline-flex items-center gap-1.5 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                  eliminateMode
                    ? 'bg-rose-50 dark:bg-rose-500/15 border-rose-300 dark:border-rose-500/40 text-rose-700 dark:text-rose-300'
                    : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920]'
                }`}
              >
                <Scissors className="w-3.5 h-3.5" />
                <span>{eliminateMode ? 'ตัดช้อยส์: เปิด' : 'ตัดช้อยส์'}</span>
              </button>
            </div>

            <div
              className={`grid gap-2.5 ${
                settings.twoColumns ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {visibleQuestions.map((q) => (
                <div
                  key={q.num}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border transition-colors ${
                    q.answer
                      ? theme.cardActive
                      : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-8 text-sm font-bold font-mono tabular-nums text-slate-600 dark:text-slate-300">
                      {q.num}.
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateChapter((ch) => ({
                          ...ch,
                          questions: ch.questions.map((item) =>
                            item.num === q.num ? { ...item, flagged: !item.flagged } : item
                          ),
                        }))
                      }
                      aria-label={`ปักธงข้อ ${q.num}`}
                      className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors ${
                        q.flagged
                          ? 'text-amber-600 bg-amber-50 dark:bg-amber-500/15'
                          : 'text-slate-400 hover:text-amber-500'
                      }`}
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  </div>

                  {/* 44px-48px Touch-First Bubbles */}
                  <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
                    {chapter.choices.map((c) => {
                      const active = q.answer === c;
                      const elim = q.eliminated.includes(c);
                      return (
                        <button
                          key={c}
                          type="button"
                          onClick={() => handleToggleAnswer(q.num, c)}
                          aria-pressed={active}
                          className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full text-sm sm:text-base font-bold border transition-colors ${
                            active
                              ? theme.bubbleActive
                              : elim
                                ? 'bg-[#F8F8F7] dark:bg-[#0F1115] text-slate-400 line-through opacity-45 border-[#E5E5E0] dark:border-[#262B36]'
                                : 'bg-white dark:bg-[#1D212B] border-[#D6D6D0] dark:border-[#323846] hover:border-indigo-500'
                          }`}
                        >
                          {c}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SMART ANSWER KEY & GRADE */}
        {wsTab === 'grade' && (
          <div className="space-y-3">
            <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
                {flags.answer_key_auto_grade && (
                  <button
                    type="button"
                    onClick={() => setGradeSubMode('key')}
                    className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border ${
                      gradeSubMode === 'key'
                        ? theme.badge
                        : 'border-[#E5E5E0] dark:border-[#262B36]'
                    }`}
                  >
                    ตั้งเฉลยอัตโนมัติ
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setGradeSubMode('manual')}
                  className={`min-h-[40px] px-3 rounded-lg text-xs font-semibold border ${
                    gradeSubMode === 'manual'
                      ? theme.badge
                      : 'border-[#E5E5E0] dark:border-[#262B36]'
                  }`}
                >
                  ติ๊กถูก / ผิดเอง
                </button>
              </div>

              <div className="grid grid-cols-2 sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSaveAttempt}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                >
                  <ClipboardCheck className="w-4 h-4" />
                  <span>บันทึกคะแนน</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySummary}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold"
                >
                  <Copy className="w-4 h-4" />
                  <span>คัดลอกสรุป</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  ['all', 'ทั้งหมด'],
                  ['correct', `ถูก ${stats.correct}`],
                  ['wrong', `ผิด ${stats.wrong}`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setGradeFilter(id)}
                  className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold tabular-nums border ${
                    gradeFilter === id
                      ? theme.badge
                      : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#161920]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {visibleQuestions.map((q) => {
                const savedKey = chapter.answerKey?.[q.num];
                return (
                  <div
                    key={q.num}
                    className={`flex flex-wrap items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl border ${
                      q.grade === 'correct'
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                        : q.grade === 'wrong'
                          ? 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
                          : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="w-8 text-sm font-bold font-mono tabular-nums">{q.num}.</span>
                      <span className="px-2 py-1 rounded bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-semibold">
                        ตอบ: {q.answer || '—'}
                      </span>
                      {savedKey && (
                        <span className="px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold">
                          เฉลย: {savedKey}
                        </span>
                      )}
                    </div>

                    {gradeSubMode === 'key' && flags.answer_key_auto_grade ? (
                      <div className="flex items-center gap-1.5">
                        {chapter.choices.map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => handleSetAnswerKey(q.num, c)}
                            className={`w-10 h-10 rounded-full text-xs font-bold border transition-colors ${
                              savedKey === c
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white dark:bg-[#1D212B] border-[#D6D6D0] dark:border-[#323846]'
                            }`}
                          >
                            {c}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleManualGrade(q.num, 'correct')}
                          className={`min-h-[40px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold border ${
                            q.grade === 'correct'
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#1D212B]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>ถูก</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleManualGrade(q.num, 'wrong')}
                          className={`min-h-[40px] inline-flex items-center gap-1 px-3 rounded-lg text-xs font-semibold border ${
                            q.grade === 'wrong'
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#1D212B]'
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>ผิด</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: HISTORY & RETAKE */}
        {wsTab === 'history' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={stats.wrong === 0}
                onClick={() => {
                  onUpdateChapter((ch) => prepareChapterReset(ch, 'retake'));
                  setWsTab('answer');
                  showToast(`รีเซ็ตเฉพาะ ${stats.wrong} ข้อที่ผิดแล้ว`);
                }}
                className="p-4 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-left space-y-1 disabled:opacity-40"
              >
                <div className="text-sm font-bold text-amber-800 dark:text-amber-300 tabular-nums">
                  ซ่อมเฉพาะข้อที่ผิด ({stats.wrong} ข้อ)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ล้างคำตอบเฉพาะข้อผิด เก็บเฉลยเดิมไว้ตรวจอัตโนมัติ
                </p>
              </button>

              <button
                type="button"
                onClick={() => {
                  onUpdateChapter((ch) => prepareChapterReset(ch, 'full'));
                  setWsTab('answer');
                  showToast('เริ่มทำใหม่ทั้งบทแล้ว');
                }}
                className="p-4 rounded-xl bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-400 text-left space-y-1"
              >
                <div className="text-sm font-bold tabular-nums">
                  ทำใหม่ทั้งบท ({stats.total} ข้อ)
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  ล้างคำตอบทั้งหมดเพื่อฝึกทำซ้ำ โดยไม่ต้องตั้งเฉลยใหม่
                </p>
              </button>
            </div>

            <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-xl p-4 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <History className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="tabular-nums">ประวัติคะแนน ({chapter.attempts.length} รอบ)</span>
              </h3>
              {chapter.attempts.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  ยังไม่มีประวัติการบันทึกคะแนน
                </p>
              ) : (
                <div className="space-y-2">
                  {chapter.attempts.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs"
                    >
                      <div className="flex items-center gap-2 tabular-nums">
                        <span className="font-bold">
                          {a.score}/{a.total} ({Math.round((a.score / Math.max(1, a.total)) * 100)}%)
                        </span>
                        <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1D212B] border border-[#E5E5E0] dark:border-[#262B36] text-[11px] font-medium">
                          {a.source === 'omr' ? 'สแกน OMR' : 'ทำในแอป'}
                        </span>
                      </div>
                      <span className="text-slate-500 tabular-nums">
                        {new Date(a.createdAt).toLocaleString('th-TH')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Thumb-Zone Dock (md:hidden) */}
      <nav
        aria-label="แถบนำทางกระดาษคำตอบ"
        className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-[#161920] border-t border-[#E5E5E0] dark:border-[#262B36] px-2 pt-1.5 pb-safe"
      >
        <div className="grid grid-cols-5 gap-1">
          <button
            type="button"
            onClick={() => setWsTab('answer')}
            className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              wsTab === 'answer' ? theme.badge : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <ListChecks className="w-4 h-4" />
            <span>ทำข้อสอบ</span>
          </button>

          <button
            type="button"
            onClick={() => setWsTab('grade')}
            className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              wsTab === 'grade' ? theme.badge : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>เฉลย/ตรวจ</span>
          </button>

          {flags.omr_scanner_enabled ? (
            <button
              type="button"
              onClick={onOpenScan}
              className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${theme.btn}`}
            >
              <Camera className="w-4 h-4" />
              <span>สแกน</span>
            </button>
          ) : (
            <div />
          )}

          <button
            type="button"
            onClick={() => setWsTab('history')}
            className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
              wsTab === 'history' ? theme.badge : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <History className="w-4 h-4" />
            <span>ประวัติ</span>
          </button>

          {flags.study_helpers_enabled ? (
            <button
              type="button"
              onClick={onOpenHelpers}
              className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold ${
                helpersOpen ? theme.badge : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>ตัวช่วย</span>
            </button>
          ) : (
            <div />
          )}
        </div>
      </nav>
    </>
  );
}
