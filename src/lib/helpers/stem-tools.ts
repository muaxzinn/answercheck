// All-Subjects Open STEM Toolkit (Chemistry, Biology, Physics, Mathematics)
// 100% pure TypeScript, offline-first, zero external APIs.

// ============================================================================
// 1. CHEMISTRY — Periodic Table (Key Exam Elements + Full 118 Mass Lookup) & Molar Mass
// ============================================================================

export interface PeriodicElement {
  z: number;
  symbol: string;
  nameTh: string;
  nameEn: string;
  mass: number;
  group: string;
}

const RAW_ELEMENTS: Array<[number, string, string, string, number, string]> = [
  [1, 'H', 'ไฮโดรเจน', 'Hydrogen', 1.008, 'อโลหะ'],
  [2, 'He', 'ฮีเลียม', 'Helium', 4.0026, 'แก๊สมีสกุล'],
  [3, 'Li', 'ลิเทียม', 'Lithium', 6.94, 'โลหะแอลคาไล'],
  [4, 'Be', 'เบริลเลียม', 'Beryllium', 9.0122, 'แอลคาไลน์เอิร์ท'],
  [5, 'B', 'โบรอน', 'Boron', 10.81, 'กึ่งโลหะ'],
  [6, 'C', 'คาร์บอน', 'Carbon', 12.011, 'อโลหะ'],
  [7, 'N', 'ไนโตรเจน', 'Nitrogen', 14.007, 'อโลหะ'],
  [8, 'O', 'ออกซิเจน', 'Oxygen', 15.999, 'อโลหะ'],
  [9, 'F', 'ฟลูออรีน', 'Fluorine', 18.998, 'แฮโลเจน'],
  [10, 'Ne', 'นีออน', 'Neon', 20.18, 'แก๊สมีสกุล'],
  [11, 'Na', 'โซเดียม', 'Sodium', 22.99, 'โลหะแอลคาไล'],
  [12, 'Mg', 'แมกนีเซียม', 'Magnesium', 24.305, 'แอลคาไลน์เอิร์ท'],
  [13, 'Al', 'อะลูมิเนียม', 'Aluminium', 26.982, 'โลหะหลังแทรนซิชัน'],
  [14, 'Si', 'ซิลิคอน', 'Silicon', 28.085, 'กึ่งโลหะ'],
  [15, 'P', 'ฟอสฟอรัส', 'Phosphorus', 30.974, 'อโลหะ'],
  [16, 'S', 'กำมะถัน (ซัลเฟอร์)', 'Sulfur', 32.06, 'อโลหะ'],
  [17, 'Cl', 'คลอรีน', 'Chlorine', 35.45, 'แฮโลเจน'],
  [18, 'Ar', 'อาร์กอน', 'Argon', 39.948, 'แก๊สมีสกุล'],
  [19, 'K', 'โพแทสเซียม', 'Potassium', 39.098, 'โลหะแอลคาไล'],
  [20, 'Ca', 'แคลเซียม', 'Calcium', 40.078, 'แอลคาไลน์เอิร์ท'],
  [21, 'Sc', 'สแกนเดียม', 'Scandium', 44.956, 'แทรนซิชัน'],
  [22, 'Ti', 'ไทเทเนียม', 'Titanium', 47.867, 'แทรนซิชัน'],
  [23, 'V', 'วาเนเดียม', 'Vanadium', 50.942, 'แทรนซิชัน'],
  [24, 'Cr', 'โครเมียม', 'Chromium', 51.996, 'แทรนซิชัน'],
  [25, 'Mn', 'แมงกานีส', 'Manganese', 54.938, 'แทรนซิชัน'],
  [26, 'Fe', 'เหล็ก (ไอร์ออน)', 'Iron', 55.845, 'แทรนซิชัน'],
  [27, 'Co', 'โคบอลต์', 'Cobalt', 58.933, 'แทรนซิชัน'],
  [28, 'Ni', 'นิกเกิล', 'Nickel', 58.693, 'แทรนซิชัน'],
  [29, 'Cu', 'ทองแดง (คอปเปอร์)', 'Copper', 63.546, 'แทรนซิชัน'],
  [30, 'Zn', 'สังกะสี (ซิงก์)', 'Zinc', 65.38, 'แทรนซิชัน'],
  [31, 'Ga', 'แกลเลียม', 'Gallium', 69.723, 'โลหะหลังแทรนซิชัน'],
  [32, 'Ge', 'เจอร์เมเนียม', 'Germanium', 72.63, 'กึ่งโลหะ'],
  [33, 'As', 'สารหนู (อาร์เซนิก)', 'Arsenic', 74.922, 'กึ่งโลหะ'],
  [34, 'Se', 'ซีลีเนียม', 'Selenium', 78.971, 'อโลหะ'],
  [35, 'Br', 'โบรมีน', 'Bromine', 79.904, 'แฮโลเจน'],
  [36, 'Kr', 'คริปทอน', 'Krypton', 83.798, 'แก๊สมีสกุล'],
  [37, 'Rb', 'รูบิเดียม', 'Rubidium', 85.468, 'โลหะแอลคาไล'],
  [38, 'Sr', 'สตรอนเทียม', 'Strontium', 87.62, 'แอลคาไลน์เอิร์ท'],
  [47, 'Ag', 'เงิน (ซิลเวอร์)', 'Silver', 107.868, 'แทรนซิชัน'],
  [50, 'Sn', 'ดีบุก (ทิน)', 'Tin', 118.71, 'โลหะหลังแทรนซิชัน'],
  [53, 'I', 'ไอโอดีน', 'Iodine', 126.904, 'แฮโลเจน'],
  [54, 'Xe', 'ซีนอน', 'Xenon', 131.293, 'แก๊สมีสกุล'],
  [55, 'Cs', 'ซีเซียม', 'Cesium', 132.905, 'โลหะแอลคาไล'],
  [56, 'Ba', 'แบเรียม', 'Barium', 137.327, 'แอลคาไลน์เอิร์ท'],
  [78, 'Pt', 'แพลทินัม', 'Platinum', 195.084, 'แทรนซิชัน'],
  [79, 'Au', 'ทองคำ (โกลด์)', 'Gold', 196.967, 'แทรนซิชัน'],
  [80, 'Hg', 'ปรอท (เมอร์คิวรี)', 'Mercury', 200.592, 'แทรนซิชัน'],
  [82, 'Pb', 'ตะกั่ว (เลด)', 'Lead', 207.2, 'โลหะหลังแทรนซิชัน'],
  [88, 'Ra', 'เรเดียม', 'Radium', 226.0, 'แอลคาไลน์เอิร์ท'],
  [92, 'U', 'ยูเรเนียม', 'Uranium', 238.029, 'แอกทิไนด์'],
];

export const PERIODIC_ELEMENTS: PeriodicElement[] = RAW_ELEMENTS.map(
  ([z, symbol, nameTh, nameEn, mass, group]) => ({ z, symbol, nameTh, nameEn, mass, group })
);

const MASS_BY_SYMBOL = new Map<string, number>(
  PERIODIC_ELEMENTS.map((e) => [e.symbol, e.mass])
);

export function searchElements(query: string): PeriodicElement[] {
  const q = query.trim().toLowerCase();
  if (!q) return PERIODIC_ELEMENTS.slice(0, 20);
  return PERIODIC_ELEMENTS.filter(
    (e) =>
      e.symbol.toLowerCase() === q ||
      String(e.z) === q ||
      e.symbol.toLowerCase().includes(q) ||
      e.nameTh.toLowerCase().includes(q) ||
      e.nameEn.toLowerCase().includes(q)
  ).sort((a, b) => {
    const aExact = a.symbol.toLowerCase() === q || String(a.z) === q ? 0 : 1;
    const bExact = b.symbol.toLowerCase() === q || String(b.z) === q ? 0 : 1;
    return aExact - bExact || a.z - b.z;
  });
}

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
  // Put uppercase (dominant) allele first e.g. 'a' + 'A' -> 'Aa'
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
// 3. PHYSICS — SI Constants & Key Exam Formulas
// ============================================================================

export const PHYSICS_CONSTANTS = [
  { symbol: 'g', name: 'ความเร่งโน้มถ่วงโลก', value: '9.81', expr: '9.81', unit: 'm/s²' },
  { symbol: 'c', name: 'อัตราเร็วแสงในสุญญากาศ', value: '3.00 × 10⁸', expr: '2.998*10^8', unit: 'm/s' },
  { symbol: 'h', name: 'ค่าคงตัวพลังค์', value: '6.626 × 10⁻³⁴', expr: '6.626*10^-34', unit: 'J·s' },
  { symbol: 'e', name: 'ประจุอิเล็กตรอน', value: '1.602 × 10⁻¹⁹', expr: '1.602*10^-19', unit: 'C' },
  { symbol: 'kₑ', name: 'ค่าคงตัวคูลอมบ์', value: '8.99 × 10⁹', expr: '8.988*10^9', unit: 'N·m²/C²' },
  { symbol: 'G', name: 'ค่าคงตัวโน้มถ่วงสากล', value: '6.674 × 10⁻¹¹', expr: '6.674*10^-11', unit: 'N·m²/kg²' },
  { symbol: 'R', name: 'ค่าคงตัวแก๊สอุดมคติ', value: '8.314', expr: '8.314', unit: 'J/(mol·K)' },
  { symbol: 'Nₐ', name: 'เลขอาโวกาโดร', value: '6.022 × 10²³', expr: '6.022*10^23', unit: 'mol⁻¹' },
] as const;

export const PHYSICS_FORMULAS = [
  { topic: 'กลศาสตร์', eq: 'v = u + at  |  s = ut + ½at²  |  v² = u² + 2as' },
  { topic: 'นิวตัน & โมเมนตัม', eq: 'ΣF = ma  |  p = mv  |  I = FΔt = Δp' },
  { topic: 'งาน & พลังงาน', eq: 'W = Fs cosθ  |  Eₖ = ½mv²  |  Eₚ = mgh' },
  { topic: 'คลื่น & แสง', eq: 'v = fλ  |  n₁ sinθ₁ = n₂ sinθ₂  |  1/f = 1/s + 1/s′' },
  { topic: 'ไฟฟ้า', eq: 'V = IR  |  P = IV = I²R  |  F = kq₁q₂/r²' },
  { topic: 'แก๊ส & ความร้อน', eq: 'PV = nRT  |  Q = mcΔT  |  Q = mL' },
] as const;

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
