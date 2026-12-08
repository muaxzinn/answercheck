import type { AccentThemeKey } from '@/types/domain';

export interface AccentPalette {
  name: string;
  swatch: string;
  btn: string;
  solid: string;
  bubbleActive: string;
  badge: string;
  bar: string;
  cardActive: string;
}

export const ACCENT_THEMES: Record<AccentThemeKey, AccentPalette> = {
  indigo: {
    name: 'คราม',
    swatch: 'bg-indigo-600',
    btn: 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white',
    solid: 'bg-indigo-600 text-white',
    bubbleActive: 'bg-indigo-600 text-white border-indigo-600',
    badge: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
    bar: 'bg-indigo-600',
    cardActive: 'bg-indigo-50/50 border-indigo-200 dark:bg-indigo-950/20 dark:border-indigo-500/35',
  },
  emerald: {
    name: 'มรกต',
    swatch: 'bg-emerald-600',
    btn: 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white',
    solid: 'bg-emerald-600 text-white',
    bubbleActive: 'bg-emerald-600 text-white border-emerald-600',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    bar: 'bg-emerald-600',
    cardActive: 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-500/35',
  },
  sky: {
    name: 'ฟ้า',
    swatch: 'bg-sky-600',
    btn: 'bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white',
    solid: 'bg-sky-600 text-white',
    bubbleActive: 'bg-sky-600 text-white border-sky-600',
    badge: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
    bar: 'bg-sky-600',
    cardActive: 'bg-sky-50/50 border-sky-200 dark:bg-sky-950/20 dark:border-sky-500/35',
  },
  rose: {
    name: 'กุหลาบ',
    swatch: 'bg-rose-600',
    btn: 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white',
    solid: 'bg-rose-600 text-white',
    bubbleActive: 'bg-rose-600 text-white border-rose-600',
    badge: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    bar: 'bg-rose-600',
    cardActive: 'bg-rose-50/50 border-rose-200 dark:bg-rose-950/20 dark:border-rose-500/35',
  },
  amber: {
    name: 'อำพัน',
    swatch: 'bg-amber-600',
    btn: 'bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white',
    solid: 'bg-amber-600 text-white',
    bubbleActive: 'bg-amber-600 text-white border-amber-600',
    badge: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
    bar: 'bg-amber-600',
    cardActive: 'bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-500/35',
  },
};
