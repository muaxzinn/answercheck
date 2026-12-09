'use client';

import { useMemo, useState } from 'react';
import { Calculator, Search } from 'lucide-react';
import {
  PERIODIC_CATEGORIES,
  PERIODIC_ELEMENTS,
  searchElements,
  type ElementCategory,
  type PeriodicElement,
} from '@/lib/helpers/periodic-table';

interface PeriodicTableWidgetProps {
  onSendMassToCalc: (massStr: string) => void;
}

export function PeriodicTableWidget({ onSendMassToCalc }: PeriodicTableWidgetProps) {
  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState<ElementCategory | 'all'>('all');
  const [selected, setSelected] = useState<PeriodicElement>(PERIODIC_ELEMENTS[0]);

  const matchSet = useMemo(() => {
    const q = query.trim();
    if (!q && selectedCat === 'all') return null;
    const list = q ? searchElements(q) : PERIODIC_ELEMENTS;
    return new Set(
      list
        .filter((e) => selectedCat === 'all' || e.category === selectedCat)
        .map((e) => e.z)
    );
  }, [query, selectedCat]);

  const mainGrid = useMemo(() => {
    const map = new Map<string, PeriodicElement>();
    for (const el of PERIODIC_ELEMENTS) {
      if (el.col > 0) map.set(`${el.period}-${el.col}`, el);
    }
    return map;
  }, []);

  const lanthanides = useMemo(
    () => PERIODIC_ELEMENTS.filter((e) => e.z >= 57 && e.z <= 71),
    []
  );
  const actinides = useMemo(
    () => PERIODIC_ELEMENTS.filter((e) => e.z >= 89 && e.z <= 103),
    []
  );

  const selCatMeta = PERIODIC_CATEGORIES[selected.category];

  return (
    <div className="space-y-3">
      {/* Search & Category Filter */}
      <div className="space-y-2">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              const next = e.target.value;
              setQuery(next);
              const hits = searchElements(next);
              if (next.trim() && hits.length > 0) setSelected(hits[0]);
            }}
            placeholder="ค้นหาธาตุทั้ง 118 ธาตุ (เช่น Fe, 26, ทองคำ, ออกซิเจน)..."
            className="w-full min-h-[40px] pl-8 pr-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap gap-1">
          <button
            type="button"
            onClick={() => setSelectedCat('all')}
            className={`px-2 py-1 rounded-md text-[10px] font-semibold border ${
              selectedCat === 'all'
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-transparent'
                : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300'
            }`}
          >
            ทั้งหมด (118)
          </button>
          {(Object.keys(PERIODIC_CATEGORIES) as ElementCategory[]).map((cat) => {
            const meta = PERIODIC_CATEGORIES[cat];
            const active = selectedCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCat(active ? 'all' : cat)}
                className={`px-2 py-1 rounded-md text-[10px] font-semibold border inline-flex items-center gap-1 ${
                  active
                    ? meta.cellCls
                    : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300'
                }`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dotCls}`} />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Element Detailed Inspector */}
      <div className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-14 h-14 rounded-xl border flex flex-col items-center justify-center shrink-0 ${selCatMeta.cellCls}`}
            >
              <span className="text-[10px] font-mono leading-none opacity-80">{selected.z}</span>
              <span className="text-xl font-bold font-mono leading-tight">{selected.symbol}</span>
              <span className="text-[9px] font-mono opacity-80 tabular-nums">{selected.mass}</span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-sm font-bold">{selected.nameTh}</span>
                <span className="text-xs text-slate-500">({selected.nameEn})</span>
              </div>
              <span
                className={`inline-block mt-1 px-2 py-0.5 rounded border text-[10px] font-semibold ${selCatMeta.cellCls}`}
              >
                {selCatMeta.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSendMassToCalc(String(selected.mass))}
            className="min-h-[34px] px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold inline-flex items-center gap-1 shrink-0"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>ส่งมวล</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
          <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
            <div className="text-[10px] text-slate-500">มวลอะตอม (u)</div>
            <div className="font-mono font-bold tabular-nums">{selected.mass}</div>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
            <div className="text-[10px] text-slate-500">คาบ / หมู่ / บล็อก</div>
            <div className="font-mono font-bold">
              คาบ {selected.period} • {selected.col > 0 ? `หมู่ ${selected.col}` : 'f-block'} ({selected.block})
            </div>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
            <div className="text-[10px] text-slate-500">สถานะ / ค่า EN</div>
            <div className="font-semibold">
              {selected.state} • {selected.en !== null ? `EN ${selected.en}` : 'EN —'}
            </div>
          </div>
          <div className="col-span-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
            <div className="text-[10px] text-slate-500">การจัดเรียงอิเล็กตรอน</div>
            <div className="font-mono font-bold">{selected.config}</div>
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36]">
            <div className="text-[10px] text-slate-500">เลขออกซิเดชัน</div>
            <div className="font-mono font-bold">{selected.ox}</div>
          </div>
        </div>
      </div>

      {/* Real 18-Column IUPAC Periodic Table Grid (Smooth horizontal scroll on narrow screens) */}
      <div tabIndex={0} role="region" aria-label="ตารางธาตุ 118 ธาตุ 18 หมู่" className="rounded-xl border border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#13161D] p-2.5 overflow-x-auto">
        <div className="min-w-[680px] space-y-1">
          {/* Group Header Numbers 1..18 */}
          <div className="grid gap-1" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}>
            {Array.from({ length: 18 }, (_, i) => (
              <div
                key={i + 1}
                className="text-center text-[9px] font-mono font-bold text-slate-400 tabular-nums"
              >
                {i + 1}
              </div>
            ))}
          </div>

          {/* Periods 1..7 */}
          {Array.from({ length: 7 }, (_, pIdx) => {
            const period = pIdx + 1;
            return (
              <div
                key={period}
                className="grid gap-1"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                {Array.from({ length: 18 }, (_, cIdx) => {
                  const col = cIdx + 1;
                  if (period === 6 && col === 3) {
                    return (
                      <div
                        key="lan-slot"
                        className="h-10 rounded border border-dashed border-pink-300 dark:border-pink-500/40 flex items-center justify-center text-[8px] font-mono text-pink-600 dark:text-pink-300"
                      >
                        57–71
                      </div>
                    );
                  }
                  if (period === 7 && col === 3) {
                    return (
                      <div
                        key="act-slot"
                        className="h-10 rounded border border-dashed border-fuchsia-300 dark:border-fuchsia-500/40 flex items-center justify-center text-[8px] font-mono text-fuchsia-600 dark:text-fuchsia-300"
                      >
                        89–103
                      </div>
                    );
                  }
                  const el = mainGrid.get(`${period}-${col}`);
                  if (!el) return <div key={`empty-${period}-${col}`} className="h-10" />;
                  const catMeta = PERIODIC_CATEGORIES[el.category];
                  const dimmed = matchSet !== null && !matchSet.has(el.z);
                  const isSel = selected.z === el.z;
                  return (
                    <button
                      key={el.z}
                      type="button"
                      onClick={() => setSelected(el)}
                      title={`${el.z} ${el.symbol} — ${el.nameTh} (${el.mass})`}
                      className={`h-10 rounded border flex flex-col items-center justify-center leading-none transition-opacity ${
                        catMeta.cellCls
                      } ${dimmed ? 'opacity-20' : 'opacity-100'} ${
                        isSel ? 'ring-2 ring-indigo-600 dark:ring-indigo-400 z-10' : ''
                      }`}
                    >
                      <span className="text-[8px] font-mono opacity-75 tabular-nums">{el.z}</span>
                      <span className="text-[11px] font-bold font-mono mt-0.5">{el.symbol}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}

          {/* Lanthanides (57-71) & Actinides (89-103) */}
          <div className="pt-2 space-y-1">
            {[
              { label: 'La–Lu', list: lanthanides },
              { label: 'Ac–Lr', list: actinides },
            ].map((row) => (
              <div
                key={row.label}
                className="grid gap-1"
                style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))' }}
              >
                <div className="col-span-3 flex items-center justify-end pr-2 text-[9px] font-mono font-bold text-slate-400">
                  {row.label}
                </div>
                {row.list.map((el) => {
                  const catMeta = PERIODIC_CATEGORIES[el.category];
                  const dimmed = matchSet !== null && !matchSet.has(el.z);
                  const isSel = selected.z === el.z;
                  return (
                    <button
                      key={el.z}
                      type="button"
                      onClick={() => setSelected(el)}
                      title={`${el.z} ${el.symbol} — ${el.nameTh} (${el.mass})`}
                      className={`h-10 rounded border flex flex-col items-center justify-center leading-none transition-opacity ${
                        catMeta.cellCls
                      } ${dimmed ? 'opacity-20' : 'opacity-100'} ${
                        isSel ? 'ring-2 ring-indigo-600 dark:ring-indigo-400 z-10' : ''
                      }`}
                    >
                      <span className="text-[8px] font-mono opacity-75 tabular-nums">{el.z}</span>
                      <span className="text-[11px] font-bold font-mono mt-0.5">{el.symbol}</span>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
