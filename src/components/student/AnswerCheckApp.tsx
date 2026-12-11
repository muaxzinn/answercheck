'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calculator,
  KeyRound,
  Lock,
  Plus,
  RefreshCw,
  Trash2,
  Wrench,
} from 'lucide-react';
import { StudyHelpersDrawer, type HelperTab } from '@/components/helpers/StudyHelpersDrawer';
import { BrandLogo } from '@/components/brand/BrandLogo';
import { OmrPrintModal } from '@/components/omr/OmrPrintModal';
import type { OmrSheetConfig } from '@/lib/omr/layout';
import {
  DEFAULT_UNIVERSAL_OMR_TEMPLATES,
  universalTemplateToSheetConfig,
  type UniversalOmrTemplate,
} from '@/lib/omr/universal-presets';
import { OmrScannerModal } from '@/components/omr/OmrScannerModal';
import { ACCENT_THEMES } from '@/components/theme';
import { syncCatalogBookToLocalDB } from '@/lib/storage/catalog-sync';
import {
  applyAnswerKeyGrading,
  createEmptyDB,
  createQuestions,
  createSamplePracticeSubject,
  exportDBToJson,
  getChapterStats,
  getOrCreateDeviceId,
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
  type CatalogBook,
  type Chapter,
  type FeatureFlags,
  type SiteSettings,
  type StudentLocalDB,
  type Subject,
} from '@/types/domain';
import { AppShell, type ShellTab } from './AppShell';
import { GuideModal } from './GuideModal';
import { InteractiveTour, type AutoPilotVisual } from './InteractiveTour';
import {
  CONTEXT_TOURS,
  createSandboxDemoSubject,
  DEMO_AUTOPILOT_SEQUENCE,
  DEMO_SANDBOX_CHAPTER_ID,
  DEMO_SANDBOX_SUBJECT_ID,
  isTourSeen,
  markTourSeen,
  resetAllTours,
  type TourContextId,
  type TourStep,
} from '@/lib/onboarding/tours';
import { HomeView } from './HomeView';
import { TIER_META } from '@/lib/access/tiers';
import { computeStudyAnalytics } from '@/lib/storage/analytics';
import { CatalogView } from './CatalogView';
import { CreateSheetModal } from './CreateSheetModal';
import { LibraryView } from './LibraryView';
import { SettingsView } from './SettingsView';
import { WorkspaceView } from './WorkspaceView';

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

type DetailRoute =
  | { kind: 'shell' }
  | { kind: 'subject'; subjectId: string }
  | { kind: 'workspace'; subjectId: string; chapterId: string; retakeOnlyWrong: boolean };

export function AnswerCheckApp() {
  const [loadingSession, setLoadingSession] = useState(true);
  const [session, setSession] = useState<SessionInfo>({
    authenticated: false,
    flags: DEFAULT_FEATURE_FLAGS,
    siteSettings: DEFAULT_SITE_SETTINGS,
  });

  // Lock screen state
  const [keyInput, setKeyInput] = useState('');
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);

  // Student local cache DB
  const [db, setDb] = useState<StudentLocalDB>(createEmptyDB());
  const [dbLoaded, setDbLoaded] = useState(false);

  // Central Book Catalog from Cloudflare D1
  const [catalogBooks, setCatalogBooks] = useState<CatalogBook[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [universalTemplates, setUniversalTemplates] = useState<UniversalOmrTemplate[]>(DEFAULT_UNIVERSAL_OMR_TEMPLATES);
  const [universalPrintState, setUniversalPrintState] = useState<{ config: OmrSheetConfig; customizable: boolean } | null>(null);

  // Unified Shell Navigation + Focused Detail Views
  const [shellTab, setShellTab] = useState<ShellTab>('home');
  const [route, setRoute] = useState<DetailRoute>({ kind: 'shell' });

  // Workspace UI state
  const [wsTab, setWsTab] = useState<'answer' | 'grade' | 'history'>('answer');
  const [elapsedSec, setElapsedSec] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  // Modals & Drawers
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createDefaultSubject, setCreateDefaultSubject] = useState('');
  const [printOpen, setPrintOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [helpersOpen, setHelpersOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  type SandboxPhase =
    | null
    | 'q1'
    | 'q2'
    | 'autopilot'
    | 'grade_btn'
    | 'grade_explain'
    | 'features_explain'
    | 'delete_card'
    | 'delete_confirm';

  const [activeContextTour, setActiveContextTour] = useState<Exclude<TourContextId, 'sandbox_mission'> | null>(null);
  const [sandboxPhase, setSandboxPhase] = useState<SandboxPhase>(null);
  const [autoPilotVisual, setAutoPilotVisual] = useState<AutoPilotVisual | null>(null);
  const [globalHelpersOpen, setGlobalHelpersOpen] = useState(false);
  const [globalHelpersTab, setGlobalHelpersTab] = useState<HelperTab>('math');
  const [globalScratchpad, setGlobalScratchpad] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<{
    kind: 'subject' | 'chapter';
    subjectId: string;
    chapterId?: string;
    title: string;
  } | null>(null);
  const autoSyncedRef = useRef(false);
  const [toast, setToast] = useState<string | null>(null);
  const importFileRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2800);
  }, []);

  const startSandboxMission = useCallback(() => {
    setActiveContextTour(null);
    setGuideOpen(false);
    setCreateModalOpen(false);
    setPrintOpen(false);
    setUniversalPrintState(null);
    setScanOpen(false);
    setHelpersOpen(false);
    setGlobalHelpersOpen(false);
    const demo = createSandboxDemoSubject();
    setDb((prev) => ({
      ...prev,
      subjects: [demo, ...prev.subjects.filter((s) => s.id !== DEMO_SANDBOX_SUBJECT_ID)],
    }));
    setWsTab('answer');
    setElapsedSec(0);
    setTimerRunning(false);
    setRoute({
      kind: 'workspace',
      subjectId: DEMO_SANDBOX_SUBJECT_ID,
      chapterId: DEMO_SANDBOX_CHAPTER_ID,
      retakeOnlyWrong: false,
    });
    setSandboxPhase('q1');
    showToast('เริ่มภารกิจทดลองใช้งานจริง! ลองฝนข้อ 1–2 แล้วดูออโตเมชั่นทำงานได้เลย');
  }, [showToast]);

  const cancelSandboxMission = useCallback(() => {
    setSandboxPhase(null);
    setAutoPilotVisual(null);
    setConfirmDelete((cur) => (cur?.subjectId === DEMO_SANDBOX_SUBJECT_ID ? null : cur));
    setDb((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== DEMO_SANDBOX_SUBJECT_ID),
    }));
    setRoute((cur) =>
      cur.kind === 'workspace' && cur.subjectId === DEMO_SANDBOX_SUBJECT_ID
        ? { kind: 'shell' }
        : cur
    );
    showToast('ออกจากโหมดทดลองและลบข้อมูลทดลองเรียบร้อยแล้ว');
  }, [showToast]);

  // First-time contextual onboarding trigger for EVERY page & feature
  useEffect(() => {
    if (loadingSession || !dbLoaded) return;
    if (sandboxPhase !== null || activeContextTour !== null || unlockModalOpen || guideOpen) return;

    let targetCtx: Exclude<TourContextId, 'sandbox_mission'> | null = null;
    if (printOpen || Boolean(universalPrintState)) {
      targetCtx = 'print_studio';
    } else if (scanOpen) {
      targetCtx = 'omr_scanner';
    } else if (helpersOpen || globalHelpersOpen) {
      targetCtx = 'study_helpers';
    } else if (createModalOpen) {
      targetCtx = 'create_sheet';
    } else if (route.kind === 'shell') {
      if (shellTab === 'home') targetCtx = 'home';
      else if (shellTab === 'library') targetCtx = 'library';
      else if (shellTab === 'catalog') targetCtx = 'catalog';
      else if (shellTab === 'settings') targetCtx = 'settings';
    }

    if (!targetCtx || isTourSeen(targetCtx)) return;
    const ctxToOpen = targetCtx;
    const t = window.setTimeout(() => {
      setActiveContextTour(ctxToOpen);
    }, 450);
    return () => window.clearTimeout(t);
  }, [
    loadingSession,
    dbLoaded,
    sandboxPhase,
    activeContextTour,
    unlockModalOpen,
    guideOpen,
    printOpen,
    universalPrintState,
    scanOpen,
    helpersOpen,
    globalHelpersOpen,
    createModalOpen,
    route.kind,
    shellTab,
  ]);

  // Sandbox Mission reactive transitions (Q1 -> Q2 -> AutoPilot Q3-Q5 -> Grade -> Delete -> Confirm)
  const demoSubject = useMemo(
    () => db.subjects.find((s) => s.id === DEMO_SANDBOX_SUBJECT_ID) || null,
    [db.subjects]
  );
  const demoChapter = demoSubject?.chapters[0] || null;
  const demoQ1Ans = demoChapter?.questions.find((q) => q.num === 1)?.answer ?? null;
  const demoQ2Ans = demoChapter?.questions.find((q) => q.num === 2)?.answer ?? null;

  useEffect(() => {
    if (sandboxPhase === 'q1' && demoQ1Ans !== null) {
      const t = window.setTimeout(() => setSandboxPhase('q2'), 280);
      return () => window.clearTimeout(t);
    }
    if (sandboxPhase === 'q2' && demoQ2Ans !== null) {
      const t = window.setTimeout(() => setSandboxPhase('autopilot'), 320);
      return () => window.clearTimeout(t);
    }
  }, [sandboxPhase, demoQ1Ans, demoQ2Ans]);

  // Animated Auto-Pilot filling Q3 -> Q4 -> Q5 with visible virtual pointer!
  useEffect(() => {
    if (sandboxPhase !== 'autopilot') return;
    let cancelled = false;
    const timers: number[] = [];

    const runStep = (idx: number) => {
      if (cancelled) return;
      const item = DEMO_AUTOPILOT_SEQUENCE[idx];
      if (!item) {
        setAutoPilotVisual(null);
        setSandboxPhase('grade_btn');
        return;
      }
      setAutoPilotVisual({
        targetSelector: `[data-tour="ws-q${item.qNum}-c-${item.choice}"]`,
        message: item.label,
        stepNum: idx + 1,
        totalAutoSteps: DEMO_AUTOPILOT_SEQUENCE.length,
      });

      const fillTimer = window.setTimeout(() => {
        if (cancelled) return;
        setDb((prev) => ({
          ...prev,
          subjects: prev.subjects.map((s) =>
            s.id !== DEMO_SANDBOX_SUBJECT_ID
              ? s
              : {
                  ...s,
                  chapters: s.chapters.map((c) =>
                    c.id !== DEMO_SANDBOX_CHAPTER_ID
                      ? c
                      : {
                          ...c,
                          questions: c.questions.map((q) =>
                            q.num === item.qNum ? { ...q, answer: item.choice } : q
                          ),
                          updatedAt: Date.now(),
                        }
                  ),
                }
          ),
        }));
      }, 500);
      timers.push(fillTimer);

      const nextTimer = window.setTimeout(() => {
        runStep(idx + 1);
      }, 1250);
      timers.push(nextTimer);
    };

    const startTimer = window.setTimeout(() => runStep(0), 350);
    timers.push(startTimer);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [sandboxPhase]);

  useEffect(() => {
    if (sandboxPhase === 'grade_btn' && wsTab === 'grade') {
      setDb((prev) => ({
        ...prev,
        subjects: prev.subjects.map((s) =>
          s.id !== DEMO_SANDBOX_SUBJECT_ID
            ? s
            : {
                ...s,
                chapters: s.chapters.map((c) =>
                  c.id !== DEMO_SANDBOX_CHAPTER_ID
                    ? c
                    : { ...c, questions: applyAnswerKeyGrading(c.questions, c.answerKey) }
                ),
              }
        ),
      }));
      const t = window.setTimeout(() => setSandboxPhase('grade_explain'), 280);
      return () => window.clearTimeout(t);
    }
  }, [sandboxPhase, wsTab]);

  useEffect(() => {
    if (sandboxPhase === 'delete_card' && confirmDelete?.subjectId === DEMO_SANDBOX_SUBJECT_ID) {
      const t = window.setTimeout(() => setSandboxPhase('delete_confirm'), 220);
      return () => window.clearTimeout(t);
    }
    if (sandboxPhase === 'delete_confirm' && !demoSubject) {
      markTourSeen('sandbox_mission');
      setSandboxPhase(null);
      showToast('ยินดีด้วย! ผ่านภารกิจทดลองใช้งานครบทุกขั้นตอนและลบข้อมูลทดลองเรียบร้อยแล้ว');
    }
  }, [sandboxPhase, confirmDelete, demoSubject, showToast]);

  const fetchCatalog = useCallback(async () => {
    setCatalogLoading(true);
    try {
      const [res, omrRes] = await Promise.all([
        fetch('/api/catalog', { cache: 'no-store' }),
        fetch('/api/omr-templates', { cache: 'no-store' }),
      ]);
      if (res.ok) {
        const data = await res.json();
        setCatalogBooks(data.books || []);
      }
      if (omrRes.ok) {
        const omrData = await omrRes.json();
        if (omrData.ok && Array.isArray(omrData.templates) && omrData.templates.length > 0) {
          setUniversalTemplates(omrData.templates);
        }
      }
    } catch {
      // keep existing catalog cache in memory
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const fetchSession = useCallback(async () => {
    try {
      const res = await fetch('/api/access/session', { cache: 'no-store' });
      const data = await res.json();
      const authenticated = Boolean(data.authenticated);
      setSession({
        authenticated,
        key: data.key,
        flags: { ...DEFAULT_FEATURE_FLAGS, ...(data.flags || {}) },
        siteSettings: { ...DEFAULT_SITE_SETTINGS, ...(data.siteSettings || {}) },
      });
      fetchCatalog();
    } catch {
      // Keep defaults
    } finally {
      setLoadingSession(false);
    }
  }, [fetchCatalog]);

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

  // Background Auto-Sync when Admin publishes a newer version of a linked book
  useEffect(() => {
    if (!dbLoaded || !db.automations?.autoSyncCatalog || !catalogBooks.length || autoSyncedRef.current) return;
    const byId = new Map(catalogBooks.map((b) => [b.id, b]));
    let nextDb = db;
    let syncedNames: string[] = [];
    for (const s of db.subjects) {
      if (s.catalogBookId) {
        const remote = byId.get(s.catalogBookId);
        if (remote && remote.version > (s.catalogVersion ?? 0)) {
          nextDb = syncCatalogBookToLocalDB(nextDb, remote).db;
          syncedNames.push(`${remote.title} (v${remote.version})`);
        }
      }
    }
    autoSyncedRef.current = true;
    if (syncedNames.length > 0) {
      setDb(nextDb);
      showToast(`ซิงก์อัปเดตหนังสืออัตโนมัติ: ${syncedNames.join(", ")}`);
    }
  }, [catalogBooks, db, dbLoaded, showToast]);

  const analyticsSummary = useMemo(() => computeStudyAnalytics(db), [db]);

  const theme = ACCENT_THEMES[db.settings.accent] || ACCENT_THEMES.indigo;

  const updatesAvailableCount = useMemo(() => {
    const byId = new Map(catalogBooks.map((b) => [b.id, b]));
    let count = 0;
    for (const s of db.subjects) {
      if (s.catalogBookId) {
        const remote = byId.get(s.catalogBookId);
        if (remote && remote.version > (s.catalogVersion ?? 0)) count++;
      }
    }
    return count;
  }, [catalogBooks, db.subjects]);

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

  const openChapterWorkspace = useCallback(
    (subjectId: string, chapterId: string, retakeOnlyWrong = false) => {
      setDb((prev) => ({
        ...prev,
        lastOpened: { subjectId, chapterId, openedAt: Date.now() },
      }));
      setWsTab('answer');
      setElapsedSec(0);
      setTimerRunning(false);
      setRoute({ kind: 'workspace', subjectId, chapterId, retakeOnlyWrong });
    },
    []
  );

  const handleLoadSampleChapter = useCallback(() => {
    const sample = createSamplePracticeSubject();
    setDb((prev) => ({
      ...prev,
      lastOpened: { subjectId: sample.id, chapterId: sample.chapters[0].id, openedAt: Date.now() },
      subjects: [sample, ...prev.subjects],
    }));
    openChapterWorkspace(sample.id, sample.chapters[0].id, false);
    showToast("โหลดชุดทดลอง 10 ข้อ (พร้อมเฉลย) เรียบร้อย");
  }, [openChapterWorkspace, showToast]);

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
      fetchCatalog();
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
    setRoute({ kind: 'shell' });
    setShellTab('home');
  };

  const handleCreateCustomChapter = (input: {
    subjectName: string;
    chapterName: string;
    numQuestions: number;
    choices: string[];
  }) => {
    const newChapterId = uid('ch');
    const newChapter: Chapter = {
      id: newChapterId,
      name: input.chapterName,
      choices: input.choices,
      questions: createQuestions(input.numQuestions),
      answerKey: {},
      attempts: [],
      scratchpad: '',
      updatedAt: Date.now(),
    };

    let targetSubjectId = '';
    setDb((prev) => {
      const existing = prev.subjects.find(
        (s) => s.name.toLowerCase() === input.subjectName.toLowerCase()
      );
      if (existing) {
        targetSubjectId = existing.id;
        return {
          ...prev,
          lastOpened: { subjectId: existing.id, chapterId: newChapterId, openedAt: Date.now() },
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
        name: input.subjectName,
        updatedAt: Date.now(),
        chapters: [newChapter],
      };
      return {
        ...prev,
        lastOpened: { subjectId: targetSubjectId, chapterId: newChapterId, openedAt: Date.now() },
        subjects: [newSub, ...prev.subjects],
      };
    });

    setWsTab('answer');
    setElapsedSec(0);
    setTimerRunning(false);
    setRoute({
      kind: 'workspace',
      subjectId: targetSubjectId,
      chapterId: newChapterId,
      retakeOnlyWrong: false,
    });
    showToast(`สร้าง "${input.chapterName}" (${input.numQuestions} ข้อ) แล้ว`);
  };

  const handleSyncCatalogBook = (book: CatalogBook) => {
    if (book.locked) {
      setUnlockError(null);
      setUnlockModalOpen(true);
      showToast(`"${book.title}" สงวนสิทธิ์เฉพาะระดับ ${(book.requiredTier || 'pro').toUpperCase()} — กรอกรหัสเพื่อปลดล็อก`);
      return;
    }
    const res = syncCatalogBookToLocalDB(db, book);
    setDb(res.db);
    if (res.action === 'added') {
      showToast(`เพิ่ม "${book.title}" (${res.addedChapters} บท) เข้าคลังแล้ว`);
      setRoute({ kind: 'subject', subjectId: res.subjectId });
    } else {
      showToast(
        `อัปเดต "${book.title}" เป็น v${book.version} แล้ว (เก็บคำตอบเดิมไว้ครบ)`
      );
    }
  };

  const handleExportBackup = () => {
    const json = exportDBToJson(db);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AnswerCheck-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setDb((prev) => ({ ...prev, lastBackupAt: Date.now() }));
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

  const currentSubject = useMemo(() => {
    if (route.kind === 'shell') return null;
    return db.subjects.find((s) => s.id === route.subjectId) || null;
  }, [db.subjects, route]);

  const currentChapter = useMemo(() => {
    if (route.kind !== 'workspace' || !currentSubject) return null;
    return currentSubject.chapters.find((c) => c.id === route.chapterId) || null;
  }, [currentSubject, route]);

  const totalChapterCount = useMemo(
    () => db.subjects.reduce((acc, s) => acc + s.chapters.length, 0),
    [db.subjects]
  );

  const totalMistakesCount = useMemo(() => {
    let wrong = 0;
    for (const s of db.subjects) {
      for (const c of s.chapters) {
        for (const q of c.questions) {
          if (q.grade === "wrong") wrong++;
        }
      }
    }
    return wrong;
  }, [db.subjects]);

  // ============================================================================
  // Gate States: Loading / Maintenance / Access Key Lock Screen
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

        </div>
      </div>
    );
  }

  const getSandboxStep = (): {
    step: TourStep;
    progress: string;
    stepNum: number;
    totalSteps: number;
    onNext?: () => void;
  } | null => {
    switch (sandboxPhase) {
      case 'q1':
        return {
          stepNum: 1,
          totalSteps: 8,
          progress: 'ภารกิจทดลอง • ขั้น 1/8 (บังคับลองจริง)',
          step: {
            id: 'sb-q1',
            selector: '[data-tour="ws-q1"]',
            title: 'ลองฝนคำตอบข้อที่ 1 ด้วยตัวเอง',
            description: 'ชุดข้อสอบทดลอง 5 ข้อ พร้อมเฉลยในตัว:',
            bullets: [
              'แตะ 1 ครั้งบนตัวเลข 1–5 เพื่อฝนเลือกคำตอบ',
              'แตะ 2 ครั้งเร็วๆ บนตัวเลข = ขีดฆ่าตัดช้อยส์',
            ],
            actionHint: 'แตะเลือกคำตอบข้อที่ 1 จริงๆ เพื่อไปขั้นถัดไป',
            requireAction: true,
          },
        };
      case 'q2':
        return {
          stepNum: 2,
          totalSteps: 8,
          progress: 'ภารกิจทดลอง • ขั้น 2/8 (บังคับลองจริง)',
          step: {
            id: 'sb-q2',
            selector: '[data-tour="ws-q2"]',
            title: 'เยี่ยม! ลองฝนข้อที่ 2 อีก 1 ข้อ',
            description: 'หลังฝนข้อ 2 เสร็จ ระบบจะสาธิตออโตเมชั่นทันที:',
            bullets: [
              'ระบบจะแสดงอนิเมชั่นฝนข้อ 3 → 4 → 5 ให้ดูแบบเรียลไทม์',
              'พร้อมจำลองตอบผิด 1 ข้อเพื่อให้เห็นระบบซ่อมเฉพาะข้อที่ผิด',
            ],
            actionHint: 'แตะเลือกคำตอบข้อที่ 2 เพื่อเริ่มอนิเมชั่นออโตเมชั่น',
            requireAction: true,
          },
        };
      case 'autopilot':
        return {
          stepNum: 3,
          totalSteps: 8,
          progress: 'ภารกิจทดลอง • ขั้น 3/8 (ออโตเมชั่น)',
          step: {
            id: 'sb-auto',
            selector: '[data-tour="ws-q3"]',
            title: 'กำลังจำลองการฝนข้อ 3–5 อัตโนมัติ',
            description: 'ดูอนิเมชั่นนิ้วจำลองกำลังฝนข้อที่เหลือให้ครบ 5 ข้อ...',
            actionHint: 'ระบบกำลังทำงานอัตโนมัติ โปรดรอสักครู่',
            requireAction: true,
          },
        };
      case 'grade_btn':
        return {
          stepNum: 4,
          totalSteps: 8,
          progress: 'ภารกิจทดลอง • ขั้น 4/8 (บังคับลองจริง)',
          step: {
            id: 'sb-grade-btn',
            selector: '[data-tour="ws-grade-mobile"]',
            fallbackSelector: '[data-tour="ws-grade-desktop"]',
            title: 'ครบ 5 ข้อแล้ว! กดปุ่มตรวจคำตอบเลย',
            description: 'ปุ่มตรวจวางไว้ตรงระยะนิ้วโป้ง (Thumb Zone):',
            bullets: [
              'กดได้สะดวกด้วยมือเดียวทั้งบนมือถือและแท็บเล็ต',
              'ตรวจคะแนนกับคลังเฉลยอัตโนมัติในคลิกเดียว',
            ],
            actionHint: 'แตะปุ่ม "ครบแล้ว! ตรวจเลย" เพื่อดูผลคะแนน',
            requireAction: true,
          },
        };
      case 'grade_explain':
        return {
          stepNum: 5,
          totalSteps: 8,
          progress: 'ภารกิจทดลอง • ขั้น 5/8 (ผลตรวจ & ซ่อมข้อผิด)',
          step: {
            id: 'sb-grade-explain',
            selector: '[data-tour="ws-mini-dashboard"]',
            title: 'Mini Dashboard & ระบบซ่อมเฉพาะข้อที่ผิด',
            description: 'สรุปผลการทำข้อสอบครบในหน้าเดียว:',
            bullets: [
              'แสดงคะแนน เปอร์เซ็นต์ความแม่นยำ และช่วงข้อที่ผิดบ่อยที่สุด',
              'กด "ซ่อมเฉพาะข้อที่ผิด" ได้ (ระบบจะล็อกข้อที่ถูกไว้ไม่ให้เผลอแก้)',
              'กด "ล็อกเฉลย" เพื่อป้องกันมือไปโดนแก้ไขเฉลยโดยไม่ได้ตั้งใจ',
            ],
            actionHint: 'กด "ขั้นถัดไป" เพื่อดูตัวช่วยและระบบ OMR',
          },
          onNext: () => setSandboxPhase('features_explain'),
        };
      case 'features_explain':
        return {
          stepNum: 6,
          totalSteps: 8,
          progress: 'ภารกิจทดลอง • ขั้น 6/8 (PDF / ตัวช่วย / OMR)',
          step: {
            id: 'sb-features',
            selector: '[data-tour="ws-split"]',
            fallbackSelector: '[data-tour="ws-helpers-desktop"]',
            title: 'เปิด PDF คู่กระดาษ • ตัวช่วย 6 วิชา • ปริ้น & สแกน OMR',
            description: 'เครื่องมือเสริมทั้งหมดในหน้าทำข้อสอบ:',
            bullets: [
              'เปิดโจทย์คู่ (Split-Screen): อัปโหลด PDF หรือวางลิงก์ Google Drive',
              'ตัวช่วย 6 วิชา: คณิต ฟิสิกส์ (หน่วย SI มาก่อน) เคมี 118 ธาตุ ชีวะ อังกฤษ ไทย',
              'สแกนกล้อง OMR: ต้องปริ้นกระดาษ OMR ก่อนจึงจะสแกนได้ (ไม่ต้องถ่ายตอนนี้)',
            ],
            actionHint: 'กด "ขั้นถัดไป" เพื่อไปขั้นตอนสุดท้าย: ลบข้อมูลทดลองออก',
          },
          onNext: () => {
            setRoute({ kind: 'shell' });
            setShellTab('library');
            setSandboxPhase('delete_card');
          },
        };
      case 'delete_card':
        return {
          stepNum: 7,
          totalSteps: 8,
          progress: 'ขั้นตอนสุดท้าย • 7/8 (บังคับลบข้อมูลทดลอง)',
          step: {
            id: 'sb-delete-card',
            selector: '[data-tour="demo-delete-btn"]',
            title: 'ลบข้อมูลทดลองออกจากคลังของคุณ',
            description: 'ชุดนี้เป็นข้อมูลทดลองระบบเท่านั้น:',
            bullets: [
              'แตะไอคอนถังขยะมุมขวาบนของการ์ดทดลองเพื่อลบออก',
              'คลังของคุณจะสะอาดพร้อมรับข้อสอบจริงทันที',
            ],
            actionHint: 'แตะไอคอนถังขยะบนการ์ดทดลองเพื่อเปิดหน้าต่างยืนยันลบ',
            requireAction: true,
          },
        };
      case 'delete_confirm':
        return {
          stepNum: 8,
          totalSteps: 8,
          progress: 'ขั้นตอนสุดท้าย • 8/8 (ยืนยันลบข้อมูลทดลอง)',
          step: {
            id: 'sb-delete-confirm',
            selector: '[data-tour="confirm-delete-btn"]',
            title: 'แตะ "ยืนยันลบ" เพื่อจบภารกิจ!',
            description: 'ระบบจะถามยืนยันก่อนลบทุกครั้งเพื่อความปลอดภัย:',
            bullets: [
              'แตะปุ่ม "ยืนยันลบ" สีแดงเพื่อลบข้อมูลทดลองออกถาวร',
              'เสร็จสิ้นการฝึกใช้งาน AnswerCheck ครบทุกฟังก์ชัน!',
            ],
            actionHint: 'แตะปุ่ม "ยืนยันลบ" เพื่อจบภารกิจทดลองใช้งาน',
            requireAction: true,
          },
        };
      default:
        return null;
    }
  };

  const renderTourOverlay = () => {
    const sb = getSandboxStep();
    if (sb) {
      return (
        <InteractiveTour
          open
          controlledStep={sb.step}
          controlledProgress={sb.progress}
          controlledStepNum={sb.stepNum}
          controlledTotalSteps={sb.totalSteps}
          onControlledNext={sb.onNext}
          autoPilot={autoPilotVisual}
          mandatory={!isTourSeen('sandbox_mission')}
          closeLabel="ออกและลบชุดทดลอง"
          onClose={cancelSandboxMission}
          onComplete={cancelSandboxMission}
        />
      );
    }
    if (activeContextTour) {
      const steps = CONTEXT_TOURS[activeContextTour];
      return (
        <InteractiveTour
          open
          steps={steps}
          mandatory
          secondaryAction={
            activeContextTour === 'home'
              ? {
                  label: 'เริ่มภารกิจทดลองใช้งานจริง (5 ข้อ + ออโตเมชั่น)',
                  onClick: () => {
                    markTourSeen('home');
                    startSandboxMission();
                  },
                }
              : null
          }
          onClose={() => {
            markTourSeen(activeContextTour);
            setActiveContextTour(null);
          }}
          onComplete={() => {
            const finished = activeContextTour;
            markTourSeen(finished);
            setActiveContextTour(null);
            if (finished === 'home' && !isTourSeen('sandbox_mission')) {
              startSandboxMission();
            }
          }}
        />
      );
    }
    return null;
  };

  // ============================================================================
  // Focused Exam Workspace (Full-Screen Distraction-Free Mode)
  // ============================================================================
  if (route.kind === 'workspace' && currentSubject && currentChapter) {
    return (
      <>
        {toast && (
          <div
            role="status"
            className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-lg bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] text-xs font-semibold"
          >
            {toast}
          </div>
        )}

        <WorkspaceView
          subject={currentSubject}
          chapter={currentChapter}
          retakeOnlyWrong={route.retakeOnlyWrong}
          theme={theme}
          settings={db.settings}
          automations={db.automations}
          flags={session.flags}
          wsTab={wsTab}
          setWsTab={setWsTab}
          elapsedSec={elapsedSec}
          timerRunning={timerRunning}
          onEnsureTimerStarted={() => setTimerRunning(true)}
          onToggleTimer={() => setTimerRunning((r) => !r)}
          onResetTimer={() => {
            setTimerRunning(false);
            setElapsedSec(0);
          }}
          helpersOpen={helpersOpen}
          onBack={() => setRoute({ kind: 'subject', subjectId: currentSubject.id })}
          onOpenPrint={() => setPrintOpen(true)}
          onOpenScan={() => setScanOpen(true)}
          onOpenHelpers={() => setHelpersOpen((o) => !o)}
          onUpdateChapter={(updater) => updateChapter(currentSubject.id, currentChapter.id, updater)}
          onClearRetakeFilter={() =>
            setRoute({
              kind: 'workspace',
              subjectId: currentSubject.id,
              chapterId: currentChapter.id,
              retakeOnlyWrong: false,
            })
          }
          showToast={showToast}
        />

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

        <OmrScannerModal
          open={scanOpen}
          onClose={() => setScanOpen(false)}
          answerKey={currentChapter.answerKey}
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


        {session.flags.study_helpers_enabled && (
          <StudyHelpersDrawer
            open={helpersOpen}
            onClose={() => setHelpersOpen(false)}
            flags={session.flags}
            totalQuestions={currentChapter.questions.length}
            scratchpad={currentChapter.scratchpad}
            onScratchpadChange={(val) =>
              updateChapter(currentSubject.id, currentChapter.id, (ch) => ({
                ...ch,
                scratchpad: val,
              }))
            }
            elapsedSec={elapsedSec}
            timerRunning={timerRunning}
            onToggleTimer={() => setTimerRunning((r) => !r)}
            onResetTimer={() => {
              setTimerRunning(false);
              setElapsedSec(0);
            }}
          />
        )}

        {renderTourOverlay()}
      </>
    );
  }

  // ============================================================================
  // Unified App Shell (Library / Subject Detail / Central Catalog / Settings)
  // ============================================================================
  const shellTitle =
    route.kind === 'subject' && currentSubject
      ? currentSubject.name
      : shellTab === 'home'
        ? session.siteSettings.appName
        : shellTab === 'library'
          ? 'คลังของฉัน'
          : shellTab === 'catalog'
            ? 'คลังหนังสือกลาง'
            : 'ตั้งค่า & แคช';

  const shellSubtitle =
    route.kind === 'subject' && currentSubject
      ? [currentSubject.catalogCategory, currentSubject.publisher].filter(Boolean).join(' • ') ||
        `${currentSubject.chapters.length} ชุดข้อสอบ`
      : shellTab === 'home'
        ? session.siteSettings.appTagline
        : shellTab === 'library'
          ? 'หนังสือ วิชา และสถิติการฝึกทำโจทย์ของคุณ'
          : shellTab === 'catalog'
            ? 'หนังสือมาตรฐานที่ผู้ดูแลระบบอัปเดตให้พร้อมบทเรียนและเฉลย'
            : 'ปรับแต่งหน้าตาและจัดการข้อมูลในเครื่อง';

  const headerLeading =
    route.kind === 'subject' && currentSubject ? (
      <button
        type="button"
        onClick={() => setRoute({ kind: 'shell' })}
        aria-label="ย้อนกลับไปคลังของฉัน"
        className="w-9 h-9 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#13161D] hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
      </button>
    ) : undefined;

  const headerAction =
    route.kind === 'subject' && currentSubject ? (
      <button
        type="button"
        onClick={() => {
          setCreateDefaultSubject(currentSubject.name);
          setCreateModalOpen(true);
        }}
        className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 ${theme.btn}`}
      >
        <Plus className="w-4 h-4" />
        <span>เพิ่มชุด</span>
      </button>
    ) : (
      <div className="flex items-center gap-1.5 shrink-0">
        {shellTab === 'catalog' && (
          <button
            type="button"
            onClick={fetchCatalog}
            aria-label="รีเฟรชคลังหนังสือกลาง"
            className="min-h-[38px] px-2.5 sm:px-3 rounded-xl border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${catalogLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">รีเฟรช</span>
          </button>
        )}
        {session.flags.study_helpers_enabled && (
          <button
            type="button"
            onClick={() => {
              setGlobalHelpersTab('math');
              setGlobalHelpersOpen(true);
            }}
            aria-label="เปิดตัวช่วยคำนวณและคลังสูตร"
            className="min-h-[38px] px-3 rounded-xl bg-white dark:bg-[#13161D] border border-black/[0.08] dark:border-white/[0.1] hover:border-[#2563EB] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
          >
            <Calculator className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400" />
            <span>ตัวช่วย</span>
          </button>
        )}
        <button
          type="button"
          data-tour="header-tier-btn"
          onClick={() => {
            setUnlockError(null);
            setUnlockModalOpen(true);
          }}
          className={`min-h-[38px] px-2.5 sm:px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
            session.authenticated && session.key?.tier
              ? TIER_META[session.key.tier as keyof typeof TIER_META]?.badgeClass || 'bg-indigo-50 text-indigo-700'
              : 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-600 hover:text-white'
          }`}
        >
          <KeyRound className="w-3.5 h-3.5 shrink-0" />
          <span>
            {session.authenticated && session.key?.tier
              ? (TIER_META[session.key.tier as keyof typeof TIER_META]?.shortLabel || session.key.tier.toUpperCase())
              : 'ปลดล็อก Pro'}
          </span>
        </button>
      </div>
    );

  const remoteUpdateForCurrentSubject =
    route.kind === 'subject' && currentSubject?.catalogBookId
      ? catalogBooks.find(
          (b) =>
            b.id === currentSubject.catalogBookId &&
            b.version > (currentSubject.catalogVersion ?? 0)
        ) || null
      : null;

  return (
    <>
      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] px-4 py-2 rounded-lg bg-[#18181B] dark:bg-white text-white dark:text-[#18181B] text-xs font-semibold"
        >
          {toast}
        </div>
      )}

      <input
        ref={importFileRef}
        type="file"
        accept="application/json"
        onChange={handleImportBackup}
        className="hidden"
      />

      <AppShell
        activeTab={shellTab}
        onSelectTab={(t) => {
          setShellTab(t);
          setRoute({ kind: 'shell' });
        }}
        onCenterAction={() => {
          setCreateDefaultSubject('');
          setCreateModalOpen(true);
        }}
        appName={session.siteSettings.appName}
        pageTitle={shellTitle}
        pageSubtitle={shellSubtitle}
        headerLeading={headerLeading}
        headerAction={headerAction}
        theme={theme}
        showCatalogTab={session.flags.book_catalog_enabled}
        updatesAvailableCount={updatesAvailableCount}
        mistakesCount={totalMistakesCount}
        announcement={{
          enabled: session.siteSettings.announcementEnabled,
          text: session.siteSettings.announcementText,
          tone: session.siteSettings.announcementTone,
        }}
      >
        {route.kind === 'subject' && currentSubject ? (
          <div className="space-y-4">
            {remoteUpdateForCurrentSubject && (
              <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs sm:text-sm font-semibold text-indigo-800 dark:text-indigo-200">
                  คลังหนังสือกลางมีอัปเดตใหม่ (v{remoteUpdateForCurrentSubject.version}) — อัปเดตชุดและเฉลยโดยไม่ลบคำตอบเดิมของคุณ
                </div>
                <button
                  type="button"
                  onClick={() => handleSyncCatalogBook(remoteUpdateForCurrentSubject)}
                  className="min-h-[40px] px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>อัปเดตทันที</span>
                </button>
              </div>
            )}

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
                        onClick={() => openChapterWorkspace(currentSubject.id, ch.id, false)}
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
                            openChapterWorkspace(currentSubject.id, ch.id, true);
                            showToast('เปิดโหมดซ่อมข้อผิด');
                          }}
                          className="min-h-[42px] px-3.5 rounded-lg bg-amber-50 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30 text-xs font-semibold tabular-nums"
                        >
                          ซ่อมผิด ({st.wrong})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDelete({
                            kind: 'chapter',
                            subjectId: currentSubject.id,
                            chapterId: ch.id,
                            title: ch.name,
                          })
                        }
                        aria-label={`ลบชุด ${ch.name}`}
                        className="w-10 h-10 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center justify-center shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] flex justify-end">
              <button
                type="button"
                onClick={() =>
                  setConfirmDelete({
                    kind: 'subject',
                    subjectId: currentSubject.id,
                    title: currentSubject.name,
                  })
                }
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 rounded-lg text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>ลบหนังสือ / วิชานี้ออกจากคลัง</span>
              </button>
            </div>
          </div>
        ) : shellTab === 'home' ? (
          <HomeView
            db={db}
            catalogBooks={catalogBooks}
            showCatalog={session.flags.book_catalog_enabled}
            theme={theme}
            onOpenChapter={(subId, chId) => openChapterWorkspace(subId, chId, false)}
            onStartRetakeChapter={(subId, chId) => {
              updateChapter(subId, chId, (c) => prepareChapterReset(c, 'retake'));
              openChapterWorkspace(subId, chId, true);
              showToast('เปิดโหมดซ่อมข้อผิด');
            }}
            onOpenQuickAction={() => {
              setCreateDefaultSubject('');
              setCreateModalOpen(true);
            }}
            onOpenGuide={() => setGuideOpen(true)}
            onStartTour={startSandboxMission}
            onLoadSampleChapter={handleLoadSampleChapter}
            onGoToLibrary={() => setShellTab('library')}
            onGoToCatalog={() => setShellTab('catalog')}
            universalTemplates={universalTemplates}
            onPrintUniversalTemplate={(tpl) => setUniversalPrintState({ config: universalTemplateToSheetConfig(tpl), customizable: false })}
            onOpenHelpers={
              session.flags.study_helpers_enabled
                ? (t) => {
                    setGlobalHelpersTab(t || 'math');
                    setGlobalHelpersOpen(true);
                  }
                : undefined
            }
            onOpenCustomUniversalPrint={() => setUniversalPrintState({ config: { subjectName: 'กระดาษคำตอบกลาง 30 ข้อ', chapterName: 'ใช้ได้กับข้อสอบทุกวิชา', numQuestions: 30, choices: ['1', '2', '3', '4', '5'] }, customizable: true })}
            onSyncBook={handleSyncCatalogBook}
          />
        ) : shellTab === 'library' ? (
          <LibraryView
            db={db}
            catalogBooks={catalogBooks}
            showCatalogShortcut={session.flags.book_catalog_enabled}
            theme={theme}
            onOpenSubject={(id) => setRoute({ kind: 'subject', subjectId: id })}
            onOpenChapter={(subId, chId) => openChapterWorkspace(subId, chId, false)}
            onStartRetakeChapter={(subId, chId) => {
              updateChapter(subId, chId, (c) => prepareChapterReset(c, 'retake'));
              openChapterWorkspace(subId, chId, true);
              showToast('เปิดโหมดซ่อมข้อผิด');
            }}
            onOpenCreate={() => {
              setCreateDefaultSubject('');
              setCreateModalOpen(true);
            }}
            onGoToCatalog={() => setShellTab('catalog')}
            onSyncBook={handleSyncCatalogBook}
            onDeleteSubject={(subId) => {
              const target = db.subjects.find((s) => s.id === subId);
              if (target) {
                setConfirmDelete({ kind: 'subject', subjectId: subId, title: target.name });
              }
            }}
          />
        ) : shellTab === 'catalog' ? (
          <CatalogView
            books={catalogBooks}
            loading={catalogLoading}
            localSubjects={db.subjects}
            theme={theme}
            onSyncBook={handleSyncCatalogBook}
            onOpenLocalSubject={(subId) => {
              setShellTab('library');
              setRoute({ kind: 'subject', subjectId: subId });
            }}
          />
        ) : (
          <SettingsView
            settings={db.settings}
            automations={db.automations}
            onChangeSettings={(patch) =>
              setDb((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }))
            }
            onChangeAutomations={(patch) =>
              setDb((prev) => ({ ...prev, automations: { ...prev.automations, ...patch } }))
            }
            keyInfo={session.key}
            subjectCount={db.subjects.length}
            chapterCount={totalChapterCount}
            needsBackupReminder={analyticsSummary.needsBackupReminder}
            lastBackupAt={db.lastBackupAt}
            onExportBackup={handleExportBackup}
            onTriggerImport={() => importFileRef.current?.click()}
            onOpenGuide={() => setGuideOpen(true)}
            onStartSandboxMission={startSandboxMission}
            onResetAllTours={() => {
              resetAllTours();
              setShellTab('home');
              setRoute({ kind: 'shell' });
              showToast('รีเซ็ตคำแนะนำทุกหน้าแล้ว ระบบจะเริ่มสอนใหม่อีกครั้ง');
            }}
            onLogout={handleLogout}
          />
        )}
      </AppShell>

      <StudyHelpersDrawer
        open={globalHelpersOpen}
        fullScreen
        initialTab={globalHelpersTab}
        onClose={() => setGlobalHelpersOpen(false)}
        flags={session.flags}
        totalQuestions={50}
        scratchpad={globalScratchpad}
        onScratchpadChange={setGlobalScratchpad}
        elapsedSec={0}
        timerRunning={false}
        onToggleTimer={() => {}}
        onResetTimer={() => {}}
      />

      {renderTourOverlay()}

      <GuideModal
        open={guideOpen}
        onClose={() => setGuideOpen(false)}
        theme={theme}
        onLoadSampleChapter={handleLoadSampleChapter}
      />

      {universalPrintState && (
        <OmrPrintModal
          open
          onClose={() => setUniversalPrintState(null)}
          config={universalPrintState.config}
          customizable={universalPrintState.customizable}
        />
      )}

      <CreateSheetModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        existingSubjects={db.subjects}
        defaultSubjectName={createDefaultSubject}
        omrScannerEnabled={session.flags.omr_scanner_enabled}
        theme={theme}
        onCreate={handleCreateCustomChapter}
        universalTemplates={universalTemplates}
        onPrintUniversalTemplate={(tpl) => setUniversalPrintState({ config: universalTemplateToSheetConfig(tpl), customizable: false })}
        onQuickScanChapter={(subId, chId, hasKey) => {
          openChapterWorkspace(subId, chId, false);
          if (hasKey) {
            setScanOpen(true);
          } else {
            setWsTab('grade');
            showToast('กรุณาตั้งเฉลยล่วงหน้าก่อนสแกน OMR');
          }
        }}
      />
      {unlockModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ปลดล็อกสิทธิ์ด้วยรหัส Access Key"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUnlockModalOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/55 flex items-end sm:items-center justify-center sm:p-4"
        >
          <div className="bg-white dark:bg-[#161920] border-t sm:border border-[#E5E5E0] dark:border-[#262B36] rounded-t-2xl sm:rounded-2xl w-full max-w-md p-5 sm:p-6 space-y-5 shadow-2xl pb-safe">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <BrandLogo size={32} />
                  <h2 className="text-base font-bold">
                    {session.authenticated ? 'สถานะสิทธิ์ปัจจุบัน' : 'ปลดล็อกคลังพิเศษ & ฟีเจอร์ Pro'}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  ใช้งานฟรีได้ทุกฟังก์ชันหลัก หรือกรอกรหัส Access Key เพื่อปลดล็อกหนังสือพิเศษ เช่น TGAT 2 เล่มสีขาว
                </p>
              </div>
              <button
                type="button"
                onClick={() => setUnlockModalOpen(false)}
                aria-label="ปิดหน้าต่างปลดล็อก"
                className="w-9 h-9 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500 shrink-0"
              >
                <span className="text-lg leading-none">×</span>
              </button>
            </div>

            {session.authenticated && session.key && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 space-y-1 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-emerald-800 dark:text-emerald-200">
                    เปิดใช้งานสิทธิ์ {session.key.tier.toUpperCase()} อยู่
                  </span>
                  <span className="font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                    {session.key.codePreview}
                  </span>
                </div>
                {session.key.label && (
                  <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
                    {session.key.label}
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleUnlock} className="space-y-3.5">
              <div>
                <label
                  htmlFor="unlock-key-modal-input"
                  className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  {session.authenticated ? 'เปลี่ยนรหัส Access Key ใหม่' : 'กรอกรหัส Access Key (Standard / Pro / Beta / Admin)'}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="unlock-key-modal-input"
                    type="text"
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value.toUpperCase())}
                    placeholder="PRO-XXXX-XXXX"
                    autoComplete="off"
                    autoCapitalize="characters"
                    required
                    className="w-full min-h-[46px] pl-10 pr-4 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] font-mono text-base font-semibold tracking-wider focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {unlockError && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{unlockError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={unlocking}
                className={`w-full min-h-[46px] rounded-xl font-semibold text-sm transition-colors disabled:opacity-60 ${theme.btn}`}
              >
                {unlocking ? 'กำลังตรวจสอบรหัส...' : 'ยืนยันปลดล็อกสิทธิ์'}
              </button>
            </form>

            {session.siteSettings.contactLabel && (
              <div className="pt-3 border-t border-[#E5E5E0] dark:border-[#262B36] text-center">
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
                  <p className="text-xs text-slate-500">{session.siteSettings.contactLabel}</p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="ยืนยันการลบ"
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] rounded-2xl w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="space-y-1.5">
              <h3 className="text-base font-bold">
                {confirmDelete.kind === 'subject' ? 'ยืนยันการลบวิชานี้?' : 'ยืนยันการลบชุดนี้?'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                คุณแน่ใจหรือไม่ที่จะลบ <strong>&ldquo;{confirmDelete.title}&rdquo;</strong>{' '}
                ออกจากคลัง ข้อมูลคำตอบและประวัติคะแนนของรายการนี้จะถูกลบออกจากเครื่อง
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="min-h-[40px] px-4 rounded-xl border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] text-xs font-semibold"
              >
                ยกเลิก
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirmDelete.kind === 'subject') {
                    setDb((prev) => ({
                      ...prev,
                      subjects: prev.subjects.filter((s) => s.id !== confirmDelete.subjectId),
                    }));
                    if (route.kind === 'subject' && route.subjectId === confirmDelete.subjectId) {
                      setRoute({ kind: 'shell' });
                    }
                    showToast(`ลบ "${confirmDelete.title}" ออกจากคลังแล้ว`);
                  } else if (confirmDelete.chapterId) {
                    setDb((prev) => ({
                      ...prev,
                      subjects: prev.subjects.map((s) =>
                        s.id === confirmDelete.subjectId
                          ? { ...s, chapters: s.chapters.filter((c) => c.id !== confirmDelete.chapterId) }
                          : s
                      ),
                    }));
                    showToast(`ลบชุด "${confirmDelete.title}" แล้ว`);
                  }
                  setConfirmDelete(null);
                }}
                data-tour="confirm-delete-btn"
                className="min-h-[40px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
              >
                ยืนยันลบ
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
