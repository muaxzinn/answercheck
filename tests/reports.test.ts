import { describe, expect, it } from 'vitest';
import { createLocalSqliteAdapter } from '@/lib/server/db';
import {
  createUserReport,
  deleteUserReport,
  listUserReports,
  updateUserReportStatus,
} from '@/lib/server/reports';

describe('User Reports & Official Answer Key Errata System', () => {
  it('creates, lists, updates status/adminNote, and deletes reports in D1/SQLite', async () => {
    const db = await createLocalSqliteAdapter(':memory:');

    const errata = await createUserReport(db, {
      kind: 'key_errata',
      subjectTitle: 'A-Level TCAS69 สายวิทย์-คณิต',
      chapterTitle: 'รหัส 61 คณิตศาสตร์ประยุกต์ 1',
      catalogBookId: 'book_1',
      catalogChapterId: 'cch_1',
      questionNum: 12,
      currentAnswer: '1',
      suggestedAnswer: '3',
      message: 'ตรวจสอบจากประกาศ ทปอ. ล่าสุด ข้อ 12 ควรเป็นตัวเลือก 3',
      contactInfo: '@student123',
      reporterKeyLabel: 'AC-DEMO',
    });

    const msg = await createUserReport(db, {
      kind: 'feedback',
      message: 'อยากให้เพิ่มข้อสอบ TGAT ปีล่าสุดเข้าคลังครับ',
      contactInfo: 'student@example.com',
      reporterKeyLabel: 'AC-DEMO',
    });

    expect(errata.status).toBe('open');
    expect(errata.questionNum).toBe(12);
    expect(msg.kind).toBe('feedback');

    const all = await listUserReports(db);
    expect(all).toHaveLength(2);

    const updated = await updateUserReportStatus(db, errata.id, {
      status: 'resolved',
      adminNote: 'ตรวจสอบและอัปเดตเวอร์ชันเฉลยแล้ว',
    });
    expect(updated?.status).toBe('resolved');
    expect(updated?.adminNote).toBe('ตรวจสอบและอัปเดตเวอร์ชันเฉลยแล้ว');

    await deleteUserReport(db, msg.id);
    const remaining = await listUserReports(db);
    expect(remaining).toHaveLength(1);
  });
});
