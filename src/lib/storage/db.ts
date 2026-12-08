import type {
  AttemptRecord,
  Chapter,
  GradeMark,
  QuestionItem,
  StudentLocalDB,
  Subject,
} from '@/types/domain';

const IDB_NAME = 'answercheck_local_v1';
const IDB_STORE = 'state';
const IDB_KEY = 'root';
const LS_FALLBACK_KEY = 'answercheck_local_cache_v1';
const LEGACY_EXAMPLE_KEY = 'thai_answer_sheet_pro_v2';
const DEVICE_ID_KEY = 'answercheck_device_id_v1';

export const CHOICE_PRESETS = {
  th4: { label: 'ก ข ค ง', choices: ['ก', 'ข', 'ค', 'ง'] },
  th5: { label: 'ก ข ค ง จ', choices: ['ก', 'ข', 'ค', 'ง', 'จ'] },
  en4: { label: 'A B C D', choices: ['A', 'B', 'C', 'D'] },
  en5: { label: 'A B C D E', choices: ['A', 'B', 'C', 'D', 'E'] },
  num4: { label: '1 2 3 4', choices: ['1', '2', '3', '4'] },
  custom: { label: 'กำหนดเอง...', choices: ['ถูก', 'ผิด'] },
} as const;

export const DEFAULT_AUTOMATIONS = {
  autoAdvance: true,
  autoStartTimer: true,
  keyboardShortcuts: true,
  autoSyncCatalog: true,
  dailyGoalQuestions: 30,
} as const;

export function createEmptyDB(): StudentLocalDB {
  return {
    version: 1,
    settings: {
      darkMode: true,
      accent: 'indigo',
      bubbleSize: 'md',
      twoColumns: false,
    },
    automations: { ...DEFAULT_AUTOMATIONS },
    subjects: [],
  };
}

export function createSamplePracticeSubject() {
  const choices = ['ก', 'ข', 'ค', 'ง'];
  const answerKey: Record<number, string> = {
    1: 'ข', 2: 'ก', 3: 'ค', 4: 'ง', 5: 'ข',
    6: 'ก', 7: 'ง', 8: 'ค', 9: 'ข', 10: 'ก',
  };
  const qs = createQuestions(10);
  qs[0].answer = 'ข';
  qs[1].answer = 'ค'; // intentionally wrong so student can test Retake right away!
  qs[1].flagged = true;
  qs[2].answer = 'ค';
  const graded = applyAnswerKeyGrading(qs, answerKey);

  return {
    id: uid('sub'),
    name: 'ชุดทดลองใช้งาน AnswerCheck (ตัวอย่าง)',
    catalogCategory: 'คู่มือทดลองระบบ',
    coverAccent: 'emerald' as const,
    updatedAt: Date.now(),
    chapters: [
      {
        id: uid('ch'),
        name: 'บททดลอง 10 ข้อ (มีเฉลยพร้อมทดสอบสแกน OMR & ซ่อมข้อผิด)',
        choices,
        questions: graded,
        answerKey,
        attempts: [],
        scratchpad: ["พื้นที่จดสูตรและทดเลขประจำบท:", "- กดปุ่ม ปริ้น OMR ด้านบนเพื่อดูตัวอย่างกระดาษ A4", "- กดปุ่ม สแกน OMR -> ทดลองกระดาษตัวอย่าง ได้ทันที!"].join("\n"),
        updatedAt: Date.now(),
      },
    ],
  };
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return 'server';
  let id = window.localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `dev_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export function createQuestions(count: number, startNum = 1): QuestionItem[] {
  return Array.from({ length: count }, (_, idx) => ({
    num: startNum + idx,
    answer: null,
    grade: null,
    eliminated: [],
    flagged: false,
  }));
}

/**
 * Applies the saved chapter Answer Key automatically to all questions.
 * - If a question has both an answer and a saved key, sets grade = 'correct' | 'wrong'.
 * - If a question is unanswered, sets grade = null (preserves unanswered state).
 */
export function applyAnswerKeyGrading(
  questions: QuestionItem[],
  answerKey: Record<number, string>
): QuestionItem[] {
  return questions.map((q) => {
    const expected = answerKey[q.num];
    if (!expected) return q;
    if (!q.answer) return { ...q, grade: null };
    return {
      ...q,
      grade: q.answer === expected ? 'correct' : 'wrong',
    };
  });
}

export function getChapterStats(chapter: Chapter) {
  const total = chapter.questions.length;
  let answered = 0;
  let correct = 0;
  let wrong = 0;
  let flagged = 0;
  for (const q of chapter.questions) {
    if (q.answer) answered++;
    if (q.grade === 'correct') correct++;
    else if (q.grade === 'wrong') wrong++;
    if (q.flagged) flagged++;
  }
  const keyCount = Object.keys(chapter.answerKey || {}).length;
  const graded = correct + wrong;
  const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : null;
  return { total, answered, correct, wrong, flagged, graded, accuracy, keyCount };
}

export function getSubjectStats(subject: Subject) {
  let chapters = subject.chapters.length;
  let total = 0;
  let answered = 0;
  let correct = 0;
  let wrong = 0;
  for (const ch of subject.chapters) {
    const s = getChapterStats(ch);
    total += s.total;
    answered += s.answered;
    correct += s.correct;
    wrong += s.wrong;
  }
  const graded = correct + wrong;
  const accuracy = graded > 0 ? Math.round((correct / graded) * 100) : null;
  return { chapters, total, answered, correct, wrong, graded, accuracy };
}

/**
 * Resets answers for a new attempt while preserving the saved Answer Key & history!
 * mode = 'full': clears all answers & grades
 * mode = 'retake': clears only currently wrong questions
 */
export function prepareChapterReset(
  chapter: Chapter,
  mode: 'full' | 'retake'
): Chapter {
  const updatedQuestions = chapter.questions.map((q) => {
    if (mode === 'retake' && q.grade !== 'wrong') {
      return q;
    }
    return {
      ...q,
      answer: null,
      grade: null as GradeMark,
      eliminated: [],
    };
  });
  return {
    ...chapter,
    questions: updatedQuestions,
    updatedAt: Date.now(),
  };
}

export function recordChapterAttempt(
  chapter: Chapter,
  input: Omit<AttemptRecord, 'id' | 'createdAt'>
): Chapter {
  const record: AttemptRecord = {
    id: uid('att'),
    createdAt: new Date().toISOString(),
    ...input,
  };
  return {
    ...chapter,
    attempts: [record, ...(chapter.attempts || [])].slice(0, 50),
    updatedAt: Date.now(),
  };
}

// ============================================================================
// IndexedDB + localStorage persistence
// ============================================================================

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function normalizeDB(raw: unknown): StudentLocalDB {
  const base = createEmptyDB();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<StudentLocalDB>;
  if (obj.settings) {
    base.settings = { ...base.settings, ...obj.settings };
  }
  if (obj.automations) {
    base.automations = { ...base.automations, ...obj.automations };
  }
  if (typeof obj.lastBackupAt === 'number') {
    base.lastBackupAt = obj.lastBackupAt;
  }
  if (obj.lastOpened && obj.lastOpened.subjectId && obj.lastOpened.chapterId) {
    base.lastOpened = obj.lastOpened;
  }
  if (Array.isArray(obj.subjects)) {
    base.subjects = obj.subjects.map((sub) => ({
      id: sub.id || uid('sub'),
      name: String(sub.name || 'ไม่ระบุวิชา'),
      updatedAt: Number(sub.updatedAt || Date.now()),
      catalogBookId: sub.catalogBookId,
      catalogVersion: typeof sub.catalogVersion === 'number' ? sub.catalogVersion : undefined,
      catalogCategory: sub.catalogCategory,
      publisher: sub.publisher,
      coverAccent: sub.coverAccent,
      chapters: Array.isArray(sub.chapters)
        ? sub.chapters.map((ch) => ({
            id: ch.id || uid('ch'),
            name: String(ch.name || 'ไม่ระบุบท'),
            choices: Array.isArray(ch.choices) && ch.choices.length >= 2 ? ch.choices : ['ก', 'ข', 'ค', 'ง'],
            questions: Array.isArray(ch.questions)
              ? ch.questions.map((q, idx) => ({
                  num: Number(q.num || idx + 1),
                  answer: q.answer ?? null,
                  grade: q.grade === 'correct' || q.grade === 'wrong' ? q.grade : null,
                  eliminated: Array.isArray(q.eliminated) ? q.eliminated : [],
                  flagged: Boolean(q.flagged),
                }))
              : [],
            answerKey: ch.answerKey && typeof ch.answerKey === 'object' ? ch.answerKey : {},
            attempts: Array.isArray(ch.attempts) ? ch.attempts : [],
            scratchpad: typeof ch.scratchpad === 'string' ? ch.scratchpad : '',
            catalogChapterId: ch.catalogChapterId,
            updatedAt: Number(ch.updatedAt || Date.now()),
          }))
        : [],
    }));
  }
  return base;
}

export async function loadLocalDB(): Promise<StudentLocalDB> {
  if (typeof window === 'undefined') return createEmptyDB();

  // 1. Try IndexedDB first
  const idb = await openIdb();
  if (idb) {
    const fromIdb = await new Promise<unknown>((resolve) => {
      try {
        const tx = idb.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(IDB_KEY);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    if (fromIdb) return normalizeDB(fromIdb);
  }

  // 2. Fallback to localStorage
  try {
    const ls = window.localStorage.getItem(LS_FALLBACK_KEY);
    if (ls) return normalizeDB(JSON.parse(ls));
  } catch {
    // ignore
  }

  // 3. Auto-import legacy example.html cache if present!
  try {
    const legacy = window.localStorage.getItem(LEGACY_EXAMPLE_KEY);
    if (legacy) {
      const migrated = normalizeDB(JSON.parse(legacy));
      await saveLocalDB(migrated);
      return migrated;
    }
  } catch {
    // ignore
  }

  return createEmptyDB();
}

export async function saveLocalDB(db: StudentLocalDB): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(db));
  } catch {
    // Quota exceeded on localStorage; IndexedDB handles larger payloads
  }

  const idb = await openIdb();
  if (idb) {
    await new Promise<void>((resolve) => {
      try {
        const tx = idb.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put(db, IDB_KEY);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      } catch {
        resolve();
      }
    });
  }
}

export function exportDBToJson(db: StudentLocalDB): string {
  return JSON.stringify(
    {
      exportedBy: 'AnswerCheck',
      exportedAt: new Date().toISOString(),
      data: db,
    },
    null,
    2
  );
}

export function importDBFromJson(rawText: string): StudentLocalDB {
  const parsed = JSON.parse(rawText);
  const payload = parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
  return normalizeDB(payload);
}
