'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Atom,
  BookOpen,
  Calculator,
  Clock,
  Dna,
  FileText,
  FlaskConical,
  Globe2,
  Maximize2,
  Minimize2,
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
  BIO_MEMORY_CARDS,
  CHEM_FORMULAS,
  CHEM_MEMORY_CARDS,
  CHEM_POLYATOMIC_IONS,
  ENGLISH_12_TENSES,
  ENGLISH_GRAMMAR_CARDS,
  ENGLISH_IRREGULAR_VERBS,
  MATH_FORMULAS,
  MATH_TRIG_TABLE,
  SI_PREFIXES,
  THAI_SOCIAL_GENERAL_CARDS,
} from '@/lib/helpers/reference-bank';
import {
  calculateMolarMass,
  calculatePh,
  computeCombinatorics,
  computePunnettSquare,
  computeQuickStats,
  PHYSICS_CONSTANTS,
  PHYSICS_FORMULAS,
  solveDilution,
  solveOhm,
  solveQuadratic,
  transcribeAndTranslateDna,
} from '@/lib/helpers/stem-tools';
import type { FeatureFlags } from '@/types/domain';
import {
  BIO_FORMULAS,
  enrichFormulaGroups,
  EXTRA_CHEM_FORMULAS,
  EXTRA_MATH_FORMULAS,
} from '@/lib/helpers/formula-guides';
import { FormulaCardList } from './FormulaCardList';
import {
  HardyWeinbergSolverCard,
  IdealGasSolverCard,
  LensMirrorSolverCard,
  SuvatSolverCard,
} from './StepSolverWidgets';
import { MathFormula } from './MathFormula';
import { PeriodicTableWidget } from './PeriodicTableWidget';

export type HelperTab =
  | 'timer'
  | 'math'
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'english'
  | 'thaisoc'
  | 'scratchpad';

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
  initialTab?: HelperTab;
  fullScreen?: boolean;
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
  initialTab,
  fullScreen = false,
}: StudyHelpersDrawerProps) {
  const [tab, setTab] = useState<HelperTab>(initialTab || 'math');
  const enrichedMath = useMemo(
    () => enrichFormulaGroups([...MATH_FORMULAS, ...EXTRA_MATH_FORMULAS]),
    []
  );
  const enrichedPhysics = useMemo(
    () => enrichFormulaGroups(PHYSICS_FORMULAS),
    []
  );
  const enrichedChem = useMemo(
    () => enrichFormulaGroups([...CHEM_FORMULAS, ...EXTRA_CHEM_FORMULAS]),
    []
  );

  useEffect(() => {
    if (open && initialTab) {
      setTab(initialTab);
    }
  }, [open, initialTab]);
  const [expanded, setExpanded] = useState(false);

  // Timer state
  const [countdownMin, setCountdownMin] = useState(90);
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'countdown'>('stopwatch');

  // Math state
  const [mathSub, setMathSub] = useState<'calc' | 'tools' | 'memory'>('calc');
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

  // Physics state
  const [physSub, setPhysSub] = useState<'constants' | 'calc' | 'formulas'>('constants');
  const [unitCat, setUnitCat] = useState<UnitCategory>('length');
  const [unitVal, setUnitVal] = useState('1');
  const [unitFrom, setUnitFrom] = useState('m');
  const [unitTo, setUnitTo] = useState('cm');
  const [ohmV, setOhmV] = useState('12');
  const [ohmI, setOhmI] = useState('3');
  const [ohmR, setOhmR] = useState('');

  // Chemistry state
  const [chemSub, setChemSub] = useState<'periodic' | 'calc' | 'memory'>('periodic');
  const [chemFormula, setChemFormula] = useState('H2SO4');
  const [phMode, setPhMode] = useState<'ph' | 'h_conc'>('h_conc');
  const [phVal, setPhVal] = useState('0.001');
  const [dilC1, setDilC1] = useState('2');
  const [dilV1, setDilV1] = useState('50');
  const [dilC2, setDilC2] = useState('0.5');

  // Biology state
  const [bioSub, setBioSub] = useState<'tools' | 'memory'>('tools');
  const [dnaInput, setDnaInput] = useState('ATGGCTTAA');
  const [p1Genotype, setP1Genotype] = useState('Aa');
  const [p2Genotype, setP2Genotype] = useState('Aa');

  // English state
  const [engSub, setEngSub] = useState<'tenses' | 'verbs' | 'grammar'>('tenses');
  const [verbQuery, setVerbQuery] = useState('');

  // Thai / Social / General Knowledge filter
  const [tsFilter, setTsFilter] = useState<'ทั้งหมด' | 'ภาษาไทย' | 'สังคม' | 'ความรู้ทั่วไป'>('ทั้งหมด');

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
  const ohmRes = useMemo(
    () =>
      solveOhm(
        ohmV.trim() ? Number(ohmV) : null,
        ohmI.trim() ? Number(ohmI) : null,
        ohmR.trim() ? Number(ohmR) : null
      ),
    [ohmV, ohmI, ohmR]
  );
  const molarRes = useMemo(() => calculateMolarMass(chemFormula), [chemFormula]);
  const phRes = useMemo(() => calculatePh(phMode, Number(phVal)), [phMode, phVal]);
  const dilV2 = useMemo(
    () => solveDilution(Number(dilC1), Number(dilV1), Number(dilC2)),
    [dilC1, dilV1, dilC2]
  );
  const dnaRes = useMemo(() => transcribeAndTranslateDna(dnaInput), [dnaInput]);
  const punnettRes = useMemo(
    () => computePunnettSquare(p1Genotype, p2Genotype),
    [p1Genotype, p2Genotype]
  );
  const filteredVerbs = useMemo(() => {
    const q = verbQuery.trim().toLowerCase();
    if (!q) return ENGLISH_IRREGULAR_VERBS;
    return ENGLISH_IRREGULAR_VERBS.filter(
      ([v1, v2, v3, th]) =>
        v1.includes(q) || v2.includes(q) || v3.includes(q) || th.toLowerCase().includes(q)
    );
  }, [verbQuery]);
  const filteredTsCards = useMemo(() => {
    if (tsFilter === 'ทั้งหมด') return THAI_SOCIAL_GENERAL_CARDS;
    return THAI_SOCIAL_GENERAL_CARDS.filter((c) => c.category.includes(tsFilter));
  }, [tsFilter]);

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
    setMathSub('calc');
  };

  const converted = convertUnit(unitCat, Number(unitVal), unitFrom, unitTo);

  const tabs: Array<{ id: HelperTab; label: string; icon: typeof Clock; enabled: boolean }> = [
    { id: 'math', label: 'คณิต', icon: Calculator, enabled: flags.study_calculator_enabled },
    { id: 'scratchpad', label: 'ทดเลข', icon: FileText, enabled: flags.study_scratchpad_enabled },
    { id: 'english', label: 'อังกฤษ', icon: BookOpen, enabled: flags.study_calculator_enabled },
    { id: 'thaisoc', label: 'ไทย/สังคม', icon: Globe2, enabled: flags.study_calculator_enabled },
    { id: 'physics', label: 'ฟิสิกส์', icon: Atom, enabled: flags.study_calculator_enabled },
    { id: 'chemistry', label: 'เคมี', icon: FlaskConical, enabled: flags.study_calculator_enabled },
    { id: 'biology', label: 'ชีวะ', icon: Dna, enabled: flags.study_calculator_enabled },
  ];

  return (
    <div
      className={
        fullScreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#F5F5F3] dark:bg-[#0B0D11]'
          : 'fixed inset-0 z-50 flex items-end lg:items-stretch lg:justify-end pointer-events-none'
      }
    >
      {/* Backdrop only when expanded in docked mode so answer choices stay 100% clickable */}
      {!fullScreen && expanded && (
        <div
          onClick={() => setExpanded(false)}
          className="fixed inset-0 bg-black/35 transition-opacity pointer-events-auto"
          aria-hidden="true"
        />
      )}

      {/* Full-Screen Standalone Page OR Non-blocking Docked Drawer */}
      <aside
        aria-label="ศูนย์ตัวช่วย & คลังความจำครบทุกวิชา"
        className={
          fullScreen
            ? 'relative z-10 w-full h-dvh bg-white dark:bg-[#13161D] flex flex-col'
            : `relative z-10 w-full bg-white dark:bg-[#161920] border-t lg:border-t-0 lg:border-l border-[#E5E5E0] dark:border-[#262B36] rounded-t-2xl lg:rounded-none flex flex-col shadow-[0_-12px_36px_rgba(0,0,0,0.16)] lg:shadow-2xl transition-[height,width] duration-200 pointer-events-auto ${
                expanded
                  ? 'h-[82dvh] max-h-[calc(100dvh-env(safe-area-inset-top,0px)-2rem)] lg:h-dvh lg:max-h-dvh lg:w-[820px]'
                  : 'h-[46dvh] max-h-[calc(100dvh-env(safe-area-inset-top,0px)-5rem)] lg:h-dvh lg:max-h-dvh lg:w-[440px]'
              }`
        }
      >
        {!fullScreen && (
          <div className="pt-2.5 pb-1 flex justify-center lg:hidden">
            <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
          </div>
        )}

        {/* Header with iPhone/iPad safe-area clearance */}
        <div
          className={
            fullScreen
              ? 'pt-safe border-b border-[#E5E5E0] dark:border-[#262B36] bg-white dark:bg-[#13161D] shrink-0'
              : 'px-4 py-3 lg:pt-safe border-b border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-2'
          }
        >
          <div
            className={
              fullScreen
                ? 'max-w-4xl mx-auto w-full px-4 sm:px-6 py-3 flex items-center justify-between gap-3'
                : 'contents'
            }
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {fullScreen && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="ย้อนกลับ"
                  className="w-9 h-9 rounded-xl border border-black/[0.08] dark:border-white/[0.1] bg-white dark:bg-[#161920] hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center shrink-0"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
              )}
              <div className="min-w-0">
                <h2 className={fullScreen ? 'text-base sm:text-lg font-bold truncate' : 'text-sm font-bold truncate'}>
                  ตัวช่วยคำนวณ &amp; คลังสูตรครบทุกวิชา
                </h2>
                <p className="text-[11px] text-slate-500 truncate">
                  คณิต • ทดเลข • อังกฤษ • ไทย/สังคม • ฟิสิกส์ • เคมี 118 ธาตุ • ชีวะ
                </p>
              </div>
            </div>
            {!fullScreen && (
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setExpanded((e) => !e)}
                  title={expanded ? 'ย่อขนาดแถบตัวช่วย' : 'ขยายเพื่อดูตารางธาตุและสูตรชัดเจน'}
                  className="inline-flex h-9 px-2.5 rounded-lg border border-[#E5E5E0] dark:border-[#262B36] hover:bg-slate-100 dark:hover:bg-[#1D212B] items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300"
                >
                  {expanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                  <span>{expanded ? 'ย่อ' : 'ขยาย'}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="ปิดตัวช่วย"
                  className="w-9 h-9 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1D212B] flex items-center justify-center text-slate-500"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 8-Subject Tab Strip */}
        <div
          data-tour="helpers-tabs"
          className={
            fullScreen
              ? 'border-b border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7] dark:bg-[#0F1115] shrink-0'
              : ''
          }
        >
        <div className={fullScreen ? 'max-w-4xl mx-auto w-full px-4 sm:px-6 py-2 flex gap-1.5 overflow-x-auto no-scrollbar' : 'px-3 py-2 flex gap-1 overflow-x-auto no-scrollbar border-b border-[#E5E5E0] dark:border-[#262B36] bg-[#F8F8F7]/60 dark:bg-[#0F1115]/60'}>
          {tabs
            .filter((t) => t.enabled)
            .map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`min-h-[36px] px-2.5 inline-flex items-center justify-center gap-1 rounded-lg text-xs font-semibold border shrink-0 transition-colors ${
                    tab === t.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white dark:bg-[#161920] border-[#E5E5E0] dark:border-[#262B36] text-slate-600 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{t.label}</span>
                </button>
              );
            })}
        </div>

        </div>

        {/* Body */}
        <div data-tour="helpers-body" className="flex-1 min-h-0 overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] pb-safe">
          <div className={fullScreen ? 'max-w-4xl mx-auto w-full px-4 sm:px-6 py-4 space-y-4' : 'p-4 space-y-4'}>
          {/* ================= CHEMISTRY ================= */}
          {tab === 'chemistry' && flags.study_calculator_enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                {(
                  [
                    ['periodic', 'ตารางธาตุ 118'],
                    ['calc', 'คำนวณเคมี'],
                    ['memory', 'คลังต้องจำ'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setChemSub(id)}
                    className={`min-h-[42px] rounded-lg text-xs font-semibold ${
                      chemSub === id
                        ? 'bg-white dark:bg-[#161920] shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {chemSub === 'periodic' && (
                <PeriodicTableWidget onSendMassToCalc={sendToCalc} />
              )}

              {chemSub === 'calc' && (
                <div className="space-y-5">
                  <IdealGasSolverCard />
                  {/* Molar Mass */}
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-slate-500">
                      คำนวณมวลโมเลกุล (รองรับทั้ง 118 ธาตุ วงเล็บ และไฮเดรต)
                    </span>
                    <input
                      type="text"
                      value={chemFormula}
                      onChange={(e) => setChemFormula(e.target.value)}
                      placeholder="เช่น H2SO4, Ca(OH)2, CuSO4.5H2O"
                      className="w-full min-h-[42px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold"
                    />
                    <div className="flex flex-wrap gap-1.5">
                      {['H2O', 'H2SO4', 'Ca(OH)2', 'C6H12O6', 'CuSO4.5H2O', 'KMnO4'].map((f) => (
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
                      <div className="p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs text-slate-500">มวลโมเลกุลรวม</span>
                          <button
                            type="button"
                            onClick={() => sendToCalc(String(molarRes.molarMass))}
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

                  {/* pH / pOH Calculator */}
                  <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">คำนวณกรด–เบส (pH / pOH)</span>
                      <div className="flex gap-1">
                        {(['h_conc', 'ph'] as const).map((m) => (
                          <button
                            key={m}
                            type="button"
                            onClick={() => {
                              setPhMode(m);
                              setPhVal(m === 'ph' ? '3' : '0.001');
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              phMode === m
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'border-[#E5E5E0] dark:border-[#262B36]'
                            }`}
                          >
                            {m === 'h_conc' ? 'จาก [H⁺]' : 'จากค่า pH'}
                          </button>
                        ))}
                      </div>
                    </div>
                    <input
                      type="number"
                      step="any"
                      value={phVal}
                      onChange={(e) => setPhVal(e.target.value)}
                      placeholder={phMode === 'h_conc' ? 'เช่น 0.001 (mol/L)' : 'เช่น 3.5'}
                      className="w-full min-h-[40px] px-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm font-mono font-bold"
                    />
                    {phRes.ok ? (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-center font-mono text-xs tabular-nums">
                        <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                          <div className="text-[10px] text-slate-500">pH</div>
                          <div className="font-bold">{phRes.ph}</div>
                        </div>
                        <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                          <div className="text-[10px] text-slate-500">pOH</div>
                          <div className="font-bold">{phRes.poh}</div>
                        </div>
                        <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                          <div className="text-[10px] text-slate-500">[H⁺]</div>
                          <div className="font-bold text-[11px]">{phRes.hConc}</div>
                        </div>
                        <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                          <div className="text-[10px] text-slate-500">สมบัติ</div>
                          <div className="font-sans font-bold text-[11px]">{phRes.nature}</div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-rose-500">{phRes.error}</p>
                    )}
                  </div>

                  {/* Dilution C1V1 = C2V2 */}
                  <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                    <span className="block text-xs font-bold text-slate-500">
                      การเจือจางสารละลาย (C₁V₁ = C₂V₂)
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'C₁ (M)', val: dilC1, set: setDilC1 },
                        { label: 'V₁ (mL)', val: dilV1, set: setDilV1 },
                        { label: 'C₂ (M)', val: dilC2, set: setDilC2 },
                      ].map((item) => (
                        <label key={item.label} className="block">
                          <span className="text-[10px] text-slate-500">{item.label}</span>
                          <input
                            type="number"
                            step="any"
                            value={item.val}
                            onChange={(e) => item.set(e.target.value)}
                            className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs font-mono font-bold"
                          />
                        </label>
                      ))}
                    </div>
                    <div className="p-2.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300 tabular-nums">
                      ปริมาตรสุดท้าย V₂ = {dilV2 !== null ? `${dilV2} mL` : '—'}
                      {dilV2 !== null && Number(dilV1) <= dilV2
                        ? ` (เติมน้ำเพิ่ม ${Number((dilV2 - Number(dilV1)).toFixed(2))} mL)`
                        : ''}
                    </div>
                  </div>
                </div>
              )}

              {chemSub === 'memory' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-slate-500">
                      ไอออนหลายอะตอมที่ต้องจำ (Polyatomic Ions)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {CHEM_POLYATOMIC_IONS.map((ion) => (
                        <div
                          key={ion.formula}
                          className="px-3 py-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {ion.formula}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300 truncate">{ion.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <FormulaCardList
                      groups={enrichedChem}
                      accentColor="amber"
                      searchPlaceholder="ค้นหาสูตรเคมี เช่น โมล, แก๊ส, pH, บัฟเฟอร์, ไฟฟ้าเคมี..."
                    />
                    {CHEM_MEMORY_CARDS.map((card) => (
                      <div
                        key={card.title}
                        className="p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-1.5"
                      >
                        <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {card.title}
                        </div>
                        <ul className="divide-y divide-[#EAEAE5] dark:divide-[#20242E]">
                          {card.items.map((line, i) => (
                            <li
                              key={i}
                              className="py-1.5 first:pt-0.5 last:pb-0 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                            >
                              {line}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= PHYSICS ================= */}
          {tab === 'physics' && flags.study_calculator_enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                {(
                  [
                    ['constants', 'หน่วย SI & ค่าคงตัว'],
                    ['calc', 'แปลงหน่วย SI & คำนวณ'],
                    ['formulas', 'คลังสูตร 9 บท'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPhysSub(id)}
                    className={`min-h-[42px] rounded-lg text-xs font-semibold ${
                      physSub === id
                        ? 'bg-white dark:bg-[#161920] shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {physSub === 'calc' && (
                <div className="space-y-5">
                  <div className="space-y-2.5">
                    <span className="block text-xs font-bold text-indigo-600 dark:text-indigo-400">แปลงหน่วย SI ฟิสิกส์</span>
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

                  {/* Ohm's Law & Power */}
                  <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                    <span className="block text-xs font-bold text-slate-500">
                      กฎของโอห์ม &amp; กำลังไฟฟ้า (กรอก 2 ค่า เว้น 1 ค่า)
                    </span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'V (โวลต์)', val: ohmV, set: setOhmV },
                        { label: 'I (แอมแปร์)', val: ohmI, set: setOhmI },
                        { label: 'R (โอห์ม)', val: ohmR, set: setOhmR },
                      ].map((item) => (
                        <label key={item.label} className="block">
                          <span className="text-[10px] text-slate-500">{item.label}</span>
                          <input
                            type="number"
                            step="any"
                            value={item.val}
                            onChange={(e) => item.set(e.target.value)}
                            placeholder="ว่างไว้"
                            className="w-full min-h-[38px] px-2.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs font-mono font-bold"
                          />
                        </label>
                      ))}
                    </div>
                    {ohmRes && (
                      <div className="grid grid-cols-4 gap-1.5 text-center font-mono text-xs tabular-nums">
                        <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                          <div className="text-[10px] text-slate-500">V</div>
                          <div className="font-bold">{ohmRes.v}V</div>
                        </div>
                        <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                          <div className="text-[10px] text-slate-500">I</div>
                          <div className="font-bold">{ohmRes.i}A</div>
                        </div>
                        <div className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                          <div className="text-[10px] text-slate-500">R</div>
                          <div className="font-bold">{ohmRes.r}Ω</div>
                        </div>
                        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30">
                          <div className="text-[10px] text-emerald-700 dark:text-emerald-300">P</div>
                          <div className="font-bold text-emerald-700 dark:text-emerald-300">
                            {ohmRes.p}W
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  <SuvatSolverCard />
                  <LensMirrorSolverCard />
                </div>
              )}

              {physSub === 'constants' && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <span className="block text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      หน่วยฐาน SI (7 SI Base Units)
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                      {[
                        { qty: 'ความยาว (Length)', unit: 'เมตร (m)' },
                        { qty: 'มวล (Mass)', unit: 'กิโลกรัม (kg)' },
                        { qty: 'เวลา (Time)', unit: 'วินาที (s)' },
                        { qty: 'กระแสไฟฟ้า (Current)', unit: 'แอมแปร์ (A)' },
                        { qty: 'อุณหภูมิ (Temp)', unit: 'เคลวิน (K)' },
                        { qty: 'ปริมาณสาร (Amount)', unit: 'โมล (mol)' },
                        { qty: 'ความเข้มส่องสว่าง', unit: 'แคนเดลา (cd)' },
                      ].map((u) => (
                        <div
                          key={u.qty}
                          className="px-3 py-2 rounded-lg bg-indigo-50/60 dark:bg-indigo-500/10 border border-indigo-200/70 dark:border-indigo-500/25 flex items-center justify-between gap-2"
                        >
                          <span className="text-slate-700 dark:text-slate-200 font-medium">{u.qty}</span>
                          <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300 shrink-0">
                            {u.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                    <span className="block text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      คำอุปสรรค SI (Prefixes)
                    </span>
                    <div className="grid grid-cols-3 gap-1.5 text-xs">
                      {SI_PREFIXES.map((p) => (
                        <div
                          key={p.sym}
                          className="p-2 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] flex items-center justify-between"
                        >
                          <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                            {p.sym}
                          </span>
                          <span className="font-mono text-[11px] tabular-nums">{p.factor}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-1.5">
                    <span className="block text-xs font-bold text-slate-500">
                      ค่าคงตัวฟิสิกส์ (แตะเพื่อส่งเข้าเครื่องคิดเลข)
                    </span>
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
              )}

              {physSub === 'formulas' && (
                <div className="space-y-2.5">
                  <FormulaCardList
                    groups={enrichedPhysics}
                    accentColor="blue"
                    searchPlaceholder="ค้นหาสูตรฟิสิกส์ เช่น สุวัตร, นิวตัน, พลังงาน, เลนส์, ไฟฟ้า..."
                  />
                </div>
              )}
            </div>
          )}

          {/* ================= MATH ================= */}
          {tab === 'math' && flags.study_calculator_enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                {(
                  [
                    ['calc', 'คิดเลขวิทย์'],
                    ['tools', 'สมการ & สถิติ'],
                    ['memory', 'ตรีโกณ & สูตร'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setMathSub(id)}
                    className={`min-h-[42px] rounded-lg text-xs font-semibold ${
                      mathSub === id
                        ? 'bg-white dark:bg-[#161920] shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {mathSub === 'calc' && (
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
              )}

              {mathSub === 'tools' && (
                <div className="space-y-5">
                  <div className="space-y-2">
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

                  <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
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
                          <div className="text-xs font-bold truncate">
                            {combRes.nFact.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-rose-500">{combRes.error}</p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
                    <span className="block text-xs font-bold text-slate-500">
                      สถิติเบื้องต้น (Mean / Median / SD)
                    </span>
                    <input
                      type="text"
                      value={statsInput}
                      onChange={(e) => setStatsInput(e.target.value)}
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

              {mathSub === 'memory' && (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="block text-xs font-bold text-slate-500">
                      ตารางค่ามุมตรีโกณมิติที่ต้องจำ
                    </span>
                    <div className="overflow-x-auto rounded-xl border border-[#E5E5E0] dark:border-[#262B36]">
                      <table className="w-full text-xs font-mono text-center">
                        <thead className="bg-[#F8F8F7] dark:bg-[#0F1115] text-slate-500">
                          <tr>
                            <th className="py-2 px-2">มุม</th>
                            <th className="py-2 px-2">Rad</th>
                            <th className="py-2 px-2">sin</th>
                            <th className="py-2 px-2">cos</th>
                            <th className="py-2 px-2">tan</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E0] dark:divide-[#262B36]">
                          {MATH_TRIG_TABLE.map((row) => (
                            <tr key={row.deg}>
                              <td className="py-2 font-bold">{row.deg}</td>
                              <td className="py-2 text-slate-500"><MathFormula inline tex={row.rad} /></td>
                              <td className="py-2"><MathFormula inline tex={row.sin} /></td>
                              <td className="py-2"><MathFormula inline tex={row.cos} /></td>
                              <td className="py-2"><MathFormula inline tex={row.tan} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <FormulaCardList
                      groups={enrichedMath}
                      accentColor="indigo"
                      searchPlaceholder="ค้นหาสูตรคณิต เช่น ตรีโกณ, ลอการิทึม, อนุกรม, เวกเตอร์, ภาคตัดกรวย..."
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ================= BIOLOGY ================= */}
          {tab === 'biology' && flags.study_calculator_enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                {(
                  [
                    ['tools', 'แปลง DNA & พันเนตต์'],
                    ['memory', 'คลังความจำชีวะ'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setBioSub(id)}
                    className={`min-h-[42px] rounded-lg text-xs font-semibold ${
                      bioSub === id
                        ? 'bg-white dark:bg-[#161920] shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {bioSub === 'tools' && (
                <div className="space-y-5">
                  <HardyWeinbergSolverCard />
                  <div className="space-y-2">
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
                          mRNA:{' '}
                          <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
                            {dnaRes.codons.join(' - ')}
                          </span>
                          {dnaRes.remainder ? (
                            <span className="text-slate-400"> (+{dnaRes.remainder})</span>
                          ) : null}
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

                  <div className="pt-4 border-t border-[#E5E5E0] dark:border-[#262B36] space-y-2">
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

              {bioSub === 'memory' && (
                <div className="space-y-3">
                  <FormulaCardList
                    groups={BIO_FORMULAS}
                    accentColor="emerald"
                    searchPlaceholder="ค้นหาสูตรชีวะ เช่น ฮาร์ดี-ไวน์เบิร์ก, DNA, เอนไซม์, กล้องจุลทรรศน์..."
                  />
                  {BIO_MEMORY_CARDS.map((card) => (
                    <div
                      key={card.title}
                      className="p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-1.5"
                    >
                      <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        {card.title}
                      </div>
                      <ul className="divide-y divide-[#EAEAE5] dark:divide-[#20242E]">
                        {card.items.map((line, i) => (
                          <li
                            key={i}
                            className="py-1.5 first:pt-0.5 last:pb-0 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                          >
                            {line}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= ENGLISH ================= */}
          {tab === 'english' && flags.study_calculator_enabled && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36]">
                {(
                  [
                    ['tenses', '12 Tenses'],
                    ['verbs', 'กริยา 3 ช่อง'],
                    ['grammar', 'If-Clause & เชื่อม'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setEngSub(id)}
                    className={`min-h-[42px] rounded-lg text-xs font-semibold ${
                      engSub === id
                        ? 'bg-white dark:bg-[#161920] shadow-sm text-slate-900 dark:text-white'
                        : 'text-slate-500'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {engSub === 'tenses' && (
                <div className="space-y-1.5">
                  {ENGLISH_12_TENSES.map((t) => (
                    <div
                      key={t.name}
                      className="p-2.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          {t.name}
                        </span>
                        <span className="text-[11px] font-mono font-semibold">{t.form}</span>
                      </div>
                      <p className="text-[11px] text-slate-500">{t.use}</p>
                    </div>
                  ))}
                </div>
              )}

              {engSub === 'verbs' && (
                <div className="space-y-2.5">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={verbQuery}
                      onChange={(e) => setVerbQuery(e.target.value)}
                      placeholder="ค้นหากริยา 3 ช่อง (เช่น go, began, เขียน)..."
                      className="w-full min-h-[40px] pl-8 pr-3 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-xs"
                    />
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-[#E5E5E0] dark:border-[#262B36]">
                    <table className="w-full text-xs text-left">
                      <thead className="bg-[#F8F8F7] dark:bg-[#0F1115] text-slate-500 font-mono">
                        <tr>
                          <th className="py-2 px-2.5">V.1</th>
                          <th className="py-2 px-2.5">V.2</th>
                          <th className="py-2 px-2.5">V.3</th>
                          <th className="py-2 px-2.5 font-sans">ความหมาย</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5E5E0] dark:divide-[#262B36]">
                        {filteredVerbs.map(([v1, v2, v3, th]) => (
                          <tr key={v1}>
                            <td className="py-1.5 px-2.5 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                              {v1}
                            </td>
                            <td className="py-1.5 px-2.5 font-mono">{v2}</td>
                            <td className="py-1.5 px-2.5 font-mono">{v3}</td>
                            <td className="py-1.5 px-2.5 text-slate-600 dark:text-slate-300">{th}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {engSub === 'grammar' && (
                <div className="space-y-2.5">
                  {ENGLISH_GRAMMAR_CARDS.map((card) => (
                    <div
                      key={card.title}
                      className="p-3 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-1.5"
                    >
                      <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {card.title}
                      </div>
                      <ul className="divide-y divide-[#EAEAE5] dark:divide-[#20242E]">
                        {card.items.map((line, i) => (
                          <li
                            key={i}
                            className="py-1.5 first:pt-0.5 last:pb-0 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                          >
                            {line}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ================= THAI / SOCIAL / GENERAL KNOWLEDGE ================= */}
          {tab === 'thaisoc' && flags.study_calculator_enabled && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {(['ทั้งหมด', 'ภาษาไทย', 'สังคม', 'ความรู้ทั่วไป'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTsFilter(cat)}
                    className={`min-h-[42px] px-3 rounded-lg text-xs font-semibold border ${
                      tsFilter === cat
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-[#F8F8F7] dark:bg-[#0F1115] border-[#E5E5E0] dark:border-[#262B36]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="space-y-2.5">
                {filteredTsCards.map((card) => (
                  <div
                    key={card.title}
                    className="p-3.5 rounded-xl bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] space-y-1.5"
                  >
                    <span className="inline-block px-2 py-0.5 rounded bg-white dark:bg-[#161920] border border-[#E5E5E0] dark:border-[#262B36] text-[10px] font-bold text-slate-500">
                      {card.category}
                    </span>
                    <div className="text-xs font-bold">{card.title}</div>
                    <ul className="divide-y divide-[#EAEAE5] dark:divide-[#20242E]">
                      {card.items.map((line, i) => (
                        <li
                          key={i}
                          className="py-1.5 first:pt-0.5 last:pb-0 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                        >
                          {line}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TIMER ================= */}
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
                  เฉลี่ย {totalQuestions > 0 ? Math.round(elapsedSec / totalQuestions) : 0}{' '}
                  วินาที/ข้อ • {totalQuestions} ข้อ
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

          {/* ================= SCRATCHPAD ================= */}
          {tab === 'scratchpad' && flags.study_scratchpad_enabled && (
            <div className="space-y-2 h-full flex flex-col">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                บันทึกอัตโนมัติในแคชเบราว์เซอร์สำหรับบทนี้
              </p>
              <textarea
                value={scratchpad}
                onChange={(e) => onScratchpadChange(e.target.value)}
                placeholder="จดสูตร วิธีคิด หรือข้อควรจำ..."
                className="flex-1 min-h-[300px] w-full p-3.5 rounded-lg bg-[#F8F8F7] dark:bg-[#0F1115] border border-[#E5E5E0] dark:border-[#262B36] text-base sm:text-sm leading-relaxed focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>
          )}
          </div>
        </div>
      </aside>
    </div>
  );
}
