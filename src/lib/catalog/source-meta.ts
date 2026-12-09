import type { OfficialSourceType } from '@/types/domain';

export interface OfficialSourceMeta {
  type: OfficialSourceType;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export const OFFICIAL_SOURCE_META: Record<OfficialSourceType, OfficialSourceMeta> = {
  official_pdf: {
    type: 'official_pdf',
    shortLabel: 'PDF ข้อสอบจริงทางการ',
    description: 'ลิงก์ตรงไปยังไฟล์ PDF ข้อสอบและเฉลยที่หน่วยงานทางการเผยแพร่',
    badgeClass:
      'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
  },
  official_portal: {
    type: 'official_portal',
    shortLabel: 'หน้าคลังข้อสอบทางการ',
    description: 'ลิงก์ไปยังหน้ารวมคลังดาวน์โหลดข้อสอบเก่าของหน่วยงานเจ้าของข้อสอบ',
    badgeClass:
      'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30',
  },
  official_blueprint: {
    type: 'official_blueprint',
    shortLabel: 'Blueprint & ตัวอย่างข้อสอบทางการ',
    description: 'ลิงก์โครงสร้างข้อสอบ จำนวนข้อ และตัวอย่างโจทย์อย่างเป็นทางการ',
    badgeClass:
      'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30',
  },
  official_online_test: {
    type: 'official_online_test',
    shortLabel: 'ระบบฝึกสอบออนไลน์ทางการ',
    description: 'ลิงก์ตรงไปยังระบบทำข้อสอบออนไลน์ของหน่วยงานรัฐ/สถาบันการศึกษา',
    badgeClass:
      'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
  },
  community_book: {
    type: 'community_book',
    shortLabel: 'หนังสือ/ชุดฝึกทั่วไป',
    description: 'โครงสร้างกระดาษคำตอบและเฉลยสำหรับใช้คู่กับหนังสือหรือชีทเรียนของคุณ',
    badgeClass:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
  },
};

export function getOfficialSourceMeta(
  type?: OfficialSourceType | string | null
): OfficialSourceMeta {
  if (type && type in OFFICIAL_SOURCE_META) {
    return OFFICIAL_SOURCE_META[type as OfficialSourceType];
  }
  return OFFICIAL_SOURCE_META.official_portal;
}

export const OFFICIAL_SOURCE_OPTIONS: OfficialSourceMeta[] = [
  OFFICIAL_SOURCE_META.official_pdf,
  OFFICIAL_SOURCE_META.official_portal,
  OFFICIAL_SOURCE_META.official_blueprint,
  OFFICIAL_SOURCE_META.official_online_test,
  OFFICIAL_SOURCE_META.community_book,
];
