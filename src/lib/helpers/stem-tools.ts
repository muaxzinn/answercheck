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

export const PHYSICS_FORMULAS: ReadonlyArray<{ topic: string; items: readonly string[] }> = [
  {
    topic: "การเคลื่อนที่แนวตรง (5 สูตรสุวัตร)",
    items: [
      "v = u + at",
      "s = ((u + v) / 2) · t",
      "s = ut + ½at²",
      "s = vt − ½at²",
      "v² = u² + 2as",
    ],
  },
  {
    topic: "โพรเจกไทล์ & การเคลื่อนที่วงกลม",
    items: [
      "แนวราบ: sₓ = (u cosθ) · t",
      "แนวดิ่ง: sᵧ = (u sinθ)t − ½gt²",
      "ระยะไกลสุด: R = (u² sin2θ) / g   และ   สูงสูด: H = (u² sin²θ) / 2g",
      "ความเร็วเชิงมุม: ω = 2πf = 2π/T = v/R",
      "ความเร่งสู่ศูนย์กลาง: a_c = v²/R = ω²R",
      "แรงสู่ศูนย์กลาง: F_c = mv²/R = mω²R",
    ],
  },
  {
    topic: "กฎของนิวตัน • แรงเสียดทาน • แรงโน้มถ่วง",
    items: [
      "กฎข้อ 2 นิวตัน: ΣF = ma",
      "น้ำหนัก: W = mg",
      "แรงเสียดทาน: f = µN",
      "แรงดึงดูดระหว่างมวล: F = G m₁m₂ / R²",
      "สนามโน้มถ่วง: g = GM / R²",
      "กฎเคปเลอร์ข้อ 3: T² / R³ = ค่าคงที่",
    ],
  },
  {
    topic: "สมดุลกล & สภาพยืดหยุ่น",
    items: [
      "สมดุลต่อการเลื่อนที่: ΣFₓ = 0, ΣFᵧ = 0",
      "สมดุลต่อการหมุน: ΣMทวน = ΣMตาม   (M = F · d⊥)",
      "แรงสปริง (กฎของฮุก): F = kx",
      "ความเค้น: σ = F/A   และ   ความเครียด: ε = ΔL/L₀",
      "มอดุลัสของยัง: Y = σ/ε = (FL₀) / (AΔL)",
    ],
  },
  {
    topic: "งาน พลังงาน & กำลัง",
    items: [
      "งาน: W = F s cosθ",
      "พลังงานจลน์: Eₖ = ½mv²",
      "พลังงานศักย์โน้มถ่วง: Eₚ = mgh",
      "พลังงานศักย์ยืดหยุ่น: E_ps = ½kx²",
      "กฎอนุรักษ์พลังงาน: E₁ + W_nc = E₂",
      "กำลัง: P = W/t = Fv",
    ],
  },
  {
    topic: "โมเมนตัม & การชน",
    items: [
      "โมเมนตัม: p = mv",
      "การดล: I = Δp = m(v − u) = F_avg · Δt",
      "กฎอนุรักษ์โมเมนตัม: Σpก่อน = Σpหลัง",
      "ชนยืดหยุ่นสมบูรณ์ 1 มิติ: u₁ + v₁ = u₂ + v₂",
    ],
  },
  {
    topic: "ซิมเปิลฮาร์มอนิก (SHM) • คลื่น • เสียง",
    items: [
      "คาบสปริง: T = 2π√(m/k)   และ   ลูกตุ้ม: T = 2π√(L/g)",
      "ความเร็ว & ความเร่ง SHM: v_max = ωA,  a = −ω²x",
      "อัตราเร็วคลื่น: v = fλ",
      "ความเข้มเสียง: I = P / (4πr²)",
      "ระดับความเข้มเสียง: β = 10 log(I / I₀)   (I₀ = 10⁻¹² W/m²)",
      "ปรากฏการณ์ดอปเพลอร์: f_o = f_s · (v ± v_o) / (v ∓ v_s)",
    ],
  },
  {
    topic: "แสงเชิงคลื่น & แสงเชิงรังสี (เลนส์ / กระจก)",
    items: [
      "กฎของสเนลล์: n₁ sinθ₁ = n₂ sinθ₂ = v₁/v₂ = λ₁/λ₂",
      "สมการเลนส์และกระจก: 1/f = 1/s + 1/s′",
      "กำลังขยาย: m = y′/y = −s′/s = f / (s − f)",
      "สลิตคู่/เกรตติง (แถบสว่าง): d sinθ = nλ",
      "สลิตเดี่ยว (แถบมืด): a sinθ = nλ",
    ],
  },
  {
    topic: "ไฟฟ้าสถิต & ตัวเก็บประจุ",
    items: [
      "กฎคูลอมบ์: F = k q₁q₂ / r²",
      "สนามไฟฟ้า: E = F/q = kQ/r² = V/d",
      "ศักย์ไฟฟ้า: V = kQ/r   และ   งานย้ายประจุ: W = qΔV",
      "ตัวเก็บประจุ: Q = CV   และ   พลังงานสะสม: U = ½QV = ½CV²",
      "ต่ออนุกรม: 1/Cรวม = Σ(1/Cᵢ)   ต่อขนาน: Cรวม = ΣCᵢ",
    ],
  },
  {
    topic: "ไฟฟ้ากระแสตรง & กำลังไฟฟ้า",
    items: [
      "กระแสไฟฟ้า: I = ΔQ/Δt = n e v_d A",
      "กฎของโอห์ม: V = IR",
      "ความต้านทานลวด: R = ρL / A",
      "กำลังไฟฟ้า: P = IV = I²R = V²/R",
      "พลังงานไฟฟ้า: W = Pt = IVt",
      "แรงเคลื่อนไฟฟ้า: E = I(R + r)   และ   Vขั้ว = E − Ir",
    ],
  },
  {
    topic: "แม่เหล็กไฟฟ้า & ไฟฟ้ากระแสสลับ (AC)",
    items: [
      "แรงบนประจุในสนามแม่เหล็ก: F = qvB sinθ   (รัศมี R = mv / qB)",
      "แรงบนลวดมีกระแส: F = ILB sinθ",
      "กฎฟาราเดย์: ε = −N (ΔΦ / Δt)",
      "หม้อแปลงอุดมคติ: V₁/V₂ = N₁/N₂ = I₂/I₁",
      "ค่า RMS: V_rms = V_max / √2   และ   I_rms = I_max / √2",
      "ความต้านทานเชิงซ้อน: X_L = ωL,  X_C = 1/(ωC),  Z = √[R² + (X_L − X_C)²]",
    ],
  },
  {
    topic: "ของไหล • ความร้อน • แก๊ส & อุณหพลศาสตร์",
    items: [
      "ความดันของเหลว: P = P₀ + ρgh",
      "แรงลอยตัว (อาร์คิมีดีส): F_B = ρเหลว Vจม g",
      "สมการต่อเนื่อง: A₁v₁ = A₂v₂",
      "แบร์นูลลี: P + ½ρv² + ρgh = ค่าคงที่",
      "ความร้อน: Q = mcΔT (เปลี่ยนอุณหภูมิ)  และ  Q = mL (เปลี่ยนสถานะ)",
      "แก๊สอุดมคติ: PV = nRT = Nk_BT",
      "พลังงานจลน์เฉลี่ยแก๊ส: Eₖ = (3/2)k_BT   และ   v_rms = √(3RT/M)",
      "กฎข้อ 1 อุณหพลศาสตร์: ΔU = Q − W   (W = PΔV)",
    ],
  },
  {
    topic: "ฟิสิกส์อะตอม & นิวเคลียร์",
    items: [
      "พลังงานโฟตอน: E = hf = hc/λ",
      "โฟโตอิเล็กทริก: E_k(max) = hf − W = eV_s",
      "ความยาวคลื่นเดอบรอยล์: λ = h / p = h / mv",
      "ระดับพลังงานไฮโดรเจน (โบร์): Eₙ = −13.6 / n²  eV",
      "การสลายกัมมันตรังสี: N = N₀ (½)^(t / T½) = N₀ e^(−λt)",
      "ครึ่งชีวิต: T½ = ln(2) / λ ≈ 0.693 / λ",
      "สมมูลมวล–พลังงาน: E = Δmc²   (1 u ≈ 931.5 MeV)",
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
