import {
  createCatalogBook,
  deleteCatalogBook,
  listCatalogBooks,
  type UpsertCatalogBookInput,
} from './catalog';
import type { SqlAdapter } from './db';

const LEGACY_PLACEHOLDER_TITLES = new Set([
  'แนวข้อสอบ A-Level คณิตศาสตร์ประยุกต์ 1 (โครงสร้างมาตรฐาน ทปอ.)',
  'แนวข้อสอบ TGAT ความถนัดทั่วไป (การสื่อสารอังกฤษ & การคิดอย่างมีเหตุผล)',
  'ตะลุยโจทย์ฟิสิกส์ ม.ปลาย (กลศาสตร์ คลื่น และไฟฟ้า)',
  'เตรียมสอบ ก.พ. ภาค ก. (ความสามารถทั่วไป • ภาษาไทย • อังกฤษ)',
]);

function makeKey(pairs: Array<[number, string]>): Record<number, string> {
  const out: Record<number, string> = {};
  for (const [q, a] of pairs) out[q] = a;
  return out;
}

function keyFromDigits(digits: string): Record<number, string> {
  const clean = digits.replace(/[^1-5]/g, '');
  const out: Record<number, string> = {};
  for (let i = 0; i < clean.length; i++) {
    out[i + 1] = clean[i];
  }
  return out;
}

export const STARTER_CATALOG_BOOKS: UpsertCatalogBookInput[] = [
  {
    title: 'TGAT 2 เล่มสีขาว',
    requiredTier: 'pro',
    subjectCategory: 'TGAT 2 การคิดอย่างมีเหตุผล',
    publisher: 'คลังเฉลย AnswerCheck',
    edition: 'ครบ 7 ชุด • เฉลยพร้อมตรวจ',
    description:
      'ชุดเฉลยกระดาษคำตอบ TGAT 2 เล่มสีขาว ครบทั้ง 7 ชุด (ชุดที่ 1 – ชุดที่ 7) ตัวเลือก 1–5 พร้อมตรวจคะแนนอัตโนมัติทันที',
    coverAccent: 'indigo',
    sourceUrl: '',
    sourceType: 'official_portal',
    sourceLabel: 'คลังเฉลยมาตรฐาน TGAT 2 เล่มสีขาว',
    published: true,
    chapters: [
      {
        title: 'ชุดที่ 1',
        numQuestions: 80,
        choices: ['1', '2', '3', '4', '5'],
        answerKey: keyFromDigits('54314353352343224412315141145221533541121152423551222154151245455514155133551244'),
      },
      {
        title: 'ชุดที่ 2',
        numQuestions: 80,
        choices: ['1', '2', '3', '4', '5'],
        answerKey: keyFromDigits('45244135125124422313312524123534415524253151445514243523543142431232552532325511'),
      },
      {
        title: 'ชุดที่ 3',
        numQuestions: 80,
        choices: ['1', '2', '3', '4', '5'],
        answerKey: keyFromDigits('11355235452154423125513455423252513515523143215421321523541143323414121442542355'),
      },
      {
        title: 'ชุดที่ 4',
        numQuestions: 79,
        choices: ['1', '2', '3', '4', '5'],
        answerKey: keyFromDigits('5343423453134252525524353421145533453142114522345141345341125231113133545521254'),
      },
      {
        title: 'ชุดที่ 5',
        numQuestions: 80,
        choices: ['1', '2', '3', '4', '5'],
        answerKey: keyFromDigits('55345425334134333513551434122124213445122253144322554544153112354543352544134525'),
      },
      {
        title: 'ชุดที่ 6',
        numQuestions: 80,
        choices: ['1', '2', '3', '4', '5'],
        answerKey: keyFromDigits('24442314554444453215145423425155545315443231542122522512452522312445243312241542'),
      },
      {
        title: 'ชุดที่ 7',
        numQuestions: 80,
        choices: ['1', '2', '3', '4', '5'],
        answerKey: keyFromDigits('14223134353512323345533512352241535412551325432144534513513255344131522423532124'),
      },
    ],
  },
  {
    title: 'ข้อสอบจริง A-Level TCAS69 — สายวิทย์-คณิต (พร้อมคลังเฉลยทางการ ทปอ.)',
    subjectCategory: 'A-Level (ทปอ.)',
    publisher: 'ที่ประชุมอธิการบดีแห่งประเทศไทย (ทปอ.)',
    edition: 'TCAS69 • สอบ มี.ค. 2569',
    description:
      'รวมลิงก์ตรงไปยังไฟล์ PDF ข้อสอบจริงพร้อมเฉลยจากเว็บทางการ mytcas.com (คณิต 1, ฟิสิกส์, เคมี, ชีววิทยา) พร้อมบรรจุตารางเฉลยทางการส่วนปรนัยครบทุกข้อในคลังเฉลยของ AnswerCheck — ดาวน์โหลดไฟล์จาก ทปอ. แล้วอัปโหลดเปิด Split-Screen ทำคู่กระดาษคำตอบและตรวจคะแนนอัตโนมัติได้ทันที',
    coverAccent: 'indigo',
    sourceUrl: 'https://www.mytcas.com/answers-t69/',
    sourceType: 'official_pdf',
    sourceLabel: 'mytcas.com — หน้ารวมข้อสอบจริง A-Level TCAS69 พร้อมเฉลยทางการ',
    published: true,
    chapters: [
      {
        title: 'รหัส 61 คณิตศาสตร์ประยุกต์ 1 (ตอนที่ 1 ปรนัย 25 ข้อ • เฉลยทางการครบ)',
        numQuestions: 25,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://assets.mytcas.com/69/answer/tcas69-math1-a-level.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการ ทปอ. — A-Level 61 คณิต 1 (15 มี.ค. 2569)',
        answerKey: makeKey([
          [1, '3'], [2, '1'], [3, '5'], [4, '5'], [5, '4'],
          [6, '5'], [7, '4'], [8, '1'], [9, '2'], [10, '1'],
          [11, '5'], [12, '1'], [13, '5'], [14, '2'], [15, '2'],
          [16, '4'], [17, '3'], [18, '1'], [19, '3'], [20, '4'],
          [21, '4'], [22, '2'], [23, '3'], [24, '2'], [25, '3'],
        ]),
      },
      {
        title: 'รหัส 64 ฟิสิกส์ (ตอนที่ 1 ปรนัย 25 ข้อ • เฉลยทางการครบ)',
        numQuestions: 25,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://assets.mytcas.com/69/answer/tcas69-phy-a-level.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการ ทปอ. — A-Level 64 ฟิสิกส์ (14 มี.ค. 2569)',
        answerKey: makeKey([
          [1, '4'], [2, '1'], [3, '1'], [4, '2'], [5, '1'],
          [6, '3'], [7, '4'], [8, '2'], [9, '3'], [10, '5'],
          [11, '1'], [12, '3'], [13, '3'], [14, '5'], [15, '4'],
          [16, '5'], [17, '5'], [18, '3'], [19, '1'], [20, '1'],
          [21, '5'], [22, '4'], [23, '5'], [24, '3'], [25, '3'],
        ]),
      },
      {
        title: 'รหัส 65 เคมี (ตอนที่ 1 ปรนัย 30 ข้อ • ข้อ 2 ทปอ.ให้ฟรี)',
        numQuestions: 30,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://assets.mytcas.com/69/answer/tcas69-chem-a-level.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการ ทปอ. — A-Level 65 เคมี (15 มี.ค. 2569)',
        answerKey: makeKey([
          [1, '5'], [3, '2'], [4, '1'], [5, '5'],
          [6, '1'], [7, '4'], [8, '3'], [9, '2'], [10, '2'],
          [11, '4'], [12, '3'], [13, '2'], [14, '4'], [15, '2'],
          [16, '2'], [17, '3'], [18, '1'], [19, '4'], [20, '2'],
          [21, '1'], [22, '3'], [23, '3'], [24, '5'], [25, '1'],
          [26, '4'], [27, '4'], [28, '2'], [29, '3'], [30, '1'],
        ]),
      },
      {
        title: 'รหัส 66 ชีววิทยา (ส่วนปรนัย 35 ข้อ • เฉลยทางการครบ)',
        numQuestions: 35,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://assets.mytcas.com/69/answer/tcas69-bio-a-level.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการ ทปอ. — A-Level 66 ชีววิทยา (14 มี.ค. 2569)',
        answerKey: makeKey([
          [1, '1'], [2, '1'], [3, '2'], [4, '3'], [5, '4'],
          [6, '5'], [7, '4'], [8, '4'], [9, '1'], [10, '5'],
          [11, '3'], [12, '3'], [13, '5'], [14, '2'], [15, '2'],
          [16, '5'], [17, '1'], [18, '2'], [19, '2'], [20, '1'],
          [21, '3'], [22, '5'], [23, '2'], [24, '4'], [25, '2'],
          [26, '4'], [27, '4'], [28, '3'], [29, '1'], [30, '5'],
          [31, '4'], [32, '3'], [33, '5'], [34, '3'], [35, '1'],
        ]),
      },
    ],
  },
  {
    title: 'ข้อสอบจริง A-Level TCAS69 — อังกฤษ • ไทย • สังคม (พร้อมคลังเฉลยทางการ ทปอ.)',
    subjectCategory: 'A-Level (ทปอ.)',
    publisher: 'ที่ประชุมอธิการบดีแห่งประเทศไทย (ทปอ.)',
    edition: 'TCAS69 • สอบ มี.ค. 2569',
    description:
      'ลิงก์ตรง PDF ข้อสอบจริงวิชาสายภาษาและสังคมจาก ทปอ. (ภาษาอังกฤษ 80 ข้อ, ภาษาไทย 50 ข้อ, สังคมศึกษา 50 ข้อ) บรรจุเฉลยทางการครบทุกข้อในคลังเฉลย พร้อมตรวจคะแนนอัตโนมัติทั้งแบบฝนดิจิทัลและสแกน OMR',
    coverAccent: 'sky',
    sourceUrl: 'https://www.mytcas.com/answers-t69/',
    sourceType: 'official_pdf',
    sourceLabel: 'mytcas.com — หน้ารวมข้อสอบจริง A-Level TCAS69 พร้อมเฉลยทางการ',
    published: true,
    chapters: [
      {
        title: 'รหัส 82 ภาษาอังกฤษ (ปรนัย 4 ตัวเลือก 80 ข้อ • ข้อ 25, 53 ฟรี)',
        numQuestions: 80,
        choices: ['1', '2', '3', '4'],
        sourceUrl: 'https://assets.mytcas.com/69/answer/tcas69-eng-a-level.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการ ทปอ. — A-Level 82 ภาษาอังกฤษ (15 มี.ค. 2569)',
        answerKey: makeKey([
          [1, '1'], [2, '2'], [3, '3'], [4, '2'], [5, '1'], [6, '4'], [7, '1'], [8, '3'], [9, '1'], [10, '2'],
          [11, '4'], [12, '2'], [13, '4'], [14, '1'], [15, '2'], [16, '3'], [17, '2'], [18, '4'], [19, '1'], [20, '2'],
          [21, '3'], [22, '4'], [23, '2'], [24, '1'], [26, '4'], [27, '3'], [28, '4'], [29, '2'], [30, '1'],
          [31, '3'], [32, '4'], [33, '2'], [34, '3'], [35, '1'], [36, '3'], [37, '1'], [38, '1'], [39, '4'], [40, '4'],
          [41, '2'], [42, '1'], [43, '2'], [44, '3'], [45, '3'], [46, '1'], [47, '2'], [48, '3'], [49, '3'], [50, '3'],
          [51, '2'], [52, '3'], [54, '1'], [55, '2'], [56, '2'], [57, '1'], [58, '4'], [59, '3'], [60, '2'],
          [61, '2'], [62, '2'], [63, '3'], [64, '1'], [65, '1'], [66, '1'], [67, '3'], [68, '4'], [69, '2'], [70, '3'],
          [71, '2'], [72, '3'], [73, '3'], [74, '4'], [75, '4'], [76, '4'], [77, '1'], [78, '4'], [79, '3'], [80, '4'],
        ]),
      },
      {
        title: 'รหัส 81 ภาษาไทย (ปรนัย 5 ตัวเลือก 50 ข้อ • ข้อ 26 ทปอ.ให้ฟรี)',
        numQuestions: 50,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://assets.mytcas.com/69/answer/tcas69-thai-a-level.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการ ทปอ. — A-Level 81 ภาษาไทย (14 มี.ค. 2569)',
        answerKey: makeKey([
          [1, '3'], [2, '3'], [3, '3'], [4, '1'], [5, '5'], [6, '1'], [7, '1'], [8, '5'], [9, '4'], [10, '5'],
          [11, '4'], [12, '5'], [13, '5'], [14, '5'], [15, '4'], [16, '4'], [17, '4'], [18, '3'], [19, '4'], [20, '3'],
          [21, '1'], [22, '4'], [23, '5'], [24, '2'], [25, '4'], [27, '2'], [28, '3'], [29, '2'], [30, '4'],
          [31, '4'], [32, '5'], [33, '1'], [34, '2'], [35, '5'], [36, '5'], [37, '4'], [38, '5'], [39, '2'], [40, '5'],
          [41, '1'], [42, '5'], [43, '5'], [44, '1'], [45, '4'], [46, '2'], [47, '5'], [48, '5'], [49, '1'], [50, '3'],
        ]),
      },
      {
        title: 'รหัส 70 สังคมศึกษา (ปรนัย 5 ตัวเลือก 50 ข้อ • เฉลยทางการครบ)',
        numQuestions: 50,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://assets.mytcas.com/69/answer/tcas69-soc-a-level.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการ ทปอ. — A-Level 70 สังคมศึกษา (14 มี.ค. 2569)',
        answerKey: makeKey([
          [1, '1'], [2, '5'], [3, '3'], [4, '3'], [5, '5'], [6, '4'], [7, '3'], [8, '4'], [9, '1'], [10, '2'],
          [11, '1'], [12, '4'], [13, '2'], [14, '3'], [15, '1'], [16, '1'], [17, '2'], [18, '2'], [19, '3'], [20, '4'],
          [21, '5'], [22, '5'], [23, '2'], [24, '5'], [25, '3'], [26, '1'], [27, '4'], [28, '5'], [29, '3'], [30, '2'],
          [31, '2'], [32, '3'], [33, '5'], [34, '4'], [35, '1'], [36, '4'], [37, '3'], [38, '2'], [39, '2'], [40, '5'],
          [41, '1'], [42, '2'], [43, '4'], [44, '4'], [45, '1'], [46, '1'], [47, '4'], [48, '3'], [49, '5'], [50, '5'],
        ]),
      },
    ],
  },
  {
    title: 'โครงสร้างและตัวอย่างข้อสอบ TGAT / TPAT (Official MyTCAS Blueprint)',
    subjectCategory: 'TGAT / TPAT (ทปอ.)',
    publisher: 'ที่ประชุมอธิการบดีแห่งประเทศไทย (ทปอ.)',
    edition: 'Official Exam Blueprint',
    description:
      'ลิงก์ทางการไปยังหน้า Test Blueprint ของ ทปอ. เพื่อดูโครงสร้างข้อสอบ จำนวนข้อจริง และตัวอย่างข้อสอบ TGAT1–3 และ TPAT3 พร้อมกระดาษคำตอบมาตรฐานตรงตามจำนวนข้อจริง',
    coverAccent: 'emerald',
    sourceUrl: 'https://www.mytcas.com/blueprint/',
    sourceType: 'official_blueprint',
    sourceLabel: 'mytcas.com/blueprint — โครงสร้างข้อสอบและตัวอย่างโจทย์ทางการ',
    published: true,
    chapters: [
      {
        title: 'TGAT1 (91) การสื่อสารภาษาอังกฤษ — 60 ข้อ (4 ตัวเลือก)',
        numQuestions: 60,
        choices: ['1', '2', '3', '4'],
        sourceUrl: 'https://www.mytcas.com/blueprint/tgat1-91/',
        sourceType: 'official_blueprint',
        sourceLabel: 'Blueprint ทางการ ทปอ. — TGAT1 (91)',
      },
      {
        title: 'TGAT2 (92) การคิดอย่างมีเหตุผล — 80 ข้อ (5 ตัวเลือก)',
        numQuestions: 80,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://www.mytcas.com/blueprint/tgat2-92/',
        sourceType: 'official_blueprint',
        sourceLabel: 'Blueprint ทางการ ทปอ. — TGAT2 (92)',
      },
      {
        title: 'TPAT3 (30) ความถนัดด้านวิทยาศาสตร์ เทคโนโลยี และวิศวกรรม — 70 ข้อ',
        numQuestions: 70,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://www.mytcas.com/blueprint/tpat3-30/',
        sourceType: 'official_blueprint',
        sourceLabel: 'Blueprint ทางการ ทปอ. — TPAT3 (30)',
      },
    ],
  },
  {
    title: 'คลังข้อสอบเก่า O-NET ป.6 • ม.3 • ม.6 พร้อมเฉลยทางการ (สทศ. NIETS)',
    subjectCategory: 'O-NET (สทศ.)',
    publisher: 'สถาบันทดสอบทางการศึกษาแห่งชาติ (สทศ.)',
    edition: 'Official NIETS Archive',
    description:
      'ตัวกลางเชื่อมตรงไปยังหน้าคลังดาวน์โหลดข้อสอบ O-NET พร้อมเฉลยคำตอบอย่างเป็นทางการของ สทศ. ทุกปีการศึกษา — โหลด PDF จาก สทศ. แล้วอัปโหลดเปิด Split-Screen ฝึกทำได้ทันที',
    coverAccent: 'amber',
    sourceUrl: 'https://www.niets.or.th/th/catalog/view/630',
    sourceType: 'official_portal',
    sourceLabel: 'niets.or.th — คลังดาวน์โหลดข้อสอบและเฉลย O-NET ทางการ',
    published: true,
    chapters: [
      {
        title: 'กระดาษคำตอบ O-NET ม.6 (ปรนัย 5 ตัวเลือก • 40 ข้อ)',
        numQuestions: 40,
        choices: ['1', '2', '3', '4', '5'],
        sourceUrl: 'https://www.niets.or.th/th/catalog/view/630',
        sourceType: 'official_portal',
        sourceLabel: 'หน้าดาวน์โหลด O-NET สทศ.',
      },
      {
        title: 'กระดาษคำตอบ O-NET ม.3 / ป.6 (ปรนัย 4 ตัวเลือก • 40 ข้อ)',
        numQuestions: 40,
        choices: ['1', '2', '3', '4'],
        sourceUrl: 'https://www.niets.or.th/th/catalog/view/630',
        sourceType: 'official_portal',
        sourceLabel: 'หน้าดาวน์โหลด O-NET สทศ.',
      },
    ],
  },
  {
    title: 'คลังข้อสอบคัดเลือกโอลิมปิกวิชาการ สอวน. ค่าย 1 (มูลนิธิ สอวน.)',
    subjectCategory: 'สอวน. (POSN)',
    publisher: 'มูลนิธิ สอวน. (POSN Foundation)',
    edition: 'Official POSN Exam Bank',
    description:
      'ลิงก์ตรงไปยังคลังข้อสอบคัดเลือกเข้าค่าย 1 สอวน. อย่างเป็นทางการแยกตามสาขา (คณิตศาสตร์, ฟิสิกส์, เคมี, ชีววิทยา, คอมพิวเตอร์) พร้อมกระดาษคำตอบสำหรับซ้อมจับเวลาจริง',
    coverAccent: 'rose',
    sourceUrl: 'https://www.posn.or.th/examination/',
    sourceType: 'official_portal',
    sourceLabel: 'posn.or.th/examination — คลังข้อสอบ สอวน. อย่างเป็นทางการ',
    published: true,
    chapters: [
      {
        title: 'สอวน. คณิตศาสตร์ (คลังข้อสอบทางการ)',
        numQuestions: 30,
        choices: ['ก', 'ข', 'ค', 'ง'],
        sourceUrl: 'https://www.posn.or.th/projects/academic-olympiad/mo/examination/?exam_category=83',
        sourceType: 'official_portal',
        sourceLabel: 'คลังข้อสอบ สอวน. สาขาคณิตศาสตร์',
      },
      {
        title: 'สอวน. ฟิสิกส์ (คลังข้อสอบทางการ)',
        numQuestions: 30,
        choices: ['ก', 'ข', 'ค', 'ง'],
        sourceUrl: 'https://www.posn.or.th/projects/academic-olympiad/pho/examination/?exam_category=86',
        sourceType: 'official_portal',
        sourceLabel: 'คลังข้อสอบ สอวน. สาขาฟิสิกส์',
      },
      {
        title: 'สอวน. เคมี (คลังข้อสอบทางการ)',
        numQuestions: 50,
        choices: ['ก', 'ข', 'ค', 'ง'],
        sourceUrl: 'https://www.posn.or.th/projects/academic-olympiad/cho/examination/?exam_category=88',
        sourceType: 'official_portal',
        sourceLabel: 'คลังข้อสอบ สอวน. สาขาเคมี',
      },
      {
        title: 'สอวน. ชีววิทยา (คลังข้อสอบทางการ)',
        numQuestions: 100,
        choices: ['ก', 'ข', 'ค', 'ง', 'จ'],
        sourceUrl: 'https://www.posn.or.th/projects/academic-olympiad/bo/examination/?exam_category=83',
        sourceType: 'official_portal',
        sourceLabel: 'คลังข้อสอบ สอวน. สาขาชีววิทยา',
      },
    ],
  },
  {
    title: 'ศูนย์รวมพอร์ทัลข้อสอบทางการ — ETS TOEIC • สสวท. • สำนักงาน ก.พ.',
    subjectCategory: 'TOEIC / ก.พ. / สสวท.',
    publisher: 'ETS • สสวท. (IPST) • สำนักงาน ก.พ. (OCSC)',
    edition: 'Official Free Portals',
    description:
      'รวมลิงก์ทางการแจกฟรีจาก 3 หน่วยงานมาตรฐาน: ไฟล์ PDF ข้อสอบตัวอย่าง TOEIC จาก ETS, ระบบทำข้อสอบออนไลน์ฟรีของ สสวท. และพอร์ทัลสมัครสอบ/ตัวอย่างข้อสอบ ภาค ก. สำนักงาน ก.พ.',
    coverAccent: 'indigo',
    sourceUrl: 'https://www.ets.org/pdfs/toeic/toeic-listening-reading-sample-test.pdf',
    sourceType: 'official_online_test',
    sourceLabel: 'ETS / IPST / OCSC — ลิงก์ข้อสอบและพอร์ทัลทางการ',
    published: true,
    chapters: [
      {
        title: 'ETS TOEIC Listening & Reading Sample Test (Official PDF)',
        numQuestions: 50,
        choices: ['A', 'B', 'C', 'D'],
        sourceUrl: 'https://www.ets.org/pdfs/toeic/toeic-listening-reading-sample-test.pdf',
        sourceType: 'official_pdf',
        sourceLabel: 'PDF ทางการจาก ETS — TOEIC Sample Test',
      },
      {
        title: 'ระบบทดสอบออนไลน์ สสวท. (IPST Online Testing)',
        numQuestions: 30,
        choices: ['ก', 'ข', 'ค', 'ง'],
        sourceUrl: 'https://onlinetesting.ipst.ac.th/',
        sourceType: 'official_online_test',
        sourceLabel: 'onlinetesting.ipst.ac.th — ระบบสอบออนไลน์ สสวท.',
      },
      {
        title: 'พอร์ทัลสอบ ก.พ. ภาค ก. (สำนักงาน ก.พ. Official Portal)',
        numQuestions: 50,
        choices: ['ก', 'ข', 'ค', 'ง'],
        sourceUrl: 'https://job.ocsc.go.th/portal/',
        sourceType: 'official_portal',
        sourceLabel: 'job.ocsc.go.th — พอร์ทัลทางการสำนักงาน ก.พ.',
      },
    ],
  },
];

export async function seedStarterCatalogBooks(
  db: SqlAdapter,
  options: { removeLegacyPlaceholders?: boolean } = { removeLegacyPlaceholders: true }
): Promise<{ addedCount: number; skippedCount: number; removedLegacyCount: number }> {
  const existing = await listCatalogBooks(db, { publishedOnly: false });

  let removedLegacyCount = 0;
  if (options.removeLegacyPlaceholders !== false) {
    for (const b of existing) {
      if (LEGACY_PLACEHOLDER_TITLES.has(b.title.trim())) {
        await deleteCatalogBook(db, b.id);
        removedLegacyCount++;
      }
    }
  }

  const remaining = removedLegacyCount > 0 ? await listCatalogBooks(db, { publishedOnly: false }) : existing;
  const existingTitles = new Set(remaining.map((b) => b.title.trim().toLowerCase()));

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

  return { addedCount, skippedCount, removedLegacyCount };
}
