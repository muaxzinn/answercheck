'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Atom,
  Calculator,
  Clock,
  Dna,
  FileText,
  FlaskConical,
  Pause,
  Play,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import {
  convertUnit,
  evaluateExpression,
  UNIT_CATEGORIES,
  type UnitCategory,
} from '@/lib/helpers/calculator';
import {
  calculateMolarMass,
  computeCombinatorics,
  computePunnettSquare,
  computeQuickStats,
  PHYSICS_CONSTANTS,
  PHYSICS_FORMULAS,
  searchElements,
  solveQuadratic,
  transcribeAndTranslateDna,
} from '@/lib/helpers/stem-tools';
import type { FeatureFlags } from '@/types/domain';

type HelperTab = 'timer' | 'math' | 'physics' | 'chemistry' | 'biology' | 'scratchpad';

interface StudyHelpersDrawerProps {
  open: boolean;
  onClose: () => void;
  flags: FeatureFlags;
  totalQuestions: number;
  scratchpad: string;
  onScratchpadChange: (val: string) => void;
  elapsedSec: number;
  timerRunning: boolean;
  onToggleTimer: () => void;
  onResetTimer: () => void;
}

export function StudyHelpersDrawer({
  open,
  onClose,
  flags,
  totalQuestions,
  scratchpad,
  onScratchpadChange,
  elapsedSec,
  timerRunning,
  onToggleTimer,
  onResetTimer,
}: StudyHelpersDrawerProps) {
  const [tab, setTab] = useState<HelperTab>('timer');
  const [countdownMin, setCountdownMin] = useState(90);
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'countdown'>('stopwatch');

  // Math / Calculator state
  const [expr, setExpr] = useState('');
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const [calcOutput, setCalcOutput] = useState<string>('0');
  const [calcError, setCalcError] = useState<string | null>(null);
  const [quadA, setQuadA] = useState('1');
  const [quadB, setQuadB] = useState('-5');
  const [quadC, setQuadC] = useState('6');
  const [combN, setCombN] = useState('6');
  const [combR, setCombR] = useState('2');
  const [statsInput, setStatsInput] = useState('10, 20, 30, 40');

  // Physics Unit Converter state
  const [unitCat, setUnitCat] = useState<UnitCategory>('length');
  const [unitVal, setUnitVal] = useState('1');
  const [unitFrom, setUnitFrom] = useState('m');
  const [unitTo, setUnitTo] = useState('cm');

  // Chemistry state
  const [chemFormula, setChemFormula] = useState('H2SO4');
  const [elemQuery, setElemQuery] = useState('');

  // Biology state
  const [dnaInput, setDnaInput] = useState('ATGGCTTAA');
  const [p1Genotype, setP1Genotype] = useState('Aa');
  const [p2Genotype, setP2Genotype] = useState('Aa');

  useEffect(() => {
    const units = UNIT_CATEGORIES[unitCat].units;
    setUnitFrom(units[0].id);
    setUnitTo(units[1]?.id ?? units[0].id);
  }, [unitCat]);

  const quadRes = useMemo(
    () => solveQuadratic(Number(quadA), Number(quadB), Number(quadC)),
    [quadA, quadB, quadC]
  );
  const combRes = useMemo(
    () => computeCombinatorics(Number(combN), Number(combR)),
    [combN, combR]
  );
  const statsRes = useMemo(() => computeQuickStats(statsInput), [statsInput]);
  const molarRes = useMemo(() => calculateMolarMass(chemFormula), [chemFormula]);
  const elemMatches = useMemo(() => searchElements(elemQuery), [elemQuery]);
  const dnaRes = useMemo(() => transcribeAndTranslateDna(dnaInput), [dnaInput]);
  const punnettRes = useMemo(
    () => computePunnettSquare(p1Genotype, p2Genotype),
    [p1Genotype, p2Genotype]
  );

  if (!open) return null;

  const formatTime = (sec: number) => {
    const s = Math.max(0, sec);
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    return [hrs, mins, rem].map((v) => String(v).padStart(2, '0')).join(':');
  };

  const displaySec =
    timerMode === 'countdown' ? Math.max(0, countdownMin * 60 - elapsedSec) : elapsedSec;

  const runCalc = (nextExpr = expr) => {
    const res = evaluateExpression(nextExpr, angleMode);
    if (res.ok && res.formatted !== undefined) {
      setCalcOutput(res.formatted);
      setCalcError(null);
    } else {
      setCalcError(res.error || 'นิพจน์ไม่ถูกต้อง');
    }
  };

  const sendToCalc = (valExpr: string) => {
    setExpr((prev) => (prev ? `${prev}${valExpr}` : valExpr));
    setTab('math');
  };

  const converted = convertUnit(unitCat, Number(unitVal), unitFrom, unitTo);

  const tabs: Array<{ id: HelperTab; label: string; icon: typeof Clock; enabled: boolean }> = [
    { id: 'timer', label: 'เวลา', icon: Clock, enabled: flags.study_timer_enabled },
    { id: 'math', label: 'คณิต', icon: Calculator, enabled: flags.study_calculator_enabled },
    { id: 'physics', label: 'ฟิสิกส์', icon: Atom, enabled: flags.study_calculator_enabled },
    { id: 'chemistry', label: 'เคมี', icon: FlaskConical, enabled: flags.study_calculator_enabled },
    { id: 'biology', label: 'ชีวะ', icon: Dna, enabled: flags.study_calculator_enabled },
    { id: 'scratchpad', label: 'ทดเลข', icon: FileText, enabled: flags.study_scratchpad_enabled },
  ];

  return (
    <div className="fixed inset-0 z-50 lg:pointer-events-none flex items-end lg:items-stretch lg:justify-end">
      {/* Backdrop on Mobile/Tablet */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/45 lg:hidden"
        aria-hidden="true"
      />

      {/* Bottom Sheet on Mobile -> Docked Right Sidebar on Desktop */}
      <aside
        aria-label="ตัวช่วยครบทุกสายวิชา"
        className="relative z-10 pointer-events-auto w-full lg:w-[400px] max-h-[86dvh] lg:max-h-dvh bg-white dark:bg-[#161920] border-t lg:border-t-0 lg:border-l border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl lg:rounded-none flex flex-col"
      >
        <div className="pt-2.5 pb-1 flex justify-center lg:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="px-4 py-3 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold">ตัวช่วยครบทุกสายวิชา</h2>
            <p className="text-[11px] text-slate-500">คณิต • ฟิสิกส์ • เคมี • ชีวะ • จับเวลา • กระดาษทด</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตัวช่วย"
            className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* All-Subjects Tab Strip */}
        <div className="px-3 py-2 flex gap-1 overflow-x-auto border-b border-[#E5E5E0] dark:border-[#262B36]">
          {tabs
            .filter((t) => t.enabled)
            .map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-[38px] px-2.5 inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold border shrink-0 transition-colors ${
                    tab === t.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 pb-safe">
          {/* 1. TIMER */}
          {tab === 'timer' && flags.study_timer_enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTimerMode('stopwatch')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold border ${
                    timerMode === 'stopwatch'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'border-[#E5E5E0] dark:border-[#262B36]'
                  }`}
                >
                  จับเวลาเดินหน้า
                </button>
                <button
                  type="button"
                  onClick={() => setTimerMode('countdown')}
                  className={`min-h-[40px] rounded-lg text-xs font-semibold border ${
                    timerMode === 'countdown'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'border-[#E5E5E0] dark:border-[#262B36]'
                  }`}
                >
                  นับถอยหลังสอบ
                </button>
              </div>

              {timerMode === 'countdown' && (
                <div className="space-y-2 bg-[#F8F8F7] dark:bg-[#0F1115] p-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36]">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor="countdown-min" className="text-xs font-semibold">
                      เวลาสอบ (นาที)
                    </label>
                    <input
                      id="countdown-min"
                      type="number"
                      inputMode="numeric"
                      min={1}
                      max={300}
                      value={countdownMin}
                      onChange={(e) => setCountdownMin(Math.max(1, Number(e.target.value) || 1))}
                      className="w-24 min-h-[38px] px-2.5 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-bold text-center tabular-nums"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { label: 'Pomodoro 25น.', min: 25 },
                      { label: 'A-Level 90น.', min: 90 },
                      { label: 'TOEIC 120น.', min: 120 },
                      { label: 'TGAT 180น.', min: 180 },
                    ].map((p) => (
                      <button
                        key={p.min}
                        type="button"
                        onClick={() => setCountdownMin(p.min)}
                        className="px-2 py-1 rounded-md bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-[11px] font-semibold hover:border-indigo-500"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-6 rounded-xl bg-[#0F1115] text-white text-center space-y-1.5 border border-[#262B36]">
                <div className="text-4xl font-bold font-mono tabular-nums tracking-wider">
                  {formatTime(displaySec)}
                </div>
                <p className="text-xs text-slate-400 tabular-nums">
                  เฉลี่ย {totalQuestions > 0 ? Math.round(elapsedSec / totalQuestions) : 0} วินาที/ข้อ • {totalQuestions} ข้อ
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onToggleTimer}
                  className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{timerRunning ? 'หยุดชั่วคราว' : 'เริ่มจับเวลา'}</span>
                </button>
                <button
                  type="button"
                  onClick={onResetTimer}
                  aria-label="รีเซ็ตเวลา"
                  className="w-12 min-h-[46px] inline-flex items-center justify-center rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B]"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* 2. MATH — Scientific Calculator + Quadratic + Combinatorics + Stats */}
          {tab === 'math' && flags.study_calculator_enabled && (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-500">เครื่องคิดเลขวิทยาศาสตร์</span>
                  <button
                    type="button"
                    onClick={() => setAngleMode((m) => (m === 'deg' ? 'rad' : 'deg'))}
                    className="px-2.5 py-1 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono font-semibold"
                  >
                    {angleMode.toUpperCase()}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-[#0F1115] text-right border border-[#262B36] space-y-1">
                  <input
                    type="text"
                    value={expr}
                    onChange={(e) => setExpr(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') runCalc();
                    }}
                    placeholder="เช่น sin(30) + sqrt(16)"
                    className="w-full bg-transparent text-right text-base sm:text-sm text-slate-300 focus:outline-none font-mono"
                  />
                  <div className="text-2xl font-bold font-mono tabular-nums text-white truncate">
                    {calcOutput}
                  </div>
                  {calcError && <p className="text-xs text-rose-400">{calcError}</p>}
                </div>

                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    'sin(', 'cos(', 'tan(', 'sqrt(',
                    'log(', 'ln(', '^', 'pi',
                    '7', '8', '9', '/',
                    '4', '5', '6', '*',
                    '1', '2', '3', '-',
                    '0', '.', '(', ')',
                  ].map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setExpr((prev) => prev + key)}
                      className="min-h-[42px] rounded-lg bg-[#F8F8F7] hover:bg-slate-200 dark:bg-[#1D212B] dark:hover:bg-[#262B36] border border-[#E5E5E0] dark:border-[#262B36] text-xs sm:text-sm font-semibold font-mono tabular-nums"
                    >
                      {key}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setExpr('');
                      setCalcOutput('0');
                      setCalcError(null);
                    }}
                    className="min-h-[42px] rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold"
                  >
                    C
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpr((p) => p.slice(0, -1))}
                    className="min-h-[42px] rounded-lg bg-slate-200 dark:bg-[#262B36] text-xs font-bold"
                  >
                    DEL
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpr((p) => p + '+')}
                    className="min-h-[42px] rounded-lg bg-[#F8F8F7] dark:bg-[#1D212B] border border-[#E5E5E0] dark:border-[#262B36] text-sm font-bold font-mono"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => runCalc()}
                    className="min-h-[42px] rounded-lg bg-indigo-600 text-white text-sm font-bold"
                  >
                    =
                  </button>
                </div>
              </div>

              {/* Quadratic Solver */}
              <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
                <span className="block text-xs font-bold text-slate-500">
                  แก้สมการกำลังสอง (ax² + bx + c = 0)
                </span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: 'a', val: quadA, set: setQuadA },
                    { label: 'b', val: quadB, set: setQuadB },
                    { label: 'c', val: quadC, set: setQuadC },
                  ].map((item) => (
                    <label key={item.label} className="block">
                      <span className="text-[11px] font-mono text-slate-500">{item.label}</span>
                      <input
                        type="number"
                        inputMode="decimal"
                        value={item.val}
                        onChange={(e) => item.set(e.target.value)}
                        className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold tabular-nums"
                      />
                    </label>
                  ))}
                </div>
                <div className="p-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs space-y-1 font-mono tabular-nums">
                  {quadRes.ok ? (
                    <>
                      <p className="font-bold text-indigo-600 dark:text-indigo-400">
                        {quadRes.rootsLabel}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Δ = {quadRes.discriminant} • จุดยอด {quadRes.vertex}
                      </p>
                    </>
                  ) : (
                    <p className="text-rose-500">{quadRes.error}</p>
                  )}
                </div>
              </div>

              {/* Combinatorics nCr / nPr */}
              <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
                <span className="block text-xs font-bold text-slate-500">
                  ความน่าจะเป็น &amp; จัดหมู่ (n!, nPr, nCr)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] font-mono text-slate-500">n (0–20)</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={combN}
                      onChange={(e) => setCombN(e.target.value)}
                      className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold tabular-nums"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] font-mono text-slate-500">r</span>
                    <input
                      type="number"
                      inputMode="numeric"
                      value={combR}
                      onChange={(e) => setCombR(e.target.value)}
                      className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold tabular-nums"
                    />
                  </label>
                </div>
                {combRes.ok ? (
                  <div className="grid grid-cols-3 gap-1.5 text-center font-mono tabular-nums">
                    <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                      <div className="text-[10px] text-slate-500">nCr</div>
                      <div className="text-xs font-bold">{combRes.nCr.toLocaleString()}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                      <div className="text-[10px] text-slate-500">nPr</div>
                      <div className="text-xs font-bold">{combRes.nPr.toLocaleString()}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                      <div className="text-[10px] text-slate-500">n!</div>
                      <div className="text-xs font-bold truncate">{combRes.nFact.toLocaleString()}</div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-rose-500">{combRes.error}</p>
                )}
              </div>

              {/* Quick Statistics */}
              <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                <span className="block text-xs font-bold text-slate-500">
                  สถิติเบื้องต้น (ค่าเฉลี่ย / มัธยฐาน / SD)
                </span>
                <input
                  type="text"
                  value={statsInput}
                  onChange={(e) => setStatsInput(e.target.value)}
                  placeholder="เช่น 10, 20, 30, 40"
                  className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs font-mono"
                />
                {statsRes.ok && (
                  <div className="grid grid-cols-3 gap-1.5 text-center font-mono tabular-nums text-xs">
                    <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                      <div className="text-[10px] text-slate-500">Mean</div>
                      <div className="font-bold">{statsRes.mean}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                      <div className="text-[10px] text-slate-500">Median</div>
                      <div className="font-bold">{statsRes.median}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                      <div className="text-[10px] text-slate-500">SD (σ)</div>
                      <div className="font-bold">{statsRes.sd}</div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. PHYSICS — Unit Converter + SI Constants + Key Formulas */}
          {tab === 'physics' && flags.study_calculator_enabled && (
            <div className="space-y-5">
              {/* Unit Converter */}
              <div className="space-y-2.5">
                <span className="block text-xs font-bold text-slate-500">แปลงหน่วย SI ฟิสิกส์</span>
                <select
                  value={unitCat}
                  onChange={(e) => setUnitCat(e.target.value as UnitCategory)}
                  className="w-full min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-semibold"
                >
                  {(Object.keys(UNIT_CATEGORIES) as UnitCategory[]).map((k) => (
                    <option key={k} value={k}>
                      {UNIT_CATEGORIES[k].name}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    inputMode="decimal"
                    value={unitVal}
                    onChange={(e) => setUnitVal(e.target.value)}
                    className="min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold tabular-nums"
                  />
                  <div className="min-h-[42px] px-3 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-sm font-mono font-bold tabular-nums text-indigo-700 dark:text-indigo-300 flex items-center justify-end">
                    {converted !== null ? converted : '—'}
                  </div>
                  <select
                    value={unitFrom}
                    onChange={(e) => setUnitFrom(e.target.value)}
                    className="min-h-[38px] px-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-medium"
                  >
                    {UNIT_CATEGORIES[unitCat].units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                  <select
                    value={unitTo}
                    onChange={(e) => setUnitTo(e.target.value)}
                    className="min-h-[38px] px-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-medium"
                  >
                    {UNIT_CATEGORIES[unitCat].units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* SI Constants */}
              <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                <span className="block text-xs font-bold text-slate-500">
                  ค่าคงตัวฟิสิกส์ (แตะเพื่อส่งเข้าเครื่องคิดเลข)
                </span>
                <div className="space-y-1.5">
                  {PHYSICS_CONSTANTS.map((c) => (
                    <button
                      key={c.symbol}
                      type="button"
                      onClick={() => sendToCalc(c.expr)}
                      className="w-full px-3 py-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-500 flex items-center justify-between gap-2 text-left"
                    >
                      <div className="min-w-0">
                        <span className="font-mono font-bold text-xs text-indigo-600 dark:text-indigo-400">
                          {c.symbol}
                        </span>{' '}
                        <span className="text-xs text-slate-600 dark:text-slate-300">{c.name}</span>
                      </div>
                      <span className="text-[11px] font-mono font-semibold tabular-nums shrink-0">
                        {c.value} <span className="text-slate-400">{c.unit}</span>
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Formulas */}
              <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                <span className="block text-xs font-bold text-slate-500">สรุปสูตรฟิสิกส์ออกสอบบ่อย</span>
                <div className="space-y-1.5">
                  {PHYSICS_FORMULAS.map((f) => (
                    <div
                      key={f.topic}
                      className="px-3 py-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]"
                    >
                      <div className="text-[11px] font-bold text-slate-500">{f.topic}</div>
                      <div className="text-xs font-mono mt-0.5">{f.eq}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. CHEMISTRY — Molar Mass Calculator & Searchable Periodic Table */}
          {tab === 'chemistry' && flags.study_calculator_enabled && (
            <div className="space-y-5">
              <div className="space-y-2.5">
                <span className="block text-xs font-bold text-slate-500">
                  คำนวณมวลโมเลกุล (Molar Mass • รองรับวงเล็บและไฮเดรต)
                </span>
                <input
                  type="text"
                  value={chemFormula}
                  onChange={(e) => setChemFormula(e.target.value)}
                  placeholder="เช่น H2SO4, Ca(OH)2, CuSO4.5H2O"
                  className="w-full min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold"
                />
                <div className="flex flex-wrap gap-1.5">
                  {['H2O', 'H2SO4', 'Ca(OH)2', 'C6H12O6', 'CuSO4.5H2O'].map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setChemFormula(f)}
                      className="px-2 py-1 rounded bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-[11px] font-mono hover:border-indigo-500"
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {molarRes.ok ? (
                  <div className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-500">มวลโมเลกุลรวม</span>
                      <button
                        type="button"
                        onClick={() => sendToCalc(String(molarRes.molarMass))}
                        title="ส่งค่าเข้าเครื่องคิดเลข"
                        className="text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400 hover:underline"
                      >
                        {molarRes.molarMass} g/mol
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 pt-1 border-t border-black/[0.06] dark:border-white/[0.06]">
                      {molarRes.breakdown.map((b) => (
                        <div
                          key={b.symbol}
                          className="text-[11px] font-mono flex items-center justify-between px-2 py-1 rounded bg-white dark:bg-[#161920]"
                        >
                          <span className="font-bold">
                            {b.symbol} × {b.count}
                          </span>
                          <span className="text-slate-500 tabular-nums">{b.percent}%</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-rose-500">{molarRes.error}</p>
                )}
              </div>

              {/* Searchable Periodic Table */}
              <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
                <span className="block text-xs font-bold text-slate-500">
                  ตารางธาตุออกสอบ (ค้นหาชื่อ / สัญลักษณ์ / เลขอะตอม)
                </span>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={elemQuery}
                    onChange={(e) => setElemQuery(e.target.value)}
                    placeholder="เช่น Fe, 26, เหล็ก, ออกซิเจน..."
                    className="w-full min-h-[40px] pl-8 pr-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs"
                  />
                </div>
                <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
                  {elemMatches.map((el) => (
                    <button
                      key={el.z}
                      type="button"
                      onClick={() => sendToCalc(String(el.mass))}
                      className="w-full px-3 py-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] hover:border-indigo-500 flex items-center justify-between gap-2 text-left"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 h-9 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] flex flex-col items-center justify-center shrink-0">
                          <span className="text-[9px] text-slate-400 leading-none">{el.z}</span>
                          <span className="text-xs font-bold font-mono text-indigo-600 dark:text-indigo-400">
                            {el.symbol}
                          </span>
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">{el.nameTh}</div>
                          <div className="text-[10px] text-slate-500 truncate">
                            {el.nameEn} • {el.group}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold tabular-nums shrink-0">
                        {el.mass}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. BIOLOGY — DNA->mRNA->Amino Acid Codon Translator & Punnett Square */}
          {tab === 'biology' && flags.study_calculator_enabled && (
            <div className="space-y-5">
              {/* Codon Translator */}
              <div className="space-y-2.5">
                <span className="block text-xs font-bold text-slate-500">
                  แปลงรหัสพันธุกรรม (DNA / mRNA → กรดอะมิโน)
                </span>
                <input
                  type="text"
                  value={dnaInput}
                  onChange={(e) => setDnaInput(e.target.value)}
                  placeholder="เช่น ATGGCTTAA หรือ AUGGCUUAA"
                  className="w-full min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono uppercase tracking-wider"
                />
                {dnaRes.ok ? (
                  <div className="p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                    <div className="text-[11px] text-slate-500">
                      mRNA: <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{dnaRes.codons.join(' - ')}</span>
                      {dnaRes.remainder ? <span className="text-slate-400"> (+{dnaRes.remainder})</span> : null}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {dnaRes.aminoAcids.map((aa, i) => (
                        <span
                          key={`${dnaRes.codons[i]}-${i}`}
                          className={`px-2 py-1 rounded-md text-xs font-mono font-bold border ${
                            aa === 'STOP'
                              ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'
                              : aa.includes('Start')
                                ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                                : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36]'
                          }`}
                        >
                          {dnaRes.codons[i]} → {aa}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-rose-500">{dnaRes.error}</p>
                )}
              </div>

              {/* Punnett Square */}
              <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2.5">
                <span className="block text-xs font-bold text-slate-500">
                  ตารางพันเนตต์ (พันธุศาสตร์เมนเดล 1 ยีน)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-slate-500">พ่อ (Parent 1)</span>
                    <input
                      type="text"
                      maxLength={2}
                      value={p1Genotype}
                      onChange={(e) => setP1Genotype(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold text-center"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-slate-500">แม่ (Parent 2)</span>
                    <input
                      type="text"
                      maxLength={2}
                      value={p2Genotype}
                      onChange={(e) => setP2Genotype(e.target.value)}
                      className="w-full min-h-[40px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold text-center"
                    />
                  </label>
                </div>

                {punnettRes.ok ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-3 gap-1 text-center font-mono text-xs">
                      <div className="p-2 text-slate-400">×</div>
                      <div className="p-2 font-bold bg-indigo-50 dark:bg-indigo-500/15 rounded-lg">
                        {punnettRes.p2Alleles[0]}
                      </div>
                      <div className="p-2 font-bold bg-indigo-50 dark:bg-indigo-500/15 rounded-lg">
                        {punnettRes.p2Alleles[1]}
                      </div>
                      <div className="p-2 font-bold bg-indigo-50 dark:bg-indigo-500/15 rounded-lg">
                        {punnettRes.p1Alleles[0]}
                      </div>
                      <div className="p-2 font-bold bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] rounded-lg">
                        {punnettRes.grid[0][0]}
                      </div>
                      <div className="p-2 font-bold bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] rounded-lg">
                        {punnettRes.grid[0][1]}
                      </div>
                      <div className="p-2 font-bold bg-indigo-50 dark:bg-indigo-500/15 rounded-lg">
                        {punnettRes.p1Alleles[1]}
                      </div>
                      <div className="p-2 font-bold bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] rounded-lg">
                        {punnettRes.grid[1][0]}
                      </div>
                      <div className="p-2 font-bold bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] rounded-lg">
                        {punnettRes.grid[1][1]}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-[11px] space-y-1 tabular-nums">
                      <div>
                        <strong>Genotype:</strong>{' '}
                        {Object.entries(punnettRes.genotypeCounts)
                          .map(([g, c]) => `${g} (${(c / 4) * 100}%)`)
                          .join(' • ')}
                      </div>
                      <div>
                        <strong>Phenotype:</strong> เด่น {punnettRes.dominantPercent}% : ด้อย{' '}
                        {punnettRes.recessivePercent}%
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-rose-500">{punnettRes.error}</p>
                )}
              </div>
            </div>
          )}

          {/* 6. SCRATCHPAD */}
          {tab === 'scratchpad' && flags.study_scratchpad_enabled && (
            <div className="space-y-2 h-full flex flex-col">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                บันทึกอัตโนมัติในแคชเบราว์เซอร์สำหรับบทนี้
              </p>
              <textarea
                value={scratchpad}
                onChange={(e) => onScratchpadChange(e.target.value)}
                placeholder="จดสูตร วิธีคิด หรือข้อควรจำ..."
                className="flex-1 min-h-[280px] w-full p-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm leading-relaxed focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
