'use client';

import { useMemo, useState } from 'react';
import {
  solveHardyWeinberg,
  solveIdealGas,
  solveLensMirror,
  solveSuvat,
  type StepSolverResult,
} from '@/lib/helpers/step-solvers';

function parseOptNum(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function StepResultBox({ res }: { res: StepSolverResult }) {
  if (!res.ok) {
    return (
      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        {res.error}
      </p>
    );
  }
  return (
    <div className="space-y-2 pt-1">
      <div className="text-[11px] font-semibold text-[#2563EB] dark:text-blue-400">
        สูตรที่ใช้: {res.formulaUsed}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
        {Object.entries(res.values).map(([k, v]) => (
          <div
            key={k}
            className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#161920] border border-black/[0.06] dark:border-white/[0.07]"
          >
            <div className="text-[10px] text-slate-500 truncate">{k}</div>
            <div className="text-xs font-bold font-mono tabular-nums text-slate-900 dark:text-white truncate">
              {v}
            </div>
          </div>
        ))}
      </div>
      <ol className="space-y-1 p-2.5 rounded-lg bg-blue-50/70 dark:bg-blue-500/10 border border-blue-200/60 dark:border-blue-500/20 text-[11px] text-blue-950 dark:text-blue-100 leading-relaxed">
        {res.steps.map((st, idx) => (
          <li key={idx}>{st}</li>
        ))}
      </ol>
    </div>
  );
}

export function SuvatSolverCard() {
  const [u, setU] = useState('0');
  const [v, setV] = useState('');
  const [a, setA] = useState('2');
  const [s, setS] = useState('');
  const [t, setT] = useState('5');

  const res = useMemo(
    () =>
      solveSuvat({
        u: parseOptNum(u),
        v: parseOptNum(v),
        a: parseOptNum(a),
        s: parseOptNum(s),
        t: parseOptNum(t),
      }),
    [u, v, a, s, t]
  );

  return (
    <div className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-bold">คำนวณ 5 สูตรสุวัตร (กรอก 3 ตัว หาอีก 2 ตัวอัตโนมัติ)</div>
        <button
          type="button"
          onClick={() => {
            setU('');
            setV('');
            setA('');
            setS('');
            setT('');
          }}
          className="text-[11px] font-semibold text-slate-500 hover:text-[#2563EB]"
        >
          ล้างค่า
        </button>
      </div>
      <div className="grid grid-cols-5 gap-1.5">
        {(
          [
            ['u (m/s)', u, setU],
            ['v (m/s)', v, setV],
            ['a (m/s²)', a, setA],
            ['s (m)', s, setS],
            ['t (s)', t, setT],
          ] as const
        ).map(([lbl, val, setter]) => (
          <label key={lbl} className="block space-y-0.5">
            <span className="text-[10px] font-semibold text-slate-500 block truncate">{lbl}</span>
            <input
              type="number"
              step="any"
              value={val}
              onChange={(e) => setter(e.target.value)}
              placeholder="?"
              className="w-full min-h-[34px] px-2 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono tabular-nums"
            />
          </label>
        ))}
      </div>
      <StepResultBox res={res} />
    </div>
  );
}

export function LensMirrorSolverCard() {
  const [f, setF] = useState('10');
  const [s, setS] = useState('15');
  const [sPrime, setSPrime] = useState('');

  const res = useMemo(
    () =>
      solveLensMirror({
        f: parseOptNum(f),
        s: parseOptNum(s),
        sPrime: parseOptNum(sPrime),
      }),
    [f, s, sPrime]
  );

  return (
    <div className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-bold">คำนวณสมการเลนส์ &amp; กระจก (1/f = 1/s + 1/s′)</div>
        <button
          type="button"
          onClick={() => {
            setF('');
            setS('');
            setSPrime('');
          }}
          className="text-[11px] font-semibold text-slate-500 hover:text-[#2563EB]"
        >
          ล้างค่า
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ['โฟกัส f (cm)', f, setF],
            ['ระยะวัตถุ s (cm)', s, setS],
            ['ระยะภาพ s′ (cm)', sPrime, setSPrime],
          ] as const
        ).map(([lbl, val, setter]) => (
          <label key={lbl} className="block space-y-0.5">
            <span className="text-[10px] font-semibold text-slate-500 block truncate">{lbl}</span>
            <input
              type="number"
              step="any"
              value={val}
              onChange={(e) => setter(e.target.value)}
              placeholder="?"
              className="w-full min-h-[34px] px-2 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono tabular-nums"
            />
          </label>
        ))}
      </div>
      <StepResultBox res={res} />
    </div>
  );
}

export function IdealGasSolverCard() {
  const [P, setP] = useState('');
  const [V, setV] = useState('24.63');
  const [n, setN] = useState('1');
  const [Tc, setTc] = useState('27');

  const res = useMemo(
    () =>
      solveIdealGas({
        P: parseOptNum(P),
        V: parseOptNum(V),
        n: parseOptNum(n),
        T_celsius: parseOptNum(Tc),
      }),
    [P, V, n, Tc]
  );

  return (
    <div className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="text-xs font-bold">คำนวณแก๊สอุดมคติ PV = nRT (กรอก 3 ตัว แปลง °C→K ให้อัตโนมัติ)</div>
        <button
          type="button"
          onClick={() => {
            setP('');
            setV('');
            setN('');
            setTc('');
          }}
          className="text-[11px] font-semibold text-slate-500 hover:text-[#2563EB]"
        >
          ล้างค่า
        </button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(
          [
            ['P (atm)', P, setP],
            ['V (L)', V, setV],
            ['n (mol)', n, setN],
            ['T (°C)', Tc, setTc],
          ] as const
        ).map(([lbl, val, setter]) => (
          <label key={lbl} className="block space-y-0.5">
            <span className="text-[10px] font-semibold text-slate-500 block truncate">{lbl}</span>
            <input
              type="number"
              step="any"
              value={val}
              onChange={(e) => setter(e.target.value)}
              placeholder="?"
              className="w-full min-h-[34px] px-2 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono tabular-nums"
            />
          </label>
        ))}
      </div>
      <StepResultBox res={res} />
    </div>
  );
}

export function HardyWeinbergSolverCard() {
  const [mode, setMode] = useState<'q2_pct' | 'q'>('q2_pct');
  const [val, setVal] = useState('1');

  const res = useMemo(
    () => solveHardyWeinberg({ mode, value: Number(val) }),
    [mode, val]
  );

  return (
    <div className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-xs font-bold">คำนวณสมดุลฮาร์ดี–ไวน์เบิร์ก (หาพาหะ 2pq อัตโนมัติ)</div>
        <div className="inline-flex rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] p-0.5 text-[10px]">
          <button
            type="button"
            onClick={() => {
              setMode('q2_pct');
              setVal('1');
            }}
            className={`px-2 py-0.5 rounded font-semibold ${
              mode === 'q2_pct' ? 'bg-emerald-600 text-white' : 'text-slate-500'
            }`}
          >
            กรอก % ลักษณะด้อย (q²)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('q');
              setVal('0.2');
            }}
            className={`px-2 py-0.5 rounded font-semibold ${
              mode === 'q' ? 'bg-emerald-600 text-white' : 'text-slate-500'
            }`}
          >
            กรอกค่า q (0–1)
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          step="any"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          className="w-32 min-h-[34px] px-2.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono font-bold tabular-nums"
        />
        <span className="text-xs text-slate-500">
          {mode === 'q2_pct' ? '% ของประชากรที่เป็นลักษณะด้อย (aa)' : 'ความถี่อัลลีลด้อย q'}
        </span>
      </div>
      <StepResultBox res={res} />
    </div>
  );
}
