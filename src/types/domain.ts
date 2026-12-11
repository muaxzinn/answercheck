// ============================================================================
// AnswerCheck — Shared Domain Types
// ============================================================================

export type AccentThemeKey = 'indigo' | 'emerald' | 'sky' | 'rose' | 'amber';

export type ChoicePresetKey = 'th4' | 'th5' | 'en4' | 'en5' | 'num4' | 'custom';

export type GradeMark = 'correct' | 'wrong' | null;

export type OfficialSourceType =
  | 'official_pdf'
  | 'official_portal'
  | 'official_blueprint'
  | 'official_online_test'
  | 'community_book';

export interface UserStudyAttachment {
  kind: 'local_file' | 'external_link';
  name: string;
  url?: string;
  embedUrl?: string;
  mimeType?: string;
  blobId?: string;
  provider?: 'gdrive' | 'dropbox' | 'pdf' | 'web' | 'local';
  updatedAt: number;
}

export interface QuestionItem {
  num: number;
  answer: string | null;
  grade: GradeMark;
  eliminated: string[];
  flagged: boolean;
}

export interface AttemptRecord {
  id: string;
  createdAt: string;
  mode: 'full' | 'retake';
  source: 'digital' | 'omr';
  score: number;
  total: number;
  durationSec: number;
}

export interface Chapter {
  id: string;
  name: string;
  choices: string[];
  questions: QuestionItem[];
  /** Saved Answer Key (question number -> correct choice label), set once & reused on every retake */
  answerKey: Record<number, string>;
  /** User-toggled lock to prevent accidental edits to personal answer keys */
  answerKeyLocked?: boolean;
  /** Question numbers whose answer key came from the Official Central Catalog (permanently read-only) */
  officialKeyNums?: number[];
  attempts: AttemptRecord[];
  scratchpad: string;
  updatedAt: number;
  /** Linked Central Catalog chapter ID if imported from shared book catalog */
  catalogChapterId?: string;
  /** Official agency link metadata (points out to official site, never auto-loads copyrighted PDF) */
  sourceUrl?: string;
  sourceType?: OfficialSourceType;
  sourceLabel?: string;
  /** User-uploaded private exam PDF/image (IndexedDB blob) or external link (Google Drive/PDF) for Split-Screen */
  attachment?: UserStudyAttachment;
}

export interface Subject {
  id: string;
  name: string;
  updatedAt: number;
  chapters: Chapter[];
  /** Linked Central Catalog book metadata (enables non-destructive updates from Admin) */
  catalogBookId?: string;
  catalogVersion?: number;
  catalogCategory?: string;
  publisher?: string;
  coverAccent?: AccentThemeKey;
  sourceUrl?: string;
  sourceType?: OfficialSourceType;
  sourceLabel?: string;
}

export type ColumnFlowMode = 'col_ltr' | 'col_rtl' | 'row';

export interface StudentAppearanceSettings {
  darkMode: boolean;
  accent: AccentThemeKey;
  bubbleSize: 'md' | 'lg';
  twoColumns: boolean;
  columnFlow?: ColumnFlowMode;
}

export interface StudentAutomationSettings {
  /** Automatically advance & scroll to the next unanswered question after tapping a bubble */
  autoAdvance: boolean;
  /** Automatically start the exam timer on the first answered bubble */
  autoStartTimer: boolean;
  /** Enable keyboard shortcuts (1-5 / A-E, F to flag, Arrows to navigate) on tablet/desktop */
  keyboardShortcuts: boolean;
  /** Automatically sync updated chapters & official keys from Central Book Catalog */
  autoSyncCatalog: boolean;
  /** Daily target number of questions to practice */
  dailyGoalQuestions: number;
}

export interface StudentLocalDB {
  version: number;
  settings: StudentAppearanceSettings;
  automations: StudentAutomationSettings;
  subjects: Subject[];
  lastBackupAt?: number;
  /** Tracks last opened chapter for zero-friction "Continue Studying" hero card */
  lastOpened?: {
    subjectId: string;
    chapterId: string;
    openedAt: number;
  };
}

// ============================================================================
// Central Book Catalog (Server-side D1, managed by Admin, read by Students)
// ============================================================================

export interface CatalogChapter {
  id: string;
  bookId: string;
  sortOrder: number;
  title: string;
  numQuestions: number;
  choices: string[];
  answerKey: Record<number, string>;
  sourceUrl?: string;
  sourceType?: OfficialSourceType;
  sourceLabel?: string;
  updatedAt: string;
}

export interface CatalogBook {
  id: string;
  title: string;
  subjectCategory: string;
  publisher: string;
  edition: string;
  description: string;
  coverAccent: AccentThemeKey;
  sourceUrl?: string;
  sourceType?: OfficialSourceType;
  sourceLabel?: string;
  version: number;
  published: boolean;
  requiredTier?: CatalogRequiredTier;
  /** True when returned by /api/catalog for a user whose tier is below requiredTier */
  locked?: boolean;
  createdAt: string;
  updatedAt: string;
  chapters: CatalogChapter[];
}

// ============================================================================
// Hybrid Access Keys & Admin Types (Server-side D1)
// ============================================================================

export type AccessKeyMode = 'single' | 'multi' | 'unlimited';
export type AccessKeyTier = 'standard' | 'pro' | 'beta' | 'admin';
export type CatalogRequiredTier = 'free' | AccessKeyTier;
export type AccessKeyExpiryMode = 'lifetime' | 'fixed_date' | 'from_activation';
export type AccessKeyStatus = 'active' | 'revoked';

export interface AccessKeyRecord {
  id: string;
  code_hash: string;
  code_preview: string;
  label: string;
  mode: AccessKeyMode;
  max_devices: number;
  tier: AccessKeyTier;
  expiry_mode: AccessKeyExpiryMode;
  duration_days: number | null;
  expires_at: string | null;
  status: AccessKeyStatus;
  created_at: string;
  updated_at: string;
  active_devices?: number;
}

export interface KeyActivationRecord {
  id: string;
  key_id: string;
  device_id_hash: string;
  device_label: string;
  activated_at: string;
  last_seen_at: string;
  status: 'active' | 'reset';
}

export interface AuditLogRecord {
  id: string;
  event_type: string;
  actor: string;
  target_id: string | null;
  ip_hash: string | null;
  detail_json: string | null;
  created_at: string;
}

// ============================================================================
// Feature Flags (Cloudflare Flagship + Admin Override)
// ============================================================================

export interface FeatureFlags {
  book_catalog_enabled: boolean;
  omr_scanner_enabled: boolean;
  omr_print_enabled: boolean;
  study_helpers_enabled: boolean;
  study_calculator_enabled: boolean;
  study_scratchpad_enabled: boolean;
  study_timer_enabled: boolean;
  answer_key_auto_grade: boolean;
  pdf_export_enabled: boolean;
  maintenance_mode: boolean;
}

export type FeatureFlagKey = keyof FeatureFlags;

export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  book_catalog_enabled: true,
  omr_scanner_enabled: true,
  omr_print_enabled: true,
  study_helpers_enabled: true,
  study_calculator_enabled: true,
  study_scratchpad_enabled: true,
  study_timer_enabled: true,
  answer_key_auto_grade: true,
  pdf_export_enabled: true,
  maintenance_mode: false,
};

// ============================================================================
// Site & Branding Settings (Admin Editable)
// ============================================================================

export interface SiteSettings {
  appName: string;
  appTagline: string;
  announcementEnabled: boolean;
  announcementText: string;
  announcementTone: 'info' | 'success' | 'warning';
  lockScreenTitle: string;
  lockScreenSubtitle: string;
  contactLabel: string;
  contactUrl: string;
  defaultAccent: AccentThemeKey;
  defaultDarkMode: boolean;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  appName: 'AnswerCheck',
  appTagline: 'กระดาษคำตอบไฮบริด • คลังหนังสือกลาง • สแกน OMR',
  announcementEnabled: false,
  announcementText: '',
  announcementTone: 'info',
  lockScreenTitle: 'เข้าสู่ระบบ AnswerCheck',
  lockScreenSubtitle: 'กรอกรหัสการเข้าใช้งานเพื่อปลดล็อกกระดาษคำตอบ คลังหนังสือกลาง และสแกน OMR',
  contactLabel: 'ยังไม่มีรหัสเข้าใช้งาน? ติดต่อผู้ดูแลระบบ',
  contactUrl: '',
  defaultAccent: 'indigo',
  defaultDarkMode: true,
};

export interface SessionPayload {
  role: 'student' | 'admin';
  keyId?: string;
  deviceIdHash?: string;
  tier?: AccessKeyTier;
  mode?: AccessKeyMode;
  iat: number;
  exp: number;
}

// ============================================================================
// User Reports & Official Answer Key Errata (Student -> Admin)
// ============================================================================

export type UserReportKind = 'key_errata' | 'feedback' | 'bug' | 'book_request';
export type UserReportStatus = 'open' | 'resolved' | 'dismissed';

export interface UserReportRecord {
  id: string;
  kind: UserReportKind;
  status: UserReportStatus;
  subjectTitle: string;
  chapterTitle: string;
  catalogBookId: string | null;
  catalogChapterId: string | null;
  questionNum: number | null;
  currentAnswer: string;
  suggestedAnswer: string;
  message: string;
  contactInfo: string;
  reporterKeyLabel: string;
  adminNote: string;
  createdAt: string;
  updatedAt: string;
}
