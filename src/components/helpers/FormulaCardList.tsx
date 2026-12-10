'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  ChevronDown,
  Lightbulb,
  Search,
  Variable,
  X,
} from 'lucide-react';
import type { FormulaGroup, FormulaItem } from '@/lib/helpers/reference-bank';
import { MathFormula } from './MathFormula';

interface FormulaCardListProps {
  groups: readonly FormulaGroup[];
  accentColor?: 'blue' | 'indigo' | 'emerald' | 'amber';
  searchPlaceholder?: string;
}

const ACCENT_MAP = {
  blue: {
    topic: 'text-[#2563EB] dark:text-blue-400',
    badge: 'bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-300',
    ring: 'border-[#2563EB]/40 dark:border-blue-400/40',
  },
  indigo: {
    topic: 'text-indigo-600 dark:text-indigo-400',
    badge: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
    ring: 'border-indigo-400/50 dark:border-indigo-400/40',
  },
  emerald: {
    topic: 'text-emerald-600 dark:text-emerald-400',
    badge: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    ring: 'border-emerald-400/50 dark:border-emerald-400/40',
  },
  amber: {
    topic: 'text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300',
    ring: 'border-amber-400/50 dark:border-amber-400/40',
  },
} as const;

function hasGuideDetails(item: FormulaItem): boolean {
  return Boolean(item.variables || item.usage || item.example || item.tip);
}

export function FormulaCardList({
  groups,
  accentColor = 'indigo',
  searchPlaceholder = 'ค้นหาสูตร หัวข้อ หรือตัวแปร...',
}: FormulaCardListProps) {
  const [query, setQuery] = useState('');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const accent = ACCENT_MAP[accentColor];

  const filteredGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return groups;
    return groups
      .map((g) => {
        const topicMatches = g.topic.toLowerCase().includes(q);
        const matchingItems = topicMatches
          ? g.items
          : g.items.filter(
              (item) =>
                (item.label || '').toLowerCase().includes(q) ||
                item.tex.toLowerCase().includes(q) ||
                (item.variables || '').toLowerCase().includes(q) ||
                (item.usage || '').toLowerCase().includes(q) ||
                (item.example || '').toLowerCase().includes(q)
            );
        return { ...g, items: matchingItems };
      })
      .filter((g) => g.items.length > 0);
  }, [groups, query]);

  return (
    <div className="space-y-3">
      {/* Live Formula Search */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          className="w-full min-h-[38px] pl-8 pr-8 rounded-xl bg-white dark:bg-[#13161D] border border-[#E5E5E0] dark:border-[#262B36] text-xs focus:outline-none focus:border-[#2563EB]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="ล้างคำค้นหา"
            className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-400 absolute right-1.5 top-1/2 -translate-y-1/2"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 px-0.5">
        แตะที่สูตรใดก็ได้เพื่อเปิดดูความหมายตัวแปร วิธีใช้ ตัวอย่างแทนค่า และจุดควรระวัง
      </p>

      {filteredGroups.length === 0 ? (
        <div className="p-6 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-center text-xs text-slate-500">
          ไม่พบสูตรที่ตรงกับ &ldquo;{query}&rdquo;
        </div>
      ) : (
        <div className="space-y-3">
          {filteredGroups.map((group) => (
            <div
              key={group.topic}
              className="p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2"
            >
              <div className={`text-xs font-bold tracking-tight ${accent.topic}`}>
                {group.topic}
              </div>
              <div className="space-y-1.5">
                {group.items.map((item, idx) => {
                  const key = `${group.topic}::${idx}`;
                  const isOpen = expandedKey === key;
                  const detailed = hasGuideDetails(item);

                  return (
                    <div
                      key={key}
                      className={`rounded-xl bg-white dark:bg-[#161920] border transition-colors overflow-hidden ${
                        isOpen
                          ? accent.ring
                          : 'border-black/[0.05] dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-slate-600'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setExpandedKey(isOpen ? null : key)}
                        className="w-full text-left px-3 py-2.5 space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 leading-snug">
                            {item.label || `สูตรที่ ${idx + 1}`}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 ${
                              isOpen ? accent.badge : 'text-slate-400'
                            }`}
                          >
                            <span>{isOpen ? 'ซ่อนวิธีใช้' : 'วิธีใช้'}</span>
                            <ChevronDown
                              className={`w-3 h-3 transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </span>
                        </div>
                        <div className="text-sm text-slate-900 dark:text-slate-100">
                          <MathFormula tex={item.tex} />
                        </div>
                      </button>

                      {isOpen && (
                        <div className="px-3 pb-3 pt-2 border-t border-black/[0.05] dark:border-white/[0.06] bg-[#FAFAFA] dark:bg-[#11141B] space-y-2 text-xs leading-relaxed">
                          {detailed ? (
                            <>
                              {item.variables && (
                                <div className="flex items-start gap-2">
                                  <Variable className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="font-bold text-slate-700 dark:text-slate-200">
                                      ตัวแปรและหน่วย:{' '}
                                    </span>
                                    <span className="text-slate-600 dark:text-slate-300">
                                      {item.variables}
                                    </span>
                                  </div>
                                </div>
                              )}
                              {item.usage && (
                                <div className="flex items-start gap-2">
                                  <BookOpen className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="font-bold text-slate-700 dark:text-slate-200">
                                      วิธีใช้:{' '}
                                    </span>
                                    <span className="text-slate-600 dark:text-slate-300">
                                      {item.usage}
                                    </span>
                                  </div>
                                </div>
                              )}
                              {item.example && (
                                <div className="flex items-start gap-2 p-2 rounded-lg bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200/60 dark:border-blue-500/20">
                                  <Lightbulb className="w-3.5 h-3.5 text-[#2563EB] dark:text-blue-400 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="font-bold text-blue-900 dark:text-blue-200">
                                      ตัวอย่างแทนค่า:{' '}
                                    </span>
                                    <span className="text-blue-900/90 dark:text-blue-100">
                                      {item.example}
                                    </span>
                                  </div>
                                </div>
                              )}
                              {item.tip && (
                                <div className="flex items-start gap-2 p-2 rounded-lg bg-amber-50/80 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/25">
                                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                                  <div className="min-w-0">
                                    <span className="font-bold text-amber-900 dark:text-amber-200">
                                      จุดควรระวัง:{' '}
                                    </span>
                                    <span className="text-amber-900/90 dark:text-amber-100">
                                      {item.tip}
                                    </span>
                                  </div>
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="flex items-start gap-2 text-slate-600 dark:text-slate-300">
                              <BookOpen className="w-3.5 h-3.5 text-[#2563EB] shrink-0 mt-0.5" />
                              <span>
                                ระบุตัวแปรที่โจทย์ให้มาและแปลงหน่วยให้อยู่ในระบบเดียวกันก่อนแทนค่าลงในสมการ{' '}
                                <strong>{item.label || group.topic}</strong>
                              </span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
