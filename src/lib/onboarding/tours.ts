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

const STORAGE_KEY = 'answercheck_seen_tours_v3';

export function getSeenTours(): Record<string, boolean> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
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
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // ignore storage quota errors
  }
}

export function resetAllTours(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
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
      badgeText: 'หน้าหลัก • ฟังก์ชัน 1/7',
      title: 'สตูดิโอปริ้นกระดาษคำตอบ PDF ฟรี',
      description:
        'ออกแบบกระดาษคำตอบมาตรฐาน OMR ได้เองทุกจุด: เลือกจำนวนข้อ, ตัวเลือก Custom, หัวกระดาษ (วิชา/คะแนน/ชื่อ), หน้าปก 4 แบบ, ขนาดวงฝน 3.2–4.6 มม. และโหมดเข้าเล่ม A5 หน้า-หลัง',
      actionHint: 'แตะการ์ดนี้เพื่อดูสตูดิโอ หรือกด "ขั้นถัดไป" เพื่อดูฟังก์ชันอื่นต่อ',
    },
    {
      id: 'home-presets',
      selector: '[data-tour="home-presets"]',
      badgeText: 'หน้าหลัก • ฟังก์ชัน 2/7',
      title: 'กระดาษคำตอบพร้อมปริ้น 30 / 50 / 100 ข้อ',
      description:
        'เทมเพลตมาตรฐานที่จัดคอลัมน์ลงตัวเป็นเลข 5 และ 10 พร้อมขนาดวงฝนมาตรฐาน ใช้ได้กับข้อสอบทุกวิชาโดยไม่ต้องตั้งค่าเอง',
      actionHint: 'กดเลือกจำนวนข้อได้ทันทีเมื่อพร้อมปริ้น',
    },
    {
      id: 'home-helpers',
      selector: '[data-tour="home-helpers"]',
      badgeText: 'หน้าหลัก • ฟังก์ชัน 3/7',
      title: 'คลังสูตร & ตัวช่วยคำนวณเต็มจอ 6 วิชา',
      description:
        'รวมคณิต ฟิสิกส์ เคมี (ตารางธาตุครบ 118 ธาตุ) ชีวะ อังกฤษ และไทย/สังคม แตะที่สูตรใดก็ได้เพื่อดูวิธีใช้จริง และใช้เครื่องคิดเลขแสดงวิธีทำทีละขั้น',
      actionHint: 'ใช้งานได้ฟรีทั้งจากหน้าหลักและระหว่างทำข้อสอบ',
    },
    {
      id: 'home-books',
      selector: '[data-tour="home-books"]',
      fallbackSelector: '[data-tour="nav-catalog"]',
      badgeText: 'หน้าหลัก • ฟังก์ชัน 4/7',
      title: 'คลังข้อสอบฟรี (A-Level) & คลังพิเศษ (Pro)',
      description:
        'ทุกคนใช้งานฟรีและเพิ่มข้อสอบจริง A-Level TCAS69 พร้อมเฉลยทางการได้ทันที ส่วนหนังสือพิเศษอย่าง TGAT 2 เล่มสีขาว จะมีป้าย PRO สำหรับผู้ที่มีคีย์ปลดล็อก',
      actionHint: 'ดูทั้งหมดได้ที่แท็บ "หนังสือ" ด้านล่าง',
    },
    {
      id: 'home-create',
      selector: '[data-tour="nav-create-mobile"]',
      fallbackSelector: '[data-tour="nav-create-desktop"]',
      badgeText: 'หน้าหลัก • ฟังก์ชัน 5/7',
      title: 'ปุ่มลัด + / กล้อง (สร้างชุดเอง หรือสแกน OMR)',
      description:
        'แตะปุ่มกลางได้จากทุกหน้า เพื่อสร้างกระดาษคำตอบออนไลน์เองภายใน 5 วินาที หรือสลับไปแท็บสแกนกล้อง OMR (ต้องปริ้นกระดาษและตั้งเฉลยก่อนสแกน)',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูหน้าคลังของฉัน',
    },
    {
      id: 'home-library',
      selector: '[data-tour="nav-library"]',
      badgeText: 'หน้าหลัก • ฟังก์ชัน 6/7',
      title: 'คลังของฉัน • สถิติ • คลังข้อผิด',
      description:
        'รวมทุกชุดข้อสอบที่คุณเพิ่มไว้ แสดงความคืบหน้า เปอร์เซ็นต์ความแม่นยำ และปุ่มรวมข้อที่เคยทำผิดไว้ซ่อมใหม่เฉพาะข้อที่ผิด',
      actionHint: 'เข้าครั้งแรกในแต่ละหน้า ระบบจะอธิบายละเอียดให้เช่นกัน',
    },
    {
      id: 'home-unlock',
      selector: '[data-tour="header-tier-btn"]',
      fallbackSelector: '[data-tour="nav-settings"]',
      badgeText: 'หน้าหลัก • ฟังก์ชัน 7/7',
      title: 'ปลดล็อกคีย์ Pro / Beta / Admin & ลองทำภารกิจจริง',
      description:
        'หากมีรหัส Access Key แตะปุ่มมุมขวาบนเพื่อปลดล็อกคลังพิเศษได้ทันที หรือกดปุ่ม "เริ่มภารกิจทดลองใช้งานจริง" ด้านล่างเพื่อลองฝนข้อสอบจริง + ดูออโตเมชั่น + ลบข้อมูลทดลองครบจบใน 1 นาที!',
      actionHint: 'แนะนำ: กด "เริ่มภารกิจทดลองใช้งานจริง" เพื่อฝึกใช้งานทุกฟังก์ชัน',
    },
  ],

  library: [
    {
      id: 'lib-tabs',
      selector: '[data-tour="lib-tabs"]',
      badgeText: 'หน้าคลังของฉัน • 1/3',
      title: 'สลับดู "หนังสือ & วิชา" กับ "สถิติ & คลังข้อผิด"',
      description:
        'แท็บซ้ายแสดงรายการหนังสือและชุดข้อสอบทั้งหมดในเครื่อง แท็บขวาสรุปกราฟคะแนน ความแม่นยำเฉลี่ย และรวมข้อที่ตอบผิดไว้ซ่อมทันที',
      actionHint: 'แตะสลับแท็บได้ตลอดเวลา',
    },
    {
      id: 'lib-create',
      selector: '[data-tour="lib-create-btn"]',
      badgeText: 'หน้าคลังของฉัน • 2/3',
      title: 'เพิ่มชุดข้อสอบเองในคลัง',
      description:
        'สร้างชุดกระดาษคำตอบกำหนดจำนวนข้อและตัวเลือกเองได้ไม่จำกัด (เช่น 1–4, 1–5, ก–ง, A–E) พร้อมแนบไฟล์ PDF หรือลิงก์ Google Drive',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูวิธีจัดการและลบรายการ',
    },
    {
      id: 'lib-grid',
      selector: '[data-tour="lib-grid"]',
      fallbackSelector: '[data-tour="lib-tabs"]',
      badgeText: 'หน้าคลังของฉัน • 3/3',
      title: 'การ์ดวิชา • ความคืบหน้า • ปุ่มลบ',
      description:
        'แตะที่การ์ดเพื่อเปิดดูชุดข้อสอบภายใน แถบสีด้านล่างบอกความคืบหน้า ส่วนไอคอนถังขยะมุมขวาบนใช้ลบวิชาออก (มีหน้าต่างถามยืนยันก่อนลบเสมอ)',
      actionHint: 'กด "เข้าใจแล้ว" เพื่อใช้งานคลังของฉัน',
    },
  ],

  catalog: [
    {
      id: 'cat-search',
      selector: '[data-tour="cat-search"]',
      badgeText: 'คลังข้อสอบกลาง • 1/3',
      title: 'ค้นหาและกรองข้อสอบตามสนามสอบ',
      description:
        'พิมพ์ชื่อวิชา หน่วยงาน (ทปอ., สทศ., สอวน., ETS) หรือกดเลือกหมวดหมู่ด้านล่างเพื่อกรองข้อสอบที่ต้องการได้อย่างรวดเร็ว',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูสิทธิ์ Free vs Pro',
    },
    {
      id: 'cat-grid',
      selector: '[data-tour="cat-grid"]',
      fallbackSelector: '[data-tour="cat-search"]',
      badgeText: 'คลังข้อสอบกลาง • 2/3',
      title: 'ข้อสอบฟรี (A-Level) vs คลังพิเศษ (PRO)',
      description:
        'ข้อสอบจริง A-Level TCAS69 และลิงก์ทางการเปิดให้ผู้ใช้ฟรีเพิ่มเข้าคลังได้ทันทีพร้อมเฉลย ส่วนหนังสือที่มีป้าย PRO (เช่น TGAT 2 เล่มสีขาว) ต้องกรอก Access Key ระดับ Pro ขึ้นไปเพื่อปลดล็อก',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูการทำงานแบบ Hybrid',
    },
    {
      id: 'cat-hybrid',
      selector: '[data-tour="cat-hub-caption"]',
      fallbackSelector: '[data-tour="cat-search"]',
      badgeText: 'คลังข้อสอบกลาง • 3/3',
      title: 'ระบบ Hybrid ถูกลิขสิทธิ์ 100%',
      description:
        'AnswerCheck เตรียมโครงสร้างกระดาษคำตอบ + คลังเฉลยทางการ + ลิงก์ต้นทางให้ เมื่อเพิ่มเข้าคลังแล้ว คุณสามารถอัปโหลดไฟล์ PDF หรือวางลิงก์ Google Drive ของคุณเองเพื่อเปิดอ่านคู่แบบ Split-Screen ได้ทันที',
      actionHint: 'กด "เข้าใจแล้ว" เพื่อเลือกข้อสอบ',
    },
  ],

  settings: [
    {
      id: 'set-guide',
      selector: '[data-tour="set-guide"]',
      badgeText: 'หน้าตั้งค่า • 1/3',
      title: 'คู่มือ ภารกิจทดลอง และรีเซ็ตคำแนะนำ',
      description:
        'สามารถกลับมาเปิดคู่มือ, เริ่ม "ภารกิจทดลองใช้งานจริง" ใหม่ หรือกดรีเซ็ตให้คำแนะนำทุกหน้าแสดงใหม่อีกครั้งได้จากส่วนนี้',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูการตั้งค่าออโตเมชั่น',
    },
    {
      id: 'set-auto',
      selector: '[data-tour="set-appearance"]',
      fallbackSelector: '[data-tour="set-guide"]',
      badgeText: 'หน้าตั้งค่า • 2/3',
      title: 'ปรับธีม สีเน้น การเรียงคอลัมน์ และออโตเมชั่น',
      description:
        'เลือกโหมดมืด/สว่าง สีธีมที่ชอบ รูปแบบการเรียงข้อ (ซ้าย 1→N / ขวา 1→N / แนวนอน) รวมถึงเปิด-ปิดการตรวจอัตโนมัติและจับเวลาอัตโนมัติ',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูระบบสำรองข้อมูล',
    },
    {
      id: 'set-backup',
      selector: '[data-tour="set-backup"]',
      fallbackSelector: '[data-tour="set-guide"]',
      badgeText: 'หน้าตั้งค่า • 3/3',
      title: 'สำรองข้อมูล JSON & แจ้งปัญหาถึงแอดมิน',
      description:
        'ข้อมูลคำตอบเก็บไว้ในเครื่องของคุณแบบ Offline-First สามารถส่งออกไฟล์ JSON ไปเปิดเครื่องอื่นได้ และส่งข้อความขอเพิ่มหนังสือหรือแจ้งเฉลยผิดถึงแอดมินได้จากด้านล่าง',
      actionHint: 'กด "เข้าใจแล้ว" เพื่อปรับแต่งตั้งค่า',
    },
  ],

  print_studio: [
    {
      id: 'print-tabs',
      selector: '[data-tour="print-tabs"]',
      badgeText: 'สตูดิโอปริ้น OMR • อธิบายละเอียด (ไม่ต้องปริ้นจริง)',
      title: '3 แท็บตั้งค่ากระดาษคำตอบระดับมืออาชีพ',
      description:
        '1) กระดาษ & รูปแบบ: เลือก A4 เต็มแผ่น / A4 พับครึ่ง 2 ชุด / A5 เดี่ยว + ปรับขนาดวงฝน 3.2–4.6 มม.\n2) หัวกระดาษ & ตัวเลือก: เลือกเปิด-ปิด ชื่อ-สกุล / วิชา / คะแนน / วันที่ และตั้งตัวเลือก Custom\n3) หน้าปก & เข้าเล่ม: เลือกปก ว่างเปล่า / เรียบ / มาตรฐาน / ไม่มีปก',
      actionHint: 'ขั้นตอนนี้แค่อธิบาย ไม่ต้องสั่งปริ้นจริง กด "ขั้นถัดไป" ได้เลย',
    },
    {
      id: 'print-actions',
      selector: '[data-tour="print-actions"]',
      fallbackSelector: '[data-tour="print-tabs"]',
      badgeText: 'สตูดิโอปริ้น OMR • 2/2',
      title: 'สั่งปริ้น / บันทึก PDF (รองรับหน้า-หลังอัตโนมัติ)',
      description:
        'เมื่อเลือกโหมดเข้าเล่ม A5 ระบบจะคำนวณเลขหน้าแบบ Saddle-Stitch (มาตรฐาน Adobe) และแยกปุ่มสั่งปริ้น "ด้านหน้า (Front)" กับ "ด้านหลัง (Back)" ให้อัตโนมัติ เมื่อปริ้นเสร็จแล้วจึงนำไปสแกนด้วยกล้อง OMR ได้',
      actionHint: 'กด "เข้าใจแล้ว" เพื่อทดลองปรับแต่งหรือปิดหน้าต่าง',
    },
  ],

  omr_scanner: [
    {
      id: 'scan-prereq',
      selector: '[data-tour="scan-header"]',
      badgeText: 'สแกนกล้อง OMR • ข้อกำหนดก่อนใช้ (ไม่ต้องถ่ายจริง)',
      title: 'ต้องปริ้นกระดาษ OMR และตั้งเฉลยก่อนสแกน',
      description:
        'การสแกนกล้องใช้ตรวจกระดาษคำตอบที่ปริ้นจาก AnswerCheck เท่านั้น (มีมาร์กเกอร์สี่เหลี่ยมดำ 4 มุม) หากยังไม่ได้ปริ้นกระดาษ ยังไม่จำเป็นต้องกดถ่ายในตอนนี้ครับ',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูวิธีถ่ายให้สแกนแม่นยำ 99%',
    },
    {
      id: 'scan-tips',
      selector: '[data-tour="scan-controls"]',
      fallbackSelector: '[data-tour="scan-header"]',
      badgeText: 'สแกนกล้อง OMR • 2/2',
      title: 'วิธีถ่าย / อัปโหลดรูปให้ระบบอ่านแม่นยำ',
      description:
        'วางกระดาษบนพื้นเรียบ แสงสม่ำเสมอ ให้เห็นกรอบสี่เหลี่ยมดำทั้ง 4 มุมครบถ้วน ระบบจะล็อกภาพและสแกนให้อัตโนมัติ หรือเลือกอัปโหลดรูปจากคลังภาพก็ได้ แล้วตรวจสอบความถูกต้องก่อนบันทึกคะแนน',
      actionHint: 'กด "เข้าใจแล้ว" เพื่อใช้งานเมื่อพร้อม',
    },
  ],

  study_helpers: [
    {
      id: 'helpers-tabs',
      selector: '[data-tour="helpers-tabs"]',
      badgeText: 'คลังสูตร & ตัวช่วย • 1/2',
      title: 'ครบ 6 กลุ่มวิชา เรียงตามความหลากหลาย',
      description:
        'เริ่มจาก คณิตศาสตร์ → ฟิสิกส์ → เคมี (ตารางธาตุ 118 ธาตุครบข้อมูล) → ชีววิทยา → ภาษาอังกฤษ → ไทย/สังคม & ความรู้ทั่วไป พร้อมแถบเครื่องคำนวณและกระดาษทด',
      actionHint: 'กด "ขั้นถัดไป" เพื่อดูวิธีเปิดคำอธิบายแต่ละสูตร',
    },
    {
      id: 'helpers-body',
      selector: '[data-tour="helpers-body"]',
      fallbackSelector: '[data-tour="helpers-tabs"]',
      badgeText: 'คลังสูตร & ตัวช่วย • 2/2',
      title: 'แตะที่สูตรใดก็ได้เพื่อดูวิธีใช้ & เครื่องคำนวณทีละขั้น',
      description:
        'ทุกสูตรแสดงเศษส่วนและสัญลักษณ์คณิตศาสตร์จริงแบบ KaTeX แตะที่การ์ดสูตรเพื่อเปิด "วิธีใช้ + ตัวอย่างโจทย์" กดดาวเพื่อปักหมุดสูตรที่ใช้บ่อย และลองใช้ Step-by-Step Solver คำนวณได้ทันที',
      actionHint: 'กด "เข้าใจแล้ว" เพื่อเริ่มใช้งานตัวช่วย',
    },
  ],

  create_sheet: [
    {
      id: 'create-tabs',
      selector: '[data-tour="create-tabs"]',
      badgeText: 'สร้างชุดใหม่ / สแกนด่วน • 1/1',
      title: 'สร้างกระดาษออนไลน์ 1 คลิก หรือสแกนด่วน',
      description:
        'แท็บแรกใช้สร้างชุดข้อสอบออนไลน์ใหม่ (ตั้งชื่อวิชา จำนวนข้อ และตัวเลือกเองได้ทันที) ส่วนแท็บที่สองใช้เลือกชุดที่มีเฉลยแล้วเพื่อเปิดกล้องสแกน OMR หรือดาวน์โหลดกระดาษคำตอบกลางไปปริ้นก่อน',
      actionHint: 'กด "เข้าใจแล้ว" เพื่อสร้างชุดข้อสอบของคุณ',
    },
  ],
};
