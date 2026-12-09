import type { UserReportKind, UserReportRecord, UserReportStatus } from '@/types/domain';
import { randomId } from './crypto';
import type { SqlAdapter } from './db';

interface ReportRow {
  id: string;
  kind: UserReportKind;
  status: UserReportStatus;
  subject_title: string;
  chapter_title: string;
  catalog_book_id: string | null;
  catalog_chapter_id: string | null;
  question_num: number | null;
  current_answer: string;
  suggested_answer: string;
  message: string;
  contact_info: string;
  reporter_key_label: string;
  admin_note: string;
  created_at: string;
  updated_at: string;
}

function mapRow(r: ReportRow): UserReportRecord {
  return {
    id: r.id,
    kind: r.kind,
    status: r.status,
    subjectTitle: r.subject_title,
    chapterTitle: r.chapter_title,
    catalogBookId: r.catalog_book_id,
    catalogChapterId: r.catalog_chapter_id,
    questionNum: r.question_num !== null && r.question_num !== undefined ? Number(r.question_num) : null,
    currentAnswer: r.current_answer,
    suggestedAnswer: r.suggested_answer,
    message: r.message,
    contactInfo: r.contact_info,
    reporterKeyLabel: r.reporter_key_label,
    adminNote: r.admin_note,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export interface CreateUserReportInput {
  kind: UserReportKind;
  subjectTitle?: string;
  chapterTitle?: string;
  catalogBookId?: string | null;
  catalogChapterId?: string | null;
  questionNum?: number | null;
  currentAnswer?: string;
  suggestedAnswer?: string;
  message: string;
  contactInfo?: string;
  reporterKeyLabel?: string;
}

export async function createUserReport(
  db: SqlAdapter,
  input: CreateUserReportInput
): Promise<UserReportRecord> {
  const id = randomId('rep');
  const now = new Date().toISOString();

  await db.run(
    `INSERT INTO user_reports
      (id, kind, status, subject_title, chapter_title, catalog_book_id, catalog_chapter_id, question_num, current_answer, suggested_answer, message, contact_info, reporter_key_label, admin_note, created_at, updated_at)
     VALUES (?, ?, 'open', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, ?)`,
    [
      id,
      input.kind,
      (input.subjectTitle || '').trim(),
      (input.chapterTitle || '').trim(),
      input.catalogBookId || null,
      input.catalogChapterId || null,
      input.questionNum ?? null,
      (input.currentAnswer || '').trim(),
      (input.suggestedAnswer || '').trim(),
      input.message.trim(),
      (input.contactInfo || '').trim(),
      (input.reporterKeyLabel || '').trim(),
      now,
      now,
    ]
  );

  const row = await db.first<ReportRow>('SELECT * FROM user_reports WHERE id = ?', [id]);
  return mapRow(row!);
}

export async function listUserReports(db: SqlAdapter, limit = 150): Promise<UserReportRecord[]> {
  const rows = await db.all<ReportRow>(
    'SELECT * FROM user_reports ORDER BY CASE status WHEN \'open\' THEN 0 ELSE 1 END, created_at DESC LIMIT ?',
    [limit]
  );
  return rows.map(mapRow);
}

export async function updateUserReportStatus(
  db: SqlAdapter,
  id: string,
  patch: { status: UserReportStatus; adminNote?: string }
): Promise<UserReportRecord | null> {
  const existing = await db.first<ReportRow>('SELECT * FROM user_reports WHERE id = ?', [id]);
  if (!existing) return null;

  const now = new Date().toISOString();
  await db.run(
    'UPDATE user_reports SET status = ?, admin_note = ?, updated_at = ? WHERE id = ?',
    [patch.status, (patch.adminNote ?? existing.admin_note).trim(), now, id]
  );

  const updated = await db.first<ReportRow>('SELECT * FROM user_reports WHERE id = ?', [id]);
  return updated ? mapRow(updated) : null;
}

export async function deleteUserReport(db: SqlAdapter, id: string): Promise<void> {
  await db.run('DELETE FROM user_reports WHERE id = ?', [id]);
}
