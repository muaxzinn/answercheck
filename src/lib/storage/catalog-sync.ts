import type { CatalogBook, Chapter, StudentLocalDB, Subject } from '@/types/domain';
import { applyAnswerKeyGrading, createQuestions, uid } from './db';

/**
 * Parses flexible bulk answer keys typed or pasted by Admin or Student.
 * Supports:
 *  - Space/comma/newline separated: "ก ข ค ง ก"
 *  - Numbered pairs: "1:ก 2:ข 3.ค 4)ง"
 *  - Compact single-char strings: "ABCDABCD" or "กขคงกขคง"
 */
export function parseBulkAnswerKey(
  raw: string,
  choices: string[],
  numQuestions: number
): Record<number, string> {
  const result: Record<number, string> = {};
  const trimmed = raw.trim();
  if (!trimmed || !choices.length) return result;

  const choiceLookup = new Map<string, string>();
  for (const c of choices) {
    choiceLookup.set(c.toUpperCase(), c);
    choiceLookup.set(c, c);
  }

  // 1. Verbose Thai textbook pattern e.g. "ข้อ 1 ตอบ ข เพราะ...", "2. เฉลย (ค)"
  const verboseRegex = /(?:ข้อ(?:ที่)?[ \t]*)?(\d{1,3})(?:[ \t]*[:.)\-=][ \t]*|[ \t]+)(?:(?:ตอบ|เฉลย)[ \t]*)?\(?[ \t]*([^\s,;)\].]+)/gi;
  const verboseMatches: Array<{ qNum: number; choice: string }> = [];
  for (const m of trimmed.matchAll(verboseRegex)) {
    const qNum = Number(m[1]);
    const tok = m[2].replace(/[.)\]]+$/, "");
    const matched = choiceLookup.get(tok.toUpperCase()) ?? choiceLookup.get(tok);
    if (qNum >= 1 && qNum <= numQuestions && matched) {
      verboseMatches.push({ qNum, choice: matched });
    }
  }
  if (verboseMatches.length >= 2) {
    for (const item of verboseMatches) {
      result[item.qNum] = item.choice;
    }
    return result;
  }

  // Space / comma / newline separated tokens
  const tokens = trimmed.split(/[\s,;|/]+/).filter(Boolean);
  if (tokens.length > 1) {
    let idx = 1;
    for (const tok of tokens) {
      if (idx > numQuestions) break;
      const matched = choiceLookup.get(tok.toUpperCase()) ?? choiceLookup.get(tok);
      if (matched) {
        result[idx] = matched;
        idx++;
      }
    }
    return result;
  }

  // Compact string without spaces (e.g., "ABCDABCD" or "กขคง") when choices are 1 char each
  const singleCharChoices = choices.every((c) => [...c].length === 1);
  if (singleCharChoices) {
    let idx = 1;
    for (const ch of [...trimmed]) {
      if (idx > numQuestions) break;
      const matched = choiceLookup.get(ch.toUpperCase()) ?? choiceLookup.get(ch);
      if (matched) {
        result[idx] = matched;
        idx++;
      }
    }
  }

  return result;
}

export function formatAnswerKeyAsText(
  answerKey: Record<number, string>,
  numQuestions: number
): string {
  const parts: string[] = [];
  for (let i = 1; i <= numQuestions; i++) {
    if (answerKey[i]) {
      parts.push(`${i}:${answerKey[i]}`);
    }
  }
  return parts.join(' ');
}

export interface SyncBookResult {
  db: StudentLocalDB;
  subjectId: string;
  action: 'added' | 'updated';
  addedChapters: number;
  updatedChapters: number;
}

/**
 * Imports a Central Catalog book into the student's local browser cache, OR
 * non-destructively merges updates from a newer Admin version without losing any student answers,
 * flags, eliminations, scratchpad notes, or attempt history!
 */
export function syncCatalogBookToLocalDB(
  db: StudentLocalDB,
  book: CatalogBook
): SyncBookResult {
  const now = Date.now();
  const existingSub = db.subjects.find((s) => s.catalogBookId === book.id);

  if (!existingSub) {
    const subjectId = uid('sub');
    const chapters: Chapter[] = book.chapters.map((cch) => ({
      id: uid('ch'),
      catalogChapterId: cch.id,
      name: cch.title,
      choices: [...cch.choices],
      questions: createQuestions(cch.numQuestions),
      answerKey: { ...cch.answerKey },
      officialKeyNums: Object.keys(cch.answerKey).map(Number),
      attempts: [],
      scratchpad: '',
      sourceUrl: cch.sourceUrl || book.sourceUrl || '',
      sourceType: cch.sourceType || book.sourceType,
      sourceLabel: cch.sourceLabel || book.sourceLabel || '',
      updatedAt: now,
    }));

    const newSubject: Subject = {
      id: subjectId,
      name: book.title,
      catalogBookId: book.id,
      catalogVersion: book.version,
      catalogCategory: book.subjectCategory,
      publisher: book.publisher,
      coverAccent: book.coverAccent,
      sourceUrl: book.sourceUrl || '',
      sourceType: book.sourceType,
      sourceLabel: book.sourceLabel || '',
      updatedAt: now,
      chapters,
    };

    return {
      db: {
        ...db,
        subjects: [newSubject, ...db.subjects],
      },
      subjectId,
      action: 'added',
      addedChapters: chapters.length,
      updatedChapters: 0,
    };
  }

  // Non-destructive update of existing linked subject
  let addedChapters = 0;
  let updatedChapters = 0;

  const existingByCatalogId = new Map<string, Chapter>();
  for (const ch of existingSub.chapters) {
    if (ch.catalogChapterId) existingByCatalogId.set(ch.catalogChapterId, ch);
  }

  const mergedCatalogChapters: Chapter[] = book.chapters.map((cch) => {
    const local = existingByCatalogId.get(cch.id);
    if (!local) {
      addedChapters++;
      return {
        id: uid('ch'),
        catalogChapterId: cch.id,
        name: cch.title,
        choices: [...cch.choices],
        questions: createQuestions(cch.numQuestions),
        answerKey: { ...cch.answerKey },
        officialKeyNums: Object.keys(cch.answerKey).map(Number),
        attempts: [],
        scratchpad: '',
        sourceUrl: cch.sourceUrl || book.sourceUrl || '',
        sourceType: cch.sourceType || book.sourceType,
        sourceLabel: cch.sourceLabel || book.sourceLabel || '',
        updatedAt: now,
      };
    }

    updatedChapters++;
    // Resize question list without losing existing student answers
    const nextQuestions = Array.from({ length: cch.numQuestions }, (_, idx) => {
      const qNum = idx + 1;
      const prev = local.questions.find((q) => q.num === qNum);
      if (prev) return { ...prev };
      return { num: qNum, answer: null, grade: null, eliminated: [], flagged: false };
    });

    // Merge official answer key from Admin on top of local key (Admin errata updates win!)
    const mergedKey: Record<number, string> = {
      ...local.answerKey,
      ...cch.answerKey,
    };

    // Re-apply auto-grading if there is any answer key
    const regraded =
      Object.keys(mergedKey).length > 0
        ? applyAnswerKeyGrading(nextQuestions, mergedKey)
        : nextQuestions;

    return {
      ...local,
      name: cch.title,
      choices: [...cch.choices],
      questions: regraded,
      answerKey: mergedKey,
      officialKeyNums: Object.keys(cch.answerKey).map(Number),
      answerKeyLocked: local.answerKeyLocked,
      sourceUrl: cch.sourceUrl || book.sourceUrl || local.sourceUrl || '',
      sourceType: cch.sourceType || book.sourceType || local.sourceType,
      sourceLabel: cch.sourceLabel || book.sourceLabel || local.sourceLabel || '',
      attachment: local.attachment,
      updatedAt: now,
    };
  });

  // Preserve any extra custom chapters the student added manually inside this book
  const catalogIds = new Set(book.chapters.map((c) => c.id));
  const studentCustomChapters = existingSub.chapters.filter(
    (ch) => !ch.catalogChapterId || !catalogIds.has(ch.catalogChapterId)
  );

  const updatedSubject: Subject = {
    ...existingSub,
    name: book.title,
    catalogVersion: book.version,
    catalogCategory: book.subjectCategory,
    publisher: book.publisher,
    coverAccent: book.coverAccent,
    sourceUrl: book.sourceUrl || existingSub.sourceUrl || '',
    sourceType: book.sourceType || existingSub.sourceType,
    sourceLabel: book.sourceLabel || existingSub.sourceLabel || '',
    updatedAt: now,
    chapters: [...mergedCatalogChapters, ...studentCustomChapters],
  };

  return {
    db: {
      ...db,
      subjects: db.subjects.map((s) => (s.id === existingSub.id ? updatedSubject : s)),
    },
    subjectId: existingSub.id,
    action: 'updated',
    addedChapters,
    updatedChapters,
  };
}


export function findMissingKeyNumbers(
  answerKey: Record<number, string>,
  numQuestions: number
): number[] {
  const missing: number[] = [];
  for (let i = 1; i <= numQuestions; i++) {
    if (!answerKey[i]) missing.push(i);
  }
  return missing;
}
