import { createCatalogBook, listCatalogBooks, type UpsertCatalogBookInput } from './catalog';
import type { SqlAdapter } from './db';

export const STARTER_CATALOG_BOOKS: UpsertCatalogBookInput[] = [
  {
    title: 'แนวข้อสอบ A-Level คณิตศาสตร์ประยุกต์ 1 (โครงสร้างมาตรฐาน ทปอ.)',
    subjectCategory: 'คณิตศาสตร์',
    publisher: 'โครงสร้างมาตรฐาน TCAS',
    edition: 'อัปเดตปีล่าสุด',
    description:
      'ชุดกระดาษคำตอบมาตรฐานสำหรับฝึกทำข้อสอบเก่าและแนวข้อสอบ A-Level คณิต 1 แบบปรนัย 5 ตัวเลือก (30 ข้อ/ชุด) สามารถใส่เฉลยจากเล่มที่คุณอ่านหรือปริ้นใบ OMR ออกมาจับเวลาทำจริงได้เลย',
    coverAccent: 'indigo',
    published: true,
    chapters: [
      { title: 'ชุดฝึกทำที่ 1 — เซต ตรรกศาสตร์ และจำนวนจริง', numQuestions: 30, choices: ['1', '2', '3', '4', '5'] },
      { title: 'ชุดฝึกทำที่ 2 — ฟังก์ชัน เอกซ์โพเนนเชียล และตรีโกณมิติ', numQuestions: 30, choices: ['1', '2', '3', '4', '5'] },
      { title: 'ชุดฝึกทำที่ 3 — แคลคูลัส ความน่าจะเป็น และสถิติ', numQuestions: 30, choices: ['1', '2', '3', '4', '5'] },
    ],
  },
  {
    title: 'แนวข้อสอบ TGAT ความถนัดทั่วไป (การสื่อสารอังกฤษ & การคิดอย่างมีเหตุผล)',
    subjectCategory: 'TGAT / TPAT',
    publisher: 'โครงสร้างมาตรฐาน ทปอ.',
    edition: 'ฉบับครบพาร์ทปรนัย',
    description:
      'โครงสร้างกระดาษคำตอบตรงตามพาร์ทข้อสอบจริง แยกฝึกทีละพาร์ทเพื่อจับเวลาและวิเคราะห์จุดอ่อนรายทักษะ',
    coverAccent: 'sky',
    published: true,
    chapters: [
      { title: 'TGAT1 — การสื่อสารภาษาอังกฤษ (Speaking & Reading)', numQuestions: 60, choices: ['1', '2', '3', '4'] },
      { title: 'TGAT2 พาร์ทย่อย 1 — ความสามารถทางภาษาและตัวเลข', numQuestions: 40, choices: ['1', '2', '3', '4', '5'] },
      { title: 'TGAT2 พาร์ทย่อย 2 — มิติสัมพันธ์และการคิดอย่างมีเหตุผล', numQuestions: 40, choices: ['1', '2', '3', '4', '5'] },
    ],
  },
  {
    title: 'ตะลุยโจทย์ฟิสิกส์ ม.ปลาย (กลศาสตร์ คลื่น และไฟฟ้า)',
    subjectCategory: 'ฟิสิกส์',
    publisher: 'คลังโครงสร้างมาตรฐาน AnswerCheck',
    edition: 'รวมบทออกสอบบ่อย',
    description:
      'แบ่งตามบทเรียนหลักที่ใช้ร่วมกับหนังสือตะลุยโจทย์ฟิสิกส์ ม.4–6 ทุกสำนักพิมพ์ พร้อมใช้งานร่วมกับเครื่องคิดเลขวิทยาศาสตร์และตัวแปลงหน่วยในแอป',
    coverAccent: 'emerald',
    published: true,
    chapters: [
      { title: 'บทที่ 1 การเคลื่อนที่แนวตรง', numQuestions: 30, choices: ['ก', 'ข', 'ค', 'ง'] },
      { title: 'บทที่ 2 แรงและกฎการเคลื่อนที่ของนิวตัน', numQuestions: 30, choices: ['ก', 'ข', 'ค', 'ง'] },
      { title: 'บทที่ 3 งาน พลังงาน และโมเมนตัม', numQuestions: 30, choices: ['ก', 'ข', 'ค', 'ง'] },
      { title: 'บทที่ 4 ไฟฟ้าสถิตและไฟฟ้ากระแส', numQuestions: 35, choices: ['ก', 'ข', 'ค', 'ง'] },
    ],
  },
  {
    title: 'เตรียมสอบ ก.พ. ภาค ก. (ความสามารถทั่วไป • ภาษาไทย • อังกฤษ)',
    subjectCategory: 'สอบราชการ ก.พ.',
    publisher: 'โครงสร้างมาตรฐานสำนักงาน ก.พ.',
    edition: 'ระดับ ป.ตรี / ป.โท',
    description:
      'แยกชุดกระดาษคำตอบตามเกณฑ์การผ่านแต่ละวิชา (คิดคำนวณ/เหตุผล, ภาษาไทย, และภาษาอังกฤษ) เหมาะสำหรับปริ้นใบ OMR ออกมาฝึกจับเวลาเสมือนจริง',
    coverAccent: 'amber',
    published: true,
    chapters: [
      { title: 'วิชาความสามารถในการคิดวิเคราะห์ (คณิต & เหตุผล)', numQuestions: 50, choices: ['ก', 'ข', 'ค', 'ง'] },
      { title: 'วิชาภาษาไทย (การอ่านจับใจความและการใช้ภาษา)', numQuestions: 25, choices: ['ก', 'ข', 'ค', 'ง'] },
      { title: 'วิชาภาษาอังกฤษเพื่อการสื่อสาร', numQuestions: 25, choices: ['A', 'B', 'C', 'D'] },
    ],
  },
];

export async function seedStarterCatalogBooks(
  db: SqlAdapter
): Promise<{ addedCount: number; skippedCount: number }> {
  const existing = await listCatalogBooks(db, { publishedOnly: false });
  const existingTitles = new Set(existing.map((b) => b.title.trim().toLowerCase()));

  let addedCount = 0;
  let skippedCount = 0;

  for (const item of STARTER_CATALOG_BOOKS) {
    if (existingTitles.has(item.title.trim().toLowerCase())) {
      skippedCount++;
      continue;
    }
    await createCatalogBook(db, item);
    addedCount++;
  }

  return { addedCount, skippedCount };
}
