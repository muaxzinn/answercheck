import { createQuestions } from '@/lib/storage/db';
import type { Subject } from '@/types/domain';

export type TourContextId =
  | 'home'
  | 'library'
  | 'catalog'
  | 'settings'
  | 'print_studio'
  | 'omr_scanner'
  | 'study_helpers'
  | 'create_sheet'
  | 'sandbox_mission';

export interface TourStep {
  id: string;
  selector: string;
  fallbackSelector?: string;
  title: string;
  description: string;
  /** Concise scannable bullet points for fast reading */
  bullets?: string[];
  actionHint: string;
  /** Optional status pill badge at top of coach card */
  badgeText?: string;
  /** If true, clicking the highlighted real element automatically advances the tour */
  advanceOnTargetClick?: boolean;
  /** If true, the Next button is locked until the user actually interacts with the target */
  requireAction?: boolean;
}

export const DEMO_SANDBOX_SUBJECT_ID = 'demo-sandbox-answercheck';
export const DEMO_SANDBOX_CHAPTER_ID = 'demo-sandbox-chapter-1';

export const DEMO_SANDBOX_ANSWER_KEY: Record<number, string> = {
  1: '2',
  2: '4',
  3: '1',
  4: '3',
  5: '5',
};

/** Auto-pilot target answers for Q3-Q5 (Q4 intentionally wrong '2' vs key '3' so user sees wrong-answer repair & Mini Dashboard!) */
export const DEMO_AUTOPILOT_SEQUENCE: Array<{
  qNum: number;
  choice: string;
  label: string;
}> = [
  { qNum: 3, choice: '1', label: 'ออโตเมชั่นกำลังฝนข้อ 3/5 (เลือก 1)...' },
  { qNum: 4, choice: '2', label: 'ออโตเมชั่นกำลังฝนข้อ 4/5 (จำลองตอบผิดเพื่อดูระบบซ่อมข้อผิด)...' },
  { qNum: 5, choice: '5', label: 'ออโตเมชั่นกำลังฝนข้อ 5/5 (เลือก 5) เสร็จสมบูรณ์!' },
];

export function createSandboxDemoSubject(): Subject {
  const now = Date.now();
  return {
    id: DEMO_SANDBOX_SUBJECT_ID,
    name: '[ทดลอง] ชุดฝึกใช้งาน AnswerCheck',
    coverAccent: 'indigo',
    updatedAt: now,
    chapters: [
      {
        id: DEMO_SANDBOX_CHAPTER_ID,
        name: 'ชุดทดลอง 5 ข้อ • เฉลยพร้อมตรวจอัตโนมัติ',
        choices: ['1', '2', '3', '4', '5'],
        questions: createQuestions(5),
        answerKey: { ...DEMO_SANDBOX_ANSWER_KEY },
        attempts: [],
        scratchpad: '',
        updatedAt: now,
      },
    ],
  };
}

/** v4 key resets previous onboarding state so users receive the upgraded mandatory full-structure tour */
export const ONBOARDING_STORAGE_KEY = 'answercheck_seen_tours_v4';

export function getSeenTours(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(ONBOARDING_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function isTourSeen(ctx: TourContextId): boolean {
  return Boolean(getSeenTours()[ctx]);
}

export function markTourSeen(ctx: TourContextId): void {
  if (typeof window === 'undefined') return;
  try {
    const current = getSeenTours();
    current[ctx] = true;
    window.localStorage.setItem(ONBOARDING_STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage quota errors
  }
}

export function resetAllTours(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(ONBOARDING_STORAGE_KEY);
    window.localStorage.removeItem('answercheck_seen_tours_v3');
    window.localStorage.removeItem('answercheck_tour_home_v2');
  } catch {
    // ignore
  }
}

export const CONTEXT_TOURS: Record<Exclude<TourContextId, 'sandbox_mission'>, TourStep[]> = {
  home: [
    {
      id: 'home-omr',
      selector: '[data-tour="home-omr-studio"]',
      badgeText: 'หน้าหลัก • โครงสร้าง 1/7',
      title: 'สตูดิโอปริ้นกระดาษคำตอบ PDF ฟรี',
      description: 'ออกแบบกระดาษคำตอบมาตรฐาน OMR ได้เองทุกจุด:',
      bullets: [
        'กำหนดจำนวนข้อ ตัวเลือก Custom และขนาดวงฝน 3.2–4.6 มม.',
        'เลือกเปิด-ปิดหัวกระดาษ (วิชา / คะแนน / ชื่อ) และหน้าปก 4 แบบ',
        'รองรับเข้าเล่ม A5 พับครึ่ง แยกไฟล์ปริ้นหน้า-หลังอัตโนมัติ',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูโครงสร้างส่วนถัดไป',
    },
    {
      id: 'home-presets',
      selector: '[data-tour="home-presets"]',
      badgeText: 'หน้าหลัก • โครงสร้าง 2/7',
      title: 'กระดาษคำตอบพร้อมปริ้น 30 / 50 / 100 ข้อ',
      description: 'เทมเพลตมาตรฐานใช้ได้กับทุกวิชา ไม่ต้องตั้งค่าเอง:',
      bullets: [
        'จัดแบ่งคอลัมน์ลงตัวเป็นชุดละ 5 และ 10 ข้ออัตโนมัติ',
        'วงฝนขนาดมาตรฐานสแกนติดง่าย สั่งปริ้นได้ทันทีใน 1 แตะ',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูคลังสูตรและตัวช่วย',
    },
    {
      id: 'home-helpers',
      selector: '[data-tour="home-helpers"]',
      badgeText: 'หน้าหลัก • โครงสร้าง 3/7',
      title: 'คลังสูตร & ตัวช่วยคำนวณเต็มจอ 6 วิชา',
      description: 'เปิดใช้งานได้ฟรีทั้งจากหน้าหลักและระหว่างทำข้อสอบ:',
      bullets: [
        'ครบคณิต ฟิสิกส์ (หน่วย SI มาก่อน) เคมี 118 ธาตุ ชีวะ อังกฤษ ไทย/สังคม',
        'แตะที่สูตรใดก็ได้เพื่อดูวิธีใช้ + ตัวอย่างโจทย์จริง',
        'มีเครื่องคำนวณแสดงวิธีทำทีละขั้น (Step-by-Step Solver)',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูคลังข้อสอบฟรีและคลัง Pro',
    },
    {
      id: 'home-books',
      selector: '[data-tour="home-books"]',
      fallbackSelector: '[data-tour="nav-catalog"]',
      badgeText: 'หน้าหลัก • โครงสร้าง 4/7',
      title: 'คลังข้อสอบฟรี (A-Level) & คลังพิเศษ (PRO)',
      description: 'แยกสิทธิ์ชัดเจนระหว่างผู้ใช้ทั่วไปกับผู้มี Access Key:',
      bullets: [
        'ผู้ใช้ฟรี: ดูและเพิ่มข้อสอบจริง A-Level TCAS69 พร้อมเฉลยได้ทันที',
        'ผู้มีคีย์ Pro / Beta / Admin: ปลดล็อกเล่มพิเศษ เช่น TGAT 2 เล่มสีขาว',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูปุ่มลัดสร้างชุดและสแกน OMR',
    },
    {
      id: 'home-create',
      selector: '[data-tour="nav-create-mobile"]',
      fallbackSelector: '[data-tour="nav-create-desktop"]',
      badgeText: 'หน้าหลัก • โครงสร้าง 5/7',
      title: 'ปุ่มลัด + / กล้อง (สร้างชุดเอง หรือสแกน OMR)',
      description: 'ปุ่มกลางที่กดได้จากทุกหน้าของแอป:',
      bullets: [
        'สร้างกระดาษคำตอบออนไลน์เอง (กำหนดวิชา จำนวนข้อ ตัวเลือกได้เอง)',
        'สลับไปโหมดสแกนกล้อง OMR (ต้องปริ้นกระดาษและตั้งเฉลยก่อนสแกน)',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูหน้าคลังของฉัน',
    },
    {
      id: 'home-library',
      selector: '[data-tour="nav-library"]',
      badgeText: 'หน้าหลัก • โครงสร้าง 6/7',
      title: 'คลังของฉัน • สถิติ • คลังข้อผิด',
      description: 'ศูนย์รวมข้อสอบและผลการฝึกทำทั้งหมดของคุณ:',
      bullets: [
        'เก็บชุดข้อสอบทุกชุดในเครื่อง พร้อมแถบความคืบหน้าและคะแนน',
        'รวมข้อที่เคยตอบผิดไว้กด "ซ่อมเฉพาะข้อที่ผิด" ได้ในคลิกเดียว',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูการปลดล็อกสิทธิ์และเริ่มทดลองใช้งานจริง',
    },
    {
      id: 'home-unlock',
      selector: '[data-tour="header-tier-btn"]',
      fallbackSelector: '[data-tour="nav-settings"]',
      badgeText: 'หน้าหลัก • โครงสร้าง 7/7',
      title: 'ปลดล็อกคีย์ Pro & เริ่มภารกิจทดลองใช้งานจริง',
      description: 'ขั้นตอนสุดท้ายของหน้าหลักก่อนลงมือลองใช้งานจริง:',
      bullets: [
        'แตะปุ่ม "ปลดล็อก Pro" มุมขวาบนเพื่อกรอกรหัส Access Key ได้ตลอดเวลา',
        'ต่อไปเราจะพาเข้า "ภารกิจทดลอง 5 ข้อ" เพื่อลองฝนจริง + ดูออโตเมชั่น + ลบข้อมูลทดลอง!',
      ],
      actionHint: 'กดปุ่มด้านล่างเพื่อเข้าสู่ภารกิจทดลองใช้งานจริงทันที',
    },
  ],

  library: [
    {
      id: 'lib-tabs',
      selector: '[data-tour="lib-tabs"]',
      badgeText: 'คลังของฉัน • โครงสร้าง 1/3',
      title: 'สลับดู "หนังสือ & วิชา" กับ "สถิติ & คลังข้อผิด"',
      description: 'แบ่งโครงสร้างคลังเป็น 2 มุมมองชัดเจน:',
      bullets: [
        'หนังสือ & วิชา: รายการชุดข้อสอบทั้งหมดที่คุณเพิ่มหรือสร้างไว้',
        'สถิติ & คลังข้อผิด: สรุปความแม่นยำและดึงเฉพาะข้อที่ผิดมาซ่อม',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูปุ่มสร้างชุดใหม่',
    },
    {
      id: 'lib-create',
      selector: '[data-tour="lib-create-btn"]',
      badgeText: 'คลังของฉัน • โครงสร้าง 2/3',
      title: 'ปุ่มเพิ่มชุดข้อสอบใหม่ในคลัง',
      description: 'สร้างกระดาษคำตอบส่วนตัวได้อย่างรวดเร็ว:',
      bullets: [
        'ตั้งชื่อวิชา จำนวนข้อ และตัวเลือกได้เอง (1–4, 1–5, ก–ง, A–E)',
        'รองรับแนบไฟล์ PDF หรือลิงก์ Google Drive เปิดอ่านคู่กัน',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูวิธีจัดการการ์ดและลบวิชา',
    },
    {
      id: 'lib-grid',
      selector: '[data-tour="lib-grid"]',
      fallbackSelector: '[data-tour="lib-tabs"]',
      badgeText: 'คลังของฉัน • โครงสร้าง 3/3',
      title: 'การ์ดวิชา • แถบความคืบหน้า • ปุ่มลบ',
      description: 'จัดการชุดข้อสอบทั้งหมดจากหน้าการ์ดเดียว:',
      bullets: [
        'แตะการ์ดเพื่อเปิดดูชุดข้อสอบภายในและเริ่มทำต่อได้ทันที',
        'แตะไอคอนถังขยะมุมขวาบนเพื่อลบ (มีหน้าต่างยืนยันป้องกันมือไปโดน)',
      ],
      actionHint: 'กด "เข้าใจแล้ว" เพื่อใช้งานคลังของฉัน',
    },
  ],

  catalog: [
    {
      id: 'cat-search',
      selector: '[data-tour="cat-search"]',
      badgeText: 'คลังข้อสอบกลาง • โครงสร้าง 1/3',
      title: 'ค้นหาและกรองข้อสอบตามหน่วยงาน',
      description: 'หาชุดข้อสอบที่ต้องการได้ภายใน 2 วินาที:',
      bullets: [
        'พิมพ์ชื่อวิชาหรือหน่วยงาน เช่น ทปอ., A-Level, TGAT, สอวน., O-NET',
        'แตะป้ายหมวดหมู่ด้านล่างเพื่อกรองเฉพาะสนามสอบที่สนใจ',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูสิทธิ์ Free vs PRO',
    },
    {
      id: 'cat-grid',
      selector: '[data-tour="cat-grid"]',
      fallbackSelector: '[data-tour="cat-search"]',
      badgeText: 'คลังข้อสอบกลาง • โครงสร้าง 2/3',
      title: 'ข้อสอบฟรี (A-Level) vs คลังพิเศษ (PRO)',
      description: 'โครงสร้างการเข้าถึงหนังสือในคลังกลาง:',
      bullets: [
        'A-Level TCAS69 และลิงก์ทางการ: ฟรีทุกคน เพิ่มเข้าคลังพร้อมเฉลยได้ทันที',
        'หนังสือป้าย PRO (เช่น TGAT 2 เล่มสีขาว): ต้องปลดล็อกด้วยคีย์ Pro ขึ้นไป',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูระบบ Hybrid ถูกลิขสิทธิ์',
    },
    {
      id: 'cat-hybrid',
      selector: '[data-tour="cat-hub-caption"]',
      fallbackSelector: '[data-tour="cat-search"]',
      badgeText: 'คลังข้อสอบกลาง • โครงสร้าง 3/3',
      title: 'ระบบ Hybrid ตัวกลางถูกลิขสิทธิ์ 100%',
      description: 'เชื่อมลิงก์ต้นทางทางการ + คลังเฉลยพร้อมตรวจ:',
      bullets: [
        'กดเพิ่มชุดข้อสอบเข้าคลังเพื่อรับโครงสร้างกระดาษและเฉลย',
        'อัปโหลดไฟล์ PDF หรือลิงก์ Google Drive ของคุณเองเปิดคู่ Split-Screen ได้ทันที',
      ],
      actionHint: 'กด "เข้าใจแล้ว" เพื่อเลือกข้อสอบจากคลัง',
    },
  ],

  settings: [
    {
      id: 'set-guide',
      selector: '[data-tour="set-guide"]',
      badgeText: 'หน้าตั้งค่า • โครงสร้าง 1/3',
      title: 'คู่มือ ภารกิจทดลอง และรีเซ็ตคำแนะนำทุกหน้า',
      description: 'ศูนย์ควบคุมการเรียนรู้การใช้งานแอป:',
      bullets: [
        'เปิดคู่มือฉบับเต็ม หรือเริ่ม "ภารกิจทดลองใช้งานจริง" ใหม่ได้ทุกเมื่อ',
        'กด "รีเซ็ตคำแนะนำทุกหน้า" หากต้องการให้ระบบสอนใหม่ตั้งแต่ต้น',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูการตั้งค่าออโตเมชั่น',
    },
    {
      id: 'set-auto',
      selector: '[data-tour="set-appearance"]',
      fallbackSelector: '[data-tour="set-guide"]',
      badgeText: 'หน้าตั้งค่า • โครงสร้าง 2/3',
      title: 'ออโตเมชั่น • ธีมสี • การเรียงคอลัมน์',
      description: 'ปรับแต่งประสบการณ์การทำข้อสอบให้เข้ามือที่สุด:',
      bullets: [
        'เปิด-ปิดการเลื่อนข้ออัตโนมัติ จับเวลาอัตโนมัติ และคีย์ลัด',
        'เลือกโหมดมืด/สว่าง สีธีม และลำดับคอลัมน์ (ซ้าย 1→N / ขวา 1→N)',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูระบบสำรองข้อมูล JSON',
    },
    {
      id: 'set-backup',
      selector: '[data-tour="set-backup"]',
      fallbackSelector: '[data-tour="set-guide"]',
      badgeText: 'หน้าตั้งค่า • โครงสร้าง 3/3',
      title: 'สำรองข้อมูล JSON & ส่งข้อความถึงแอดมิน',
      description: 'ปกป้องข้อมูลการฝึกทำของคุณแบบ Offline-First:',
      bullets: [
        'ส่งออก/นำเข้าไฟล์ JSON เพื่อย้ายประวัติคะแนนข้ามเครื่องได้',
        'ส่งคำขอเพิ่มหนังสือหรือแจ้งเฉลยผิดถึงแอดมินได้จากด้านล่าง',
      ],
      actionHint: 'กด "เข้าใจแล้ว" เพื่อใช้งานหน้าตั้งค่า',
    },
  ],

  print_studio: [
    {
      id: 'print-tabs',
      selector: '[data-tour="print-tabs"]',
      badgeText: 'สตูดิโอปริ้น OMR • อธิบายละเอียด (ไม่ต้องปริ้นจริง)',
      title: '3 แท็บตั้งค่ากระดาษคำตอบระดับมืออาชีพ',
      description: 'ปรับแต่งได้ละเอียดทุกองค์ประกอบก่อนสั่งปริ้น:',
      bullets: [
        'กระดาษ & ข้อสอบ: เลือก A4 เต็ม / A4 พับครึ่ง / A5 + วงฝน 3.2–4.6 มม.',
        'หัวกระดาษ: เลือกเปิด-ปิด ชื่อ-สกุล / วิชา / คะแนน / วันที่ + ตัวเลือก Custom',
        'หน้าปก: เลือกปก ว่างเปล่า / เรียบ / มาตรฐาน / ไม่มีปก',
      ],
      actionHint: 'แค่อธิบาย ไม่ต้องสั่งปริ้นจริง กด "ขั้นถัดไป" ได้เลย',
    },
    {
      id: 'print-actions',
      selector: '[data-tour="print-actions"]',
      fallbackSelector: '[data-tour="print-tabs"]',
      badgeText: 'สตูดิโอปริ้น OMR • โครงสร้าง 2/2',
      title: 'สั่งปริ้น / บันทึก PDF (รองรับเข้าเล่มหน้า-หลัง)',
      description: 'พร้อมใช้งานจริงกับเครื่องปริ้นทั่วไป:',
      bullets: [
        'โหมดเข้าเล่ม A5 แยกไฟล์ "1. ปริ้นด้านหน้า" และ "2. ปริ้นด้านหลัง" ให้อัตโนมัติ',
        'ตั้งค่า Scale 100% เพื่อให้ขนาดวงฝนและมาร์กเกอร์ 4 มุมตรงมาตรฐานสแกน',
      ],
      actionHint: 'กด "เข้าใจแล้ว" เพื่อปรับแต่งหรือปิดหน้าต่าง',
    },
  ],

  omr_scanner: [
    {
      id: 'scan-prereq',
      selector: '[data-tour="scan-header"]',
      badgeText: 'สแกนกล้อง OMR • ข้อกำหนดก่อนใช้ (ไม่ต้องถ่ายจริง)',
      title: 'ต้องปริ้นกระดาษ OMR และตั้งเฉลยก่อนสแกน',
      description: 'เงื่อนไขสำคัญก่อนเริ่มใช้กล้องสแกน:',
      bullets: [
        'ใช้กับกระดาษคำตอบที่ปริ้นจาก AnswerCheck (มีกรอบสี่เหลี่ยมดำ 4 มุม)',
        'ควรตั้งเฉลยล่วงหน้าไว้ก่อน เพื่อให้ตรวจคะแนนทันทีหลังสแกน',
        'หากยังไม่ได้ปริ้นกระดาษ ยังไม่ต้องกดถ่ายในตอนนี้ครับ',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูเทคนิคสแกนให้แม่นยำ',
    },
    {
      id: 'scan-tips',
      selector: '[data-tour="scan-controls"]',
      fallbackSelector: '[data-tour="scan-header"]',
      badgeText: 'สแกนกล้อง OMR • โครงสร้าง 2/2',
      title: 'วิธีถ่ายหรืออัปโหลดรูปให้ระบบอ่านแม่นยำ 99%',
      description: 'ขั้นตอนสแกนอัตโนมัติ:',
      bullets: [
        'วางกระดาษบนพื้นเรียบ แสงสว่างพอ ให้เห็นมาร์กเกอร์ 4 มุมครบถ้วน',
        'ระบบล็อกภาพและถ่ายอัตโนมัติ (หรือเลือกอัปโหลดรูปจากคลังภาพก็ได้)',
      ],
      actionHint: 'กด "เข้าใจแล้ว" เพื่อใช้งานเมื่อพร้อม',
    },
  ],

  study_helpers: [
    {
      id: 'helpers-tabs',
      selector: '[data-tour="helpers-tabs"]',
      badgeText: 'คลังสูตร & ตัวช่วย • โครงสร้าง 1/2',
      title: 'ครบ 6 กลุ่มวิชา • ฟิสิกส์เริ่มด้วยหน่วย SI ก่อน',
      description: 'เรียงลำดับตามความหลากหลายในการใช้งาน:',
      bullets: [
        'คณิต → ฟิสิกส์ (7 หน่วยฐาน SI + คำอุปสรรค SI มาก่อน) → เคมี 118 ธาตุ',
        'ชีววิทยา → ภาษาอังกฤษ → ไทย/สังคม & ความรู้ทั่วไป + กระดาษทด',
      ],
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูวิธีเปิดคำอธิบายสูตร',
    },
    {
      id: 'helpers-body',
      selector: '[data-tour="helpers-body"]',
      fallbackSelector: '[data-tour="helpers-tabs"]',
      badgeText: 'คลังสูตร & ตัวช่วย • โครงสร้าง 2/2',
      title: 'แตะที่สูตรเพื่อดูวิธีใช้ + เครื่องคำนวณแสดงวิธีทำ',
      description: 'ใช้งานได้จริงทั้งอ่านทบทวนและคำนวณด่วน:',
      bullets: [
        'สูตรแสดงเศษส่วนและสัญลักษณ์จริงแบบ KaTeX อ่านชัดไม่โดนบัง',
        'แตะการ์ดสูตรเพื่อดูวิธีใช้จริง กดดาวเพื่อปักหมุดสูตรที่ใช้บ่อย',
      ],
      actionHint: 'กด "เข้าใจแล้ว" เพื่อใช้งานตัวช่วย',
    },
  ],

  create_sheet: [
    {
      id: 'create-tabs',
      selector: '[data-tour="create-tabs"]',
      badgeText: 'สร้างชุดใหม่ / สแกนด่วน • โครงสร้าง 1/1',
      title: 'สร้างกระดาษออนไลน์ 1 คลิก หรือสแกนด่วน',
      description: 'ทางลัด 2 โหมดในหน้าต่างเดียว:',
      bullets: [
        'สร้างชุดใหม่: ตั้งชื่อวิชา จำนวนข้อ และตัวเลือกแล้วเริ่มฝนทันที',
        'สแกนด่วน OMR: เลือกชุดที่มีเฉลยแล้วเปิดกล้อง หรือดาวน์โหลดกระดาษกลางไปปริ้นก่อน',
      ],
      actionHint: 'กด "เข้าใจแล้ว" เพื่อเริ่มสร้างชุดข้อสอบ',
    },
  ],
};
