import { z } from 'zod';
import type { OmrSheetConfig } from './layout';

export interface UniversalOmrTemplate {
  id: string;
  title: string;
  subtitle: string;
  numQuestions: number;
  choices: string[];
  badge?: string;
  active: boolean;
}

export const UniversalOmrTemplateSchema = z.object({
  id: z.string().min(1).max(64),
  title: z.string().min(1).max(120),
  subtitle: z.string().max(160).default(''),
  numQuestions: z.number().int().min(1).max(100),
  choices: z.array(z.string().min(1).max(8)).min(2).max(5),
  badge: z.string().max(40).optional(),
  active: z.boolean().default(true),
});

export const UniversalOmrTemplateListSchema = z.array(UniversalOmrTemplateSchema).min(1).max(20);

export const UNIVERSAL_OMR_SETTINGS_KEY = 'universal_omr_templates_json';

export const DEFAULT_UNIVERSAL_OMR_TEMPLATES: UniversalOmrTemplate[] = [
  {
    id: 'uni-30-5',
    title: 'กระดาษคำตอบกลาง 30 ข้อ',
    subtitle: '5 ตัวเลือก 1–5 ใช้ได้กับข้อสอบ TCAS และ A-Level ทุกวิชา',
    numQuestions: 30,
    choices: ['1', '2', '3', '4', '5'],
    badge: 'ยอดนิยม',
    active: true,
  },
  {
    id: 'uni-50-4',
    title: 'กระดาษคำตอบกลาง 50 ข้อ',
    subtitle: '4 ตัวเลือก ก–ง สำหรับข้อสอบ ก.พ. ท้องถิ่น และสอบทั่วไป',
    numQuestions: 50,
    choices: ['ก', 'ข', 'ค', 'ง'],
    badge: 'มาตรฐาน',
    active: true,
  },
  {
    id: 'uni-100-4',
    title: 'กระดาษคำตอบชุดใหญ่ 100 ข้อ',
    subtitle: '4 ตัวเลือก A–D สำหรับ TOEIC และข้อสอบรวมชุดเต็ม',
    numQuestions: 100,
    choices: ['A', 'B', 'C', 'D'],
    badge: 'ชุดใหญ่',
    active: true,
  },
  {
    id: 'uni-25-5',
    title: 'กระดาษคำตอบแบบฝึก 25 ข้อ',
    subtitle: '5 ตัวเลือก 1–5 เหมาะกับฟิสิกส์ เคมี และคณิตศาสตร์',
    numQuestions: 25,
    choices: ['1', '2', '3', '4', '5'],
    badge: 'สายวิทย์',
    active: true,
  },
];

export function parseUniversalOmrTemplates(raw: string | null | undefined): UniversalOmrTemplate[] {
  if (!raw) return DEFAULT_UNIVERSAL_OMR_TEMPLATES;
  try {
    const parsed = UniversalOmrTemplateListSchema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // Fallback to defaults if corrupted
  }
  return DEFAULT_UNIVERSAL_OMR_TEMPLATES;
}

export function universalTemplateToSheetConfig(template: UniversalOmrTemplate): OmrSheetConfig {
  return {
    subjectName: template.title,
    chapterName: template.subtitle || 'กระดาษคำตอบส่วนกลางใช้ได้กับทุกข้อสอบ',
    numQuestions: template.numQuestions,
    choices: template.choices,
  };
}
