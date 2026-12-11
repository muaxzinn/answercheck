import type { AccessKeyTier, CatalogRequiredTier } from '@/types/domain';

export type UserEffectiveTier = 'free' | AccessKeyTier;

const TIER_ORDER: Record<CatalogRequiredTier, number> = {
  free: 0,
  standard: 1,
  pro: 2,
  beta: 3,
  admin: 4,
};

export function tierRank(tier?: string | null): number {
  if (!tier) return 0;
  return TIER_ORDER[tier as CatalogRequiredTier] ?? 0;
}

export function canAccessTier(
  userTier: UserEffectiveTier | string | null | undefined,
  requiredTier: CatalogRequiredTier | string | null | undefined
): boolean {
  return tierRank(userTier || 'free') >= tierRank(requiredTier || 'free');
}

export const TIER_META: Record<
  CatalogRequiredTier,
  { label: string; shortLabel: string; badgeClass: string; desc: string }
> = {
  free: {
    label: 'ฟรี (Free)',
    shortLabel: 'FREE',
    badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300',
    desc: 'ใช้งานกระดาษคำตอบออนไลน์ ปริ้น PDF ตัวช่วย และคลังข้อสอบทางการฟรี (A-Level)',
  },
  standard: {
    label: 'ทั่วไป (Standard)',
    shortLabel: 'STANDARD',
    badgeClass: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300',
    desc: 'ปลดล็อกคลังข้อสอบระดับทั่วไปและซิงก์อัปเดตเฉลย',
  },
  pro: {
    label: 'โปร (Pro)',
    shortLabel: 'PRO',
    badgeClass: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    desc: 'ปลดล็อกคลังหนังสือพิเศษทั้งหมด (เช่น TGAT 2 เล่มสีขาว) และฟีเจอร์พิเศษครบชุด',
  },
  beta: {
    label: 'เบต้า (Beta)',
    shortLabel: 'BETA',
    badgeClass: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
    desc: 'สิทธิ์เทียบเท่า Pro พร้อมทดลองคลังและฟีเจอร์รุ่นทดสอบก่อนใคร',
  },
  admin: {
    label: 'แอดมิน (Admin)',
    shortLabel: 'ADMIN',
    badgeClass: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    desc: 'สิทธิ์สูงสุด เข้าถึงคลังพิเศษและคุณสมบัติทั้งหมด 100%',
  },
};
