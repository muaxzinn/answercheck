'use client';

import { useEffect, useState } from 'react';
import { Calculator, Clock, FileText, Pause, Play, RotateCcw, X } from 'lucide-react';
import {
  convertUnit,
  evaluateExpression,
  UNIT_CATEGORIES,
  type UnitCategory,
} from '@/lib/helpers/calculator';
import type { FeatureFlags } from '@/types/domain';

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
  const [tab, setTab] = useState<'timer' | 'calc' | 'scratchpad'>('timer');
  const [countdownMin, setCountdownMin] = useState(30);
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'countdown'>('stopwatch');

  // Calculator state
  const [expr, setExpr] = useState('');
  const [angleMode, setAngleMode] = useState<'deg' | 'rad'>('deg');
  const [calcOutput, setCalcOutput] = useState<string>('0');
  const [calcError, setCalcError] = useState<string | null>(null);

  // Unit converter state
  const [unitCat, setUnitCat] = useState<UnitCategory>('length');
  const [unitVal, setUnitVal] = useState('1');
  const [unitFrom, setUnitFrom] = useState('m');
  const [unitTo, setUnitTo] = useState('cm');

  useEffect(() => {
    const units = UNIT_CATEGORIES[unitCat].units;
    setUnitFrom(units[0].id);
    setUnitTo(units[1]?.id ?? units[0].id);
  }, [unitCat]);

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

  const converted = convertUnit(unitCat, Number(unitVal), unitFrom, unitTo);

  return (
    <div className="fixed inset-0 z-50 lg:pointer-events-none flex items-end lg:items-stretch lg:justify-end">
      {/* Backdrop on Mobile/Tablet */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/45 lg:hidden"
        aria-hidden="true"
      />

      {/* Bottom Sheet on Mobile -> Docked Right Sidebar on Tablet/Desktop */}
      <aside
        aria-label="ตัวช่วยทำโจทย์"
        className="relative z-10 pointer-events-auto w-full lg:w-[380px] max-h-[84dvh] lg:max-h-dvh bg-white dark:bg-[#161920] border-t lg:border-t-0 lg:border-l border-[#E5E5E0] dark:border-[#262B36] rounded-t-xl lg:rounded-none flex flex-col"
      >
        {/* Mobile drag handle indicator */}
        <div className="pt-2.5 pb-1 flex justify-center lg:hidden">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="px-4 py-3 border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between">
          <h2 className="text-sm font-bold">ตัวช่วยทำโจทย์</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดตัวช่วย"
            className="w-10 h-10 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs (44px touch targets) */}
        <div className="px-4 py-2.5 flex gap-1.5 border-b border-[#E5E5E0] dark:border-[#262B36]">
          {flags.study_timer_enabled && (
            <button
              type="button"
              onClick={() => setTab('timer')}
              className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                tab === 'timer'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>จับเวลา</span>
            </button>
          )}
          {flags.study_calculator_enabled && (
            <button
              type="button"
              onClick={() => setTab('calc')}
              className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                tab === 'calc'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>คิดเลข</span>
            </button>
          )}
          {flags.study_scratchpad_enabled && (
            <button
              type="button"
              onClick={() => setTab('scratchpad')}
              className={`flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                tab === 'scratchpad'
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>กระดาษทด</span>
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-5 pb-safe">
          {tab === 'timer' && flags.study_timer_enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTimerMode('stopwatch')}
                  className={`min-h-[42px] rounded-lg text-xs font-semibold border transition-colors ${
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
                  className={`min-h-[42px] rounded-lg text-xs font-semibold border transition-colors ${
                    timerMode === 'countdown'
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                      : 'border-[#E5E5E0] dark:border-[#262B36]'
                  }`}
                >
                  นับถอยหลังสอบ
                </button>
              </div>

              {timerMode === 'countdown' && (
                <div className="flex items-center justify-between gap-3 bg-[#F8F8F7] dark:bg-[#0F1115] p-3 rounded-lg border border-[#E5E5E0] dark:border-[#262B36]">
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
                    className="w-24 min-h-[40px] px-3 rounded-lg bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-sm font-bold text-center tabular-nums"
                  />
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

          {tab === 'calc' && flags.study_calculator_enabled && (
            <div className="space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500">เครื่องคิดเลขวิทยาศาสตร์</span>
                  <button
                    type="button"
                    onClick={() => setAngleMode((m) => (m === 'deg' ? 'rad' : 'deg'))}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-mono font-semibold"
                  >
                    {angleMode.toUpperCase()}
                  </button>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0F1115] text-right border border-[#262B36] space-y-1">
                  <input
                    type="text"
                    value={expr}
                    onChange={(e) => setExpr(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') runCalc();
                    }}
                    placeholder="เช่น sin(30) + sqrt(16)"
                    className="w-full bg-transparent text-right text-sm text-slate-300 focus:outline-none font-mono"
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
                      className="min-h-[44px] rounded-lg bg-[#F8F8F7] hover:bg-slate-200 dark:bg-[#1D212B] dark:hover:bg-[#262B36] border border-[#E5E5E0] dark:border-[#262B36] text-sm font-semibold font-mono tabular-nums"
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
                    className="min-h-[44px] rounded-lg bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 text-xs font-bold"
                  >
                    C
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpr((p) => p.slice(0, -1))}
                    className="min-h-[44px] rounded-lg bg-slate-200 dark:bg-[#262B36] text-xs font-bold"
                  >
                    DEL
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpr((p) => p + '+')}
                    className="min-h-[44px] rounded-lg bg-[#F8F8F7] dark:bg-[#1D212B] border border-[#E5E5E0] dark:border-[#262B36] text-sm font-bold font-mono"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => runCalc()}
                    className="min-h-[44px] rounded-lg bg-indigo-600 text-white text-sm font-bold"
                  >
                    =
                  </button>
                </div>
              </div>

              {/* Unit Converter */}
              <div className="space-y-2.5 pt-4 border-t border-[#E5E5E0] dark:border-[#262B36]">
                <span className="block text-xs font-semibold text-slate-500">แปลงหน่วย</span>
                <select
                  value={unitCat}
                  onChange={(e) => setUnitCat(e.target.value as UnitCategory)}
                  className="w-full min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-sm font-semibold"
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
                    className="min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-sm font-mono font-bold tabular-nums"
                  />
                  <div className="min-h-[42px] px-3 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-sm font-mono font-bold tabular-nums text-indigo-700 dark:text-indigo-300 flex items-center justify-end">
                    {converted !== null ? converted : '—'}
                  </div>
                  <select
                    value={unitFrom}
                    onChange={(e) => setUnitFrom(e.target.value)}
                    className="min-h-[40px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-medium"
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
                    className="min-h-[40px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-xs font-medium"
                  >
                    {UNIT_CATEGORIES[unitCat].units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {tab === 'scratchpad' && flags.study_scratchpad_enabled && (
            <div className="space-y-2 h-full flex flex-col">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                บันทึกอัตโนมัติในแคชเบราว์เซอร์สำหรับบทนี้
              </p>
              <textarea
                value={scratchpad}
                onChange={(e) => onScratchpadChange(e.target.value)}
                placeholder="จดสูตร วิธีคิด หรือข้อควรจำ..."
                className="flex-1 min-h-[280px] w-full p-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-sm leading-relaxed focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
