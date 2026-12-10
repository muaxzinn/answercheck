// All-Subjects Open STEM Toolkit (Chemistry 118 elements, Biology, Physics, Mathematics)
// 100% pure TypeScript, offline-first, zero external APIs.

import {
  MASS_BY_SYMBOL,
  PERIODIC_ELEMENTS,
  searchElements,
  type PeriodicElement,
} from './periodic-table';

export { PERIODIC_ELEMENTS, searchElements, type PeriodicElement };

// ============================================================================
// 1. CHEMISTRY — Molar Mass (All 118 Elements), pH / pOH, Dilution C1V1=C2V2
// ============================================================================

export type MolarMassResult =
  | {
      ok: true;
      molarMass: number;
      breakdown: Array<{ symbol: string; count: number; mass: number; percent: number }>;
    }
  | { ok: false; error: string };

function parseFormulaSegment(segment: string): Record<string, number> {
  const stack: Array<Record<string, number>> = [{}];
  let i = 0;

  while (i < segment.length) {
    const ch = segment[i];
    if (ch === '(' || ch === '[') {
      stack.push({});
      i++;
      continue;
    }
    if (ch === ')' || ch === ']') {
      if (stack.length <= 1) throw new Error('วงเล็บในสูตรเคมีไม่สมดุล');
      i++;
      let numStr = '';
      while (i < segment.length && /[0-9]/.test(segment[i])) {
        numStr += segment[i++];
      }
      const mult = numStr ? Number(numStr) : 1;
      const group = stack.pop()!;
      const top = stack[stack.length - 1];
      for (const [sym, cnt] of Object.entries(group)) {
        top[sym] = (top[sym] || 0) + cnt * mult;
      }
      continue;
    }
    if (/[A-Z]/.test(ch)) {
      let sym = ch;
      i++;
      while (i < segment.length && /[a-z]/.test(segment[i])) {
        sym += segment[i++];
      }
      if (!MASS_BY_SYMBOL.has(sym)) {
        throw new Error(`ไม่พบธาตุ "${sym}" ในตารางธาตุ`);
      }
      let numStr = '';
      while (i < segment.length && /[0-9]/.test(segment[i])) {
        numStr += segment[i++];
      }
      const cnt = numStr ? Number(numStr) : 1;
      const top = stack[stack.length - 1];
      top[sym] = (top[sym] || 0) + cnt;
      continue;
    }
    throw new Error(`รูปแบบสูตรเคมีไม่ถูกต้องที่ "${ch}"`);
  }

  if (stack.length !== 1) throw new Error('วงเล็บปิดในสูตรเคมีไม่ครบ');
  return stack[0];
}

export function calculateMolarMass(rawFormula: string): MolarMassResult {
  const cleaned = rawFormula.replace(/\s+/g, '');
  if (!cleaned) return { ok: false, error: 'กรุณากรอกสูตรเคมี เช่น H2SO4 หรือ Ca(OH)2' };

  try {
    const parts = cleaned.split(/[·.*]/);
    const totalCounts: Record<string, number> = {};

    for (const part of parts) {
      if (!part) continue;
      const match = part.match(/^(\d+)(.+)$/);
      const mult = match ? Number(match[1]) : 1;
      const body = match ? match[2] : part;
      const counts = parseFormulaSegment(body);
      for (const [sym, cnt] of Object.entries(counts)) {
        totalCounts[sym] = (totalCounts[sym] || 0) + cnt * mult;
      }
    }

    let totalMass = 0;
    for (const [sym, cnt] of Object.entries(totalCounts)) {
      totalMass += (MASS_BY_SYMBOL.get(sym) || 0) * cnt;
    }

    if (totalMass <= 0) return { ok: false, error: 'ไม่สามารถคำนวณมวลโมเลกุลได้' };

    const breakdown = Object.entries(totalCounts).map(([symbol, count]) => {
      const mass = Number(((MASS_BY_SYMBOL.get(symbol) || 0) * count).toFixed(3));
      const percent = Number(((mass / totalMass) * 100).toFixed(1));
      return { symbol, count, mass, percent };
    });

    return {
      ok: true,
      molarMass: Number(totalMass.toFixed(3)),
      breakdown,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'สูตรเคมีไม่ถูกต้อง',
    };
  }
}

export type PhCalcResult =
  | { ok: true; ph: number; poh: number; hConc: string; ohConc: string; nature: string }
  | { ok: false; error: string };

export function calculatePh(mode: 'ph' | 'h_conc', rawVal: number): PhCalcResult {
  if (!Number.isFinite(rawVal)) return { ok: false, error: 'กรุณากรอกตัวเลขที่ถูกต้อง' };
  let ph: number;
  if (mode === 'ph') {
    if (rawVal < 0 || rawVal > 14) return { ok: false, error: 'ค่า pH มาตรฐานต้องอยู่ระหว่าง 0–14' };
    ph = rawVal;
  } else {
    if (rawVal <= 0) return { ok: false, error: 'ความเข้มข้น [H⁺] ต้องมากกว่า 0' };
    ph = -Math.log10(rawVal);
  }
  const poh = 14 - ph;
  const hConc = Math.pow(10, -ph).toExponential(2);
  const ohConc = Math.pow(10, -poh).toExponential(2);
  const nature = ph < 6.95 ? 'กรด (Acidic)' : ph > 7.05 ? 'เบส (Basic)' : 'กลาง (Neutral)';
  return {
    ok: true,
    ph: Number(ph.toFixed(2)),
    poh: Number(poh.toFixed(2)),
    hConc,
    ohConc,
    nature,
  };
}

export function solveDilution(c1: number, v1: number, c2: number): number | null {
  if (!Number.isFinite(c1) || !Number.isFinite(v1) || !Number.isFinite(c2) || c2 <= 0) return null;
  return Number(((c1 * v1) / c2).toFixed(4));
}

// ============================================================================
// 2. BIOLOGY — DNA/mRNA Codon Translator & Monohybrid Punnett Square
// ============================================================================

const CODON_TABLE: Record<string, string> = {
  UUU: 'Phe', UUC: 'Phe', UUA: 'Leu', UUG: 'Leu',
  CUU: 'Leu', CUC: 'Leu', CUA: 'Leu', CUG: 'Leu',
  AUU: 'Ile', AUC: 'Ile', AUA: 'Ile', AUG: 'Met (Start)',
  GUU: 'Val', GUC: 'Val', GUA: 'Val', GUG: 'Val',
  UCU: 'Ser', UCC: 'Ser', UCA: 'Ser', UCG: 'Ser',
  CCU: 'Pro', CCC: 'Pro', CCA: 'Pro', CCG: 'Pro',
  ACU: 'Thr', ACC: 'Thr', ACA: 'Thr', ACG: 'Thr',
  GCU: 'Ala', GCC: 'Ala', GCA: 'Ala', GCG: 'Ala',
  UAU: 'Tyr', UAC: 'Tyr', UAA: 'STOP', UAG: 'STOP',
  CAU: 'His', CAC: 'His', CAA: 'Gln', CAG: 'Gln',
  AAU: 'Asn', AAC: 'Asn', AAA: 'Lys', AAG: 'Lys',
  GAU: 'Asp', GAC: 'Asp', GAA: 'Glu', GAG: 'Glu',
  UGU: 'Cys', UGC: 'Cys', UGA: 'STOP', UGG: 'Trp',
  CGU: 'Arg', CGC: 'Arg', CGA: 'Arg', CGG: 'Arg',
  AGU: 'Ser', AGC: 'Ser', AGA: 'Arg', AGG: 'Arg',
  GGU: 'Gly', GGC: 'Gly', GGA: 'Gly', GGG: 'Gly',
};

export type CodonResult =
  | {
      ok: true;
      mrna: string;
      codons: string[];
      aminoAcids: string[];
      remainder: string;
    }
  | { ok: false; error: string };

export function transcribeAndTranslateDna(rawSeq: string): CodonResult {
  const cleaned = rawSeq.toUpperCase().replace(/[^AUCGT]/g, '');
  if (cleaned.length < 3) {
    return { ok: false, error: 'กรุณากรอกลำดับเบสอย่างน้อย 3 ตัว (A, T/U, C, G)' };
  }
  const mrna = cleaned.replace(/T/g, 'U');
  const codons: string[] = [];
  const aminoAcids: string[] = [];
  for (let i = 0; i + 3 <= mrna.length; i += 3) {
    const codon = mrna.slice(i, i + 3);
    codons.push(codon);
    aminoAcids.push(CODON_TABLE[codon] || '?');
  }
  const remainder = mrna.slice(codons.length * 3);
  return { ok: true, mrna, codons, aminoAcids, remainder };
}

export type PunnettResult =
  | {
      ok: true;
      p1Alleles: [string, string];
      p2Alleles: [string, string];
      grid: [[string, string], [string, string]];
      genotypeCounts: Record<string, number>;
      dominantPercent: number;
      recessivePercent: number;
    }
  | { ok: false; error: string };

function normalizeGenotypePair(a: string, b: string): string {
  if (a === a.toLowerCase() && b === b.toUpperCase()) return b + a;
  return a + b;
}

export function computePunnettSquare(parent1: string, parent2: string): PunnettResult {
  const p1 = parent1.trim().replace(/[^a-zA-Z]/g, '');
  const p2 = parent2.trim().replace(/[^a-zA-Z]/g, '');
  if (p1.length !== 2 || p2.length !== 2) {
    return { ok: false, error: 'กรุณากรอกยีนพ่อและแม่ฝั่งละ 2 อัลลีล เช่น Aa และ Aa' };
  }
  const a1: [string, string] = [p1[0], p1[1]];
  const a2: [string, string] = [p2[0], p2[1]];
  const grid: [[string, string], [string, string]] = [
    [normalizeGenotypePair(a1[0], a2[0]), normalizeGenotypePair(a1[0], a2[1])],
    [normalizeGenotypePair(a1[1], a2[0]), normalizeGenotypePair(a1[1], a2[1])],
  ];
  const genotypeCounts: Record<string, number> = {};
  let domCount = 0;
  for (const row of grid) {
    for (const cell of row) {
      genotypeCounts[cell] = (genotypeCounts[cell] || 0) + 1;
      if (/[A-Z]/.test(cell)) domCount++;
    }
  }
  return {
    ok: true,
    p1Alleles: a1,
    p2Alleles: a2,
    grid,
    genotypeCounts,
    dominantPercent: (domCount / 4) * 100,
    recessivePercent: ((4 - domCount) / 4) * 100,
  };
}

// ============================================================================
// 3. PHYSICS — SI Constants, Formulas & Quick Ohm / Kinematics Calculators
// ============================================================================

export const PHYSICS_CONSTANTS = [
  { symbol: 'g', name: 'ความเร่งโน้มถ่วงโลก', value: '9.81', expr: '9.81', unit: 'm/s²' },
  { symbol: 'c', name: 'อัตราเร็วแสงในสุญญากาศ', value: '3.00 × 10⁸', expr: '2.998*10^8', unit: 'm/s' },
  { symbol: 'h', name: 'ค่าคงตัวพลังค์', value: '6.626 × 10⁻³⁴', expr: '6.626*10^-34', unit: 'J·s' },
  { symbol: 'e', name: 'ประจุอิเล็กตรอน', value: '1.602 × 10⁻¹⁹', expr: '1.602*10^-19', unit: 'C' },
  { symbol: 'mₑ', name: 'มวลอิเล็กตรอน', value: '9.109 × 10⁻³¹', expr: '9.109*10^-31', unit: 'kg' },
  { symbol: 'mₚ', name: 'มวลโปรตอน', value: '1.673 × 10⁻²⁷', expr: '1.673*10^-27', unit: 'kg' },
  { symbol: 'kₑ', name: 'ค่าคงตัวคูลอมบ์', value: '8.99 × 10⁹', expr: '8.988*10^9', unit: 'N·m²/C²' },
  { symbol: 'G', name: 'ค่าคงตัวโน้มถ่วงสากล', value: '6.674 × 10⁻¹¹', expr: '6.674*10^-11', unit: 'N·m²/kg²' },
  { symbol: 'R', name: 'ค่าคงตัวแก๊สอุดมคติ', value: '8.314', expr: '8.314', unit: 'J/(mol·K)' },
  { symbol: 'k_B', name: 'ค่าคงตัวโบลต์ซมันน์', value: '1.381 × 10⁻²³', expr: '1.381*10^-23', unit: 'J/K' },
  { symbol: 'Nₐ', name: 'เลขอาโวกาโดร', value: '6.022 × 10²³', expr: '6.022*10^23', unit: 'mol⁻¹' },
] as const;

export const PHYSICS_FORMULAS: ReadonlyArray<{
  topic: string;
  items: ReadonlyArray<{ label?: string; tex: string }>;
}> = [
  {
    topic: "การเคลื่อนที่แนวตรง (5 สูตรสุวัตร)",
    items: [
      { tex: "v = u + at" },
      { tex: "s = \\dfrac{u + v}{2}\\,t" },
      { tex: "s = ut + \\dfrac{1}{2}at^2" },
      { tex: "s = vt - \\dfrac{1}{2}at^2" },
      { tex: "v^2 = u^2 + 2as" },
    ],
  },
  {
    topic: "โพรเจกไทล์ & การเคลื่อนที่วงกลม",
    items: [
      { label: "ระยะไกลสุด & สูงสุด", tex: "R = \\dfrac{u^2\sin 2\\theta}{g}, \\quad H = \\dfrac{u^2\sin^2\\theta}{2g}" },
      { label: "อัตราเร็วเชิงมุม", tex: "\\omega = 2\\pi f = \\dfrac{2\\pi}{T} = \\dfrac{v}{R}" },
      { label: "ความเร่ง & แรงสู่ศูนย์กลาง", tex: "a_c = \\dfrac{v^2}{R} = \\omega^2 R, \\quad F_c = \\dfrac{mv^2}{R} = m\\omega^2 R" },
    ],
  },
  {
    topic: "กฎของนิวตัน • แรงเสียดทาน • แรงโน้มถ่วง",
    items: [
      { label: "นิวตัน & แรงเสียดทาน", tex: "\\sum F = ma, \\quad W = mg, \\quad f = \\mu N" },
      { label: "แรงดึงดูด & สนามโน้มถ่วง", tex: "F = \\dfrac{Gm_1m_2}{R^2}, \\quad g = \\dfrac{GM}{R^2}" },
      { label: "กฎเคปเลอร์ข้อ 3", tex: "\\dfrac{T^2}{R^3} = \\text{ค่าคงที่}" },
    ],
  },
  {
    topic: "สมดุลกล & สภาพยืดหยุ่น",
    items: [
      { label: "สมดุลเลื่อนที่ & หมุน", tex: "\\sum F = 0, \\quad \\sum M_{\\text{ทวน}} = \\sum M_{\\text{ตาม}} \\;(M = Fd_\\perp)" },
      { label: "กฎของฮุก (สปริง)", tex: "F = kx" },
      { label: "มอดุลัสของยัง", tex: "Y = \\dfrac{\\sigma}{\\varepsilon} = \\dfrac{FL_0}{A\\Delta L}" },
    ],
  },
  {
    topic: "งาน พลังงาน & กำลัง",
    items: [
      { label: "งาน & กำลัง", tex: "W = Fs\\cos\\theta, \\quad P = \\dfrac{W}{t} = Fv" },
      { label: "พลังงานจลน์ & ศักย์", tex: "E_k = \\dfrac{1}{2}mv^2, \\quad E_p = mgh, \\quad E_{ps} = \\dfrac{1}{2}kx^2" },
      { label: "อนุรักษ์พลังงาน", tex: "E_1 + W_{\\text{nc}} = E_2" },
    ],
  },
  {
    topic: "โมเมนตัม & การชน",
    items: [
      { label: "โมเมนตัม & การดล", tex: "p = mv, \\quad I = \\Delta p = m(v - u) = F_{\\text{avg}}\\Delta t" },
      { label: "อนุรักษ์โมเมนตัม", tex: "\\sum p_{\\text{ก่อน}} = \\sum p_{\\text{หลัง}}" },
      { label: "ชนยืดหยุ่นสมบูรณ์ 1 มิติ", tex: "u_1 + v_1 = u_2 + v_2" },
    ],
  },
  {
    topic: "ซิมเปิลฮาร์มอนิก (SHM) • คลื่น • เสียง",
    items: [
      { label: "คาบสปริง & ลูกตุ้ม", tex: "T = 2\\pi\\sqrt{\\dfrac{m}{k}} = 2\\pi\\sqrt{\\dfrac{L}{g}}" },
      { label: "อัตราเร็วคลื่น & ความเข้มเสียง", tex: "v = f\\lambda, \\quad I = \\dfrac{P}{4\\pi r^2}, \\quad \\beta = 10\\log\\dfrac{I}{I_0}" },
      { label: "ปรากฏการณ์ดอปเพลอร์", tex: "f_o = f_s\\left(\\dfrac{v \\pm v_o}{v \\mp v_s}\\right)" },
    ],
  },
  {
    topic: "แสงเชิงคลื่น & แสงเชิงรังสี (เลนส์ / กระจก)",
    items: [
      { label: "กฎของสเนลล์", tex: "\\dfrac{\\sin\\theta_1}{\\sin\\theta_2} = \\dfrac{n_2}{n_1} = \\dfrac{v_1}{v_2} = \\dfrac{\\lambda_1}{\\lambda_2}" },
      { label: "สมการเลนส์ & กระจก", tex: "\\dfrac{1}{f} = \\dfrac{1}{s} + \\dfrac{1}{s'}" },
      { label: "กำลังขยาย", tex: "m = \\dfrac{y'}{y} = -\\dfrac{s'}{s} = \\dfrac{f}{s - f}" },
      { label: "สลิตคู่ & เกรตติง", tex: "d\\sin\\theta = n\\lambda" },
    ],
  },
  {
    topic: "ไฟฟ้าสถิต & ตัวเก็บประจุ",
    items: [
      { label: "กฎคูลอมบ์ & สนามไฟฟ้า", tex: "F = \\dfrac{kq_1q_2}{r^2}, \\quad E = \\dfrac{F}{q} = \\dfrac{kQ}{r^2} = \\dfrac{V}{d}" },
      { label: "ศักย์ไฟฟ้า & งานย้ายประจุ", tex: "V = \\dfrac{kQ}{r}, \\quad W = q\\Delta V" },
      { label: "ตัวเก็บประจุ & พลังงานสะสม", tex: "Q = CV, \\quad U = \\dfrac{1}{2}QV = \\dfrac{1}{2}CV^2" },
    ],
  },
  {
    topic: "ไฟฟ้ากระแสตรง & กำลังไฟฟ้า",
    items: [
      { label: "กฎของโอห์ม & ความต้านทานลวด", tex: "V = IR, \\quad R = \\dfrac{\\rho L}{A}" },
      { label: "กำลัง & พลังงานไฟฟ้า", tex: "P = IV = I^2R = \\dfrac{V^2}{R}, \\quad W = Pt" },
      { label: "แรงเคลื่อนไฟฟ้า", tex: "E = I(R + r), \\quad V_{\\text{ขั้ว}} = E - Ir" },
    ],
  },
  {
    topic: "แม่เหล็กไฟฟ้า & ไฟฟ้ากระแสสลับ (AC)",
    items: [
      { label: "แรงแม่เหล็ก & รัศมีวงกลม", tex: "F = qvB\\sin\\theta = ILB\\sin\\theta, \\quad R = \\dfrac{mv}{qB}" },
      { label: "กฎฟาราเดย์ & หม้อแปลง", tex: "\\varepsilon = -N\\dfrac{\\Delta\\Phi}{\\Delta t}, \\quad \\dfrac{V_1}{V_2} = \\dfrac{N_1}{N_2} = \\dfrac{I_2}{I_1}" },
      { label: "ค่า RMS & อิมพีแดนซ์ AC", tex: "V_{\\text{rms}} = \\dfrac{V_{\\max}}{\\sqrt{2}}, \\quad X_L = \\omega L, \\quad X_C = \\dfrac{1}{\\omega C}" },
    ],
  },
  {
    topic: "ของไหล • ความร้อน • แก๊ส & อุณหพลศาสตร์",
    items: [
      { label: "ความดัน & แบร์นูลลี", tex: "P = P_0 + \\rho gh, \\quad P + \\dfrac{1}{2}\\rho v^2 + \\rho gh = \\text{คงที่}" },
      { label: "ความร้อน & แก๊สอุดมคติ", tex: "Q = mc\\Delta T = mL, \\quad PV = nRT = Nk_BT" },
      { label: "พลังงานจลน์แก๊ส & อุณหพลศาสตร์", tex: "E_k = \\dfrac{3}{2}k_BT, \\quad v_{\\text{rms}} = \\sqrt{\\dfrac{3RT}{M}}, \\quad \\Delta U = Q - W" },
    ],
  },
  {
    topic: "ฟิสิกส์อะตอม & นิวเคลียร์",
    items: [
      { label: "โฟตอน & โฟโตอิเล็กทริก", tex: "E = hf = \\dfrac{hc}{\\lambda}, \\quad E_{k(\\max)} = hf - W = eV_s" },
      { label: "เดอบรอยล์ & อะตอมโบร์", tex: "\\lambda = \\dfrac{h}{mv}, \\quad E_n = -\\dfrac{13.6}{n^2}\\,\\text{eV}" },
      { label: "กัมมันตรังสี & มวล–พลังงาน", tex: "N = N_0\\left(\\dfrac{1}{2}\\right)^{\\frac{t}{T_{1/2}}}, \\quad T_{1/2} = \\dfrac{\\ln 2}{\\lambda}, \\quad E = \\Delta mc^2" },
    ],
  },
];

export function solveOhm(v: number | null, i: number | null, r: number | null) {
  if (v !== null && i !== null && i !== 0) {
    return { v, i, r: Number((v / i).toFixed(4)), p: Number((v * i).toFixed(4)) };
  }
  if (v !== null && r !== null && r !== 0) {
    const curr = v / r;
    return { v, i: Number(curr.toFixed(4)), r, p: Number((v * curr).toFixed(4)) };
  }
  if (i !== null && r !== null) {
    const volt = i * r;
    return { v: Number(volt.toFixed(4)), i, r, p: Number((volt * i).toFixed(4)) };
  }
  return null;
}

// ============================================================================
// 4. MATHEMATICS — Quadratic Solver, Combinatorics & Quick Stats
// ============================================================================

export type QuadraticResult =
  | { ok: true; discriminant: number; rootsLabel: string; vertex: string }
  | { ok: false; error: string };

export function solveQuadratic(a: number, b: number, c: number): QuadraticResult {
  if (!Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(c)) {
    return { ok: false, error: 'กรุณากรอกตัวเลขให้ครบ a, b, c' };
  }
  if (a === 0) {
    if (b === 0) return { ok: false, error: 'a และ b เป็น 0 พร้อมกันไม่ได้' };
    const x = Number((-c / b).toFixed(4));
    return { ok: true, discriminant: 0, rootsLabel: `สมการเชิงเส้น: x = ${x}`, vertex: '—' };
  }
  const d = b * b - 4 * a * c;
  const vx = Number((-b / (2 * a)).toFixed(4));
  const vy = Number((a * vx * vx + b * vx + c).toFixed(4));
  const vertex = `(${vx}, ${vy})`;

  if (d > 0) {
    const r1 = Number(((-b + Math.sqrt(d)) / (2 * a)).toFixed(4));
    const r2 = Number(((-b - Math.sqrt(d)) / (2 * a)).toFixed(4));
    return { ok: true, discriminant: Number(d.toFixed(4)), rootsLabel: `x₁ = ${r1}, x₂ = ${r2}`, vertex };
  }
  if (d === 0) {
    const r = Number((-b / (2 * a)).toFixed(4));
    return { ok: true, discriminant: 0, rootsLabel: `รากซ้ำ x = ${r}`, vertex };
  }
  const real = Number((-b / (2 * a)).toFixed(4));
  const imag = Number((Math.sqrt(-d) / (2 * a)).toFixed(4));
  return {
    ok: true,
    discriminant: Number(d.toFixed(4)),
    rootsLabel: `x = ${real} ± ${imag}i`,
    vertex,
  };
}

function factorial(n: number): number {
  let r = 1;
  for (let i = 2; i <= n; i++) r *= i;
  return r;
}

export type CombinatoricsResult =
  | { ok: true; nFact: number; nPr: number; nCr: number }
  | { ok: false; error: string };

export function computeCombinatorics(n: number, r: number): CombinatoricsResult {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n || n > 20) {
    return { ok: false, error: 'กรุณากรอกจำนวนเต็ม 0 ≤ r ≤ n ≤ 20' };
  }
  const nFact = factorial(n);
  const nPr = Math.round(nFact / factorial(n - r));
  const nCr = Math.round(nPr / factorial(r));
  return { ok: true, nFact, nPr, nCr };
}

export type QuickStatsResult =
  | { ok: true; count: number; sum: number; mean: number; median: number; sd: number }
  | { ok: false; error: string };

export function computeQuickStats(raw: string): QuickStatsResult {
  const nums = raw
    .split(/[\s,;]+/)
    .map((s) => Number(s))
    .filter((n) => Number.isFinite(n));
  if (nums.length === 0) {
    return { ok: false, error: 'กรุณากรอกชุดตัวเลขคั่นด้วยเว้นวรรคหรือจุลภาค เช่น 10, 20, 30' };
  }
  const sorted = [...nums].sort((a, b) => a - b);
  const sum = nums.reduce((a, b) => a + b, 0);
  const mean = sum / nums.length;
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
  const variance = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / nums.length;
  const sd = Math.sqrt(variance);
  return {
    ok: true,
    count: nums.length,
    sum: Number(sum.toFixed(4)),
    mean: Number(mean.toFixed(4)),
    median: Number(median.toFixed(4)),
    sd: Number(sd.toFixed(4)),
  };
}
