// Step-by-Step Interactive STEM Formula Solvers for AnswerCheck Learning Lab
// Pure deterministic TypeScript — returns exact values + human-readable Thai step-by-step workings.

export interface StepSolverResult {
  ok: boolean;
  error?: string;
  formulaUsed: string;
  summary: string;
  values: Record<string, string>;
  steps: string[];
}

function fmt(n: number, digits = 4): string {
  if (!Number.isFinite(n)) return '—';
  const rounded = Number(n.toFixed(digits));
  return Object.is(rounded, -0) ? '0' : String(rounded);
}

/**
 * 1. Physics SUVAT 5-Formula Auto-Solver
 * Provide any 3 of { u, v, a, s, t } -> computes the remaining 2 with step-by-step formulas.
 */
export function solveSuvat(input: {
  u?: number | null;
  v?: number | null;
  a?: number | null;
  s?: number | null;
  t?: number | null;
}): StepSolverResult {
  const has = (x?: number | null): x is number =>
    typeof x === 'number' && Number.isFinite(x);

  const count = [input.u, input.v, input.a, input.s, input.t].filter(has).length;
  if (count !== 3) {
    return {
      ok: false,
      error: 'กรุณากรอกค่าที่ทราบให้ครบ 3 ตัวแปร (เว้นว่าง 2 ตัวที่ต้องการหา)',
      formulaUsed: '',
      summary: '',
      values: {},
      steps: [],
    };
  }

  let u = has(input.u) ? input.u : null;
  let v = has(input.v) ? input.v : null;
  let a = has(input.a) ? input.a : null;
  let s = has(input.s) ? input.s : null;
  let t = has(input.t) ? input.t : null;

  const steps: string[] = [];
  const used: string[] = [];

  if (t !== null && t < 0) {
    return { ok: false, error: 'เวลา t ต้องไม่ติดลบ', formulaUsed: '', summary: '', values: {}, steps: [] };
  }

  // Case 1: u, a, t -> v, s
  if (u !== null && a !== null && t !== null) {
    v = u + a * t;
    s = u * t + 0.5 * a * t * t;
    used.push('v = u + at', 's = ut + ½at²');
    steps.push(`1) หาความเร็วปลาย v จาก v = u + at = ${fmt(u)} + (${fmt(a)})(${fmt(t)}) = ${fmt(v)} m/s`);
    steps.push(`2) หาการกระจัด s จาก s = ut + ½at² = (${fmt(u)})(${fmt(t)}) + 0.5(${fmt(a)})(${fmt(t)})² = ${fmt(s)} m`);
  }
  // Case 2: u, v, t -> a, s
  else if (u !== null && v !== null && t !== null) {
    if (t === 0) return { ok: false, error: 'เวลา t ต้องมากกว่า 0 เพื่อหาความเร่ง a', formulaUsed: '', summary: '', values: {}, steps: [] };
    a = (v - u) / t;
    s = ((u + v) / 2) * t;
    used.push('a = (v − u)/t', 's = ((u + v)/2)t');
    steps.push(`1) หาความเร่ง a = (v − u)/t = (${fmt(v)} − ${fmt(u)}) / ${fmt(t)} = ${fmt(a)} m/s²`);
    steps.push(`2) หาการกระจัด s = ((u + v)/2)t = ((${fmt(u)} + ${fmt(v)})/2)(${fmt(t)}) = ${fmt(s)} m`);
  }
  // Case 3: u, v, a -> s, t
  else if (u !== null && v !== null && a !== null) {
    if (a === 0) return { ok: false, error: 'ความเร่ง a = 0 ไม่สามารถคำนวณเวลาจาก v = u + at ได้', formulaUsed: '', summary: '', values: {}, steps: [] };
    t = (v - u) / a;
    s = (v * v - u * u) / (2 * a);
    used.push('v = u + at', 'v² = u² + 2as');
    steps.push(`1) หาเวลา t = (v − u)/a = (${fmt(v)} − ${fmt(u)}) / ${fmt(a)} = ${fmt(t)} s`);
    steps.push(`2) หาการกระจัด s = (v² − u²)/(2a) = (${fmt(v)}² − ${fmt(u)}²) / (2×${fmt(a)}) = ${fmt(s)} m`);
  }
  // Case 4: u, a, s -> v, t
  else if (u !== null && a !== null && s !== null) {
    const vSq = u * u + 2 * a * s;
    if (vSq < 0) return { ok: false, error: 'ค่า u² + 2as ติดลบ ไม่มีคำตอบจริง (วัตถุไปไม่ถึงระยะ s)', formulaUsed: '', summary: '', values: {}, steps: [] };
    v = Math.sqrt(vSq);
    t = a !== 0 ? (v - u) / a : u !== 0 ? s / u : 0;
    used.push('v² = u² + 2as', 'v = u + at');
    steps.push(`1) หาความเร็วปลาย v = √(u² + 2as) = √(${fmt(u)}² + 2(${fmt(a)})(${fmt(s)})) = ${fmt(v)} m/s`);
    steps.push(`2) หาเวลา t = ${a !== 0 ? `(v − u)/a = (${fmt(v)} − ${fmt(u)})/${fmt(a)}` : `s/u = ${fmt(s)}/${fmt(u)}`} = ${fmt(t)} s`);
  }
  // Case 5: u, s, t -> v, a
  else if (u !== null && s !== null && t !== null) {
    if (t === 0) return { ok: false, error: 'เวลา t ต้องมากกว่า 0', formulaUsed: '', summary: '', values: {}, steps: [] };
    a = (2 * (s - u * t)) / (t * t);
    v = u + a * t;
    used.push('s = ut + ½at²', 'v = u + at');
    steps.push(`1) หาความเร่ง a = 2(s − ut)/t² = 2(${fmt(s)} − ${fmt(u)}×${fmt(t)}) / ${fmt(t)}² = ${fmt(a)} m/s²`);
    steps.push(`2) หาความเร็วปลาย v = u + at = ${fmt(u)} + (${fmt(a)})(${fmt(t)}) = ${fmt(v)} m/s`);
  }
  // Case 6: v, a, t -> u, s
  else if (v !== null && a !== null && t !== null) {
    u = v - a * t;
    s = v * t - 0.5 * a * t * t;
    used.push('v = u + at', 's = vt − ½at²');
    steps.push(`1) หาความเร็วต้น u = v − at = ${fmt(v)} − (${fmt(a)})(${fmt(t)}) = ${fmt(u)} m/s`);
    steps.push(`2) หาการกระจัด s = vt − ½at² = (${fmt(v)})(${fmt(t)}) − 0.5(${fmt(a)})(${fmt(t)})² = ${fmt(s)} m`);
  }
  // Case 7: v, a, s -> u, t
  else if (v !== null && a !== null && s !== null) {
    const uSq = v * v - 2 * a * s;
    if (uSq < 0) return { ok: false, error: 'ค่า v² − 2as ติดลบ ไม่มีคำตอบจริง', formulaUsed: '', summary: '', values: {}, steps: [] };
    u = Math.sqrt(uSq);
    t = a !== 0 ? (v - u) / a : v !== 0 ? s / v : 0;
    used.push('v² = u² + 2as', 'v = u + at');
    steps.push(`1) หาความเร็วต้น u = √(v² − 2as) = √(${fmt(v)}² − 2(${fmt(a)})(${fmt(s)})) = ${fmt(u)} m/s`);
    steps.push(`2) หาเวลา t = ${fmt(t)} s`);
  }
  // Case 8: v, s, t -> u, a
  else if (v !== null && s !== null && t !== null) {
    if (t === 0) return { ok: false, error: 'เวลา t ต้องมากกว่า 0', formulaUsed: '', summary: '', values: {}, steps: [] };
    u = (2 * s) / t - v;
    a = (v - u) / t;
    used.push('s = ((u + v)/2)t', 'a = (v − u)/t');
    steps.push(`1) หาความเร็วต้น u = 2s/t − v = 2(${fmt(s)})/${fmt(t)} − ${fmt(v)} = ${fmt(u)} m/s`);
    steps.push(`2) หาความเร่ง a = (v − u)/t = (${fmt(v)} − ${fmt(u)})/${fmt(t)} = ${fmt(a)} m/s²`);
  }
  // Case 9: u, v, s -> a, t
  else if (u !== null && v !== null && s !== null) {
    if (u + v === 0) return { ok: false, error: 'u + v = 0 ไม่สามารถคำนวณเวลาจาก s = ((u+v)/2)t ได้', formulaUsed: '', summary: '', values: {}, steps: [] };
    t = (2 * s) / (u + v);
    a = s !== 0 ? (v * v - u * u) / (2 * s) : 0;
    used.push('s = ((u + v)/2)t', 'v² = u² + 2as');
    steps.push(`1) หาเวลา t = 2s/(u + v) = 2(${fmt(s)}) / (${fmt(u)} + ${fmt(v)}) = ${fmt(t)} s`);
    steps.push(`2) หาความเร่ง a = (v² − u²)/(2s) = ${fmt(a)} m/s²`);
  }
  // Case 10: a, s, t -> u, v
  else if (a !== null && s !== null && t !== null) {
    if (t === 0) return { ok: false, error: 'เวลา t ต้องมากกว่า 0', formulaUsed: '', summary: '', values: {}, steps: [] };
    u = (s - 0.5 * a * t * t) / t;
    v = u + a * t;
    used.push('s = ut + ½at²', 'v = u + at');
    steps.push(`1) หาความเร็วต้น u = (s − ½at²)/t = (${fmt(s)} − 0.5(${fmt(a)})(${fmt(t)})²)/${fmt(t)} = ${fmt(u)} m/s`);
    steps.push(`2) หาความเร็วปลาย v = u + at = ${fmt(u)} + (${fmt(a)})(${fmt(t)}) = ${fmt(v)} m/s`);
  }

  return {
    ok: true,
    formulaUsed: used.join(' และ '),
    summary: `u = ${fmt(u!)} m/s, v = ${fmt(v!)} m/s, a = ${fmt(a!)} m/s², s = ${fmt(s!)} m, t = ${fmt(t!)} s`,
    values: {
      'u (ความเร็วต้น)': `${fmt(u!)} m/s`,
      'v (ความเร็วปลาย)': `${fmt(v!)} m/s`,
      'a (ความเร่ง)': `${fmt(a!)} m/s²`,
      's (การกระจัด)': `${fmt(s!)} m`,
      't (เวลา)': `${fmt(t!)} s`,
    },
    steps,
  };
}

/**
 * 2. Physics Optics Lens & Mirror Equation Solver (1/f = 1/s + 1/s', m = -s'/s)
 */
export function solveLensMirror(input: {
  f?: number | null;
  s?: number | null;
  sPrime?: number | null;
}): StepSolverResult {
  const has = (x?: number | null): x is number =>
    typeof x === 'number' && Number.isFinite(x) && x !== 0;

  const count = [input.f, input.s, input.sPrime].filter(has).length;
  if (count !== 2) {
    return {
      ok: false,
      error: 'กรุณากรอกค่าที่ไม่เป็น 0 ให้ครบ 2 ตัวแปร (f, s หรือ s′)',
      formulaUsed: '',
      summary: '',
      values: {},
      steps: [],
    };
  }

  let f = has(input.f) ? input.f : null;
  let s = has(input.s) ? input.s : null;
  let sPrime = has(input.sPrime) ? input.sPrime : null;
  const steps: string[] = [];

  if (f !== null && s !== null) {
    const inv = 1 / f - 1 / s;
    if (Math.abs(inv) < 1e-9) {
      return {
        ok: true,
        formulaUsed: '1/f = 1/s + 1/s′',
        summary: 'ภาพเกิดที่ระยะอนันต์ (∞)',
        values: { 's′ (ระยะภาพ)': '∞ (อนันต์)', 'ลักษณะภาพ': 'รังสีขนานกัน (วางวัตถุที่จุดโฟกัส)' },
        steps: [`1/s′ = 1/${fmt(f)} − 1/${fmt(s)} = 0 → s′ = ∞`],
      };
    }
    sPrime = 1 / inv;
    steps.push(`1) แทนค่า 1/s′ = 1/f − 1/s = 1/${fmt(f)} − 1/${fmt(s)} = ${fmt(inv, 5)}`);
    steps.push(`2) กลับเศษส่วนได้ s′ = ${fmt(sPrime)} cm`);
  } else if (f !== null && sPrime !== null) {
    const inv = 1 / f - 1 / sPrime;
    if (Math.abs(inv) < 1e-9) return { ok: false, error: 'ระยะวัตถุ s เป็นอนันต์', formulaUsed: '', summary: '', values: {}, steps: [] };
    s = 1 / inv;
    steps.push(`1) แทนค่า 1/s = 1/f − 1/s′ = 1/${fmt(f)} − 1/${fmt(sPrime)} = ${fmt(inv, 5)}`);
    steps.push(`2) กลับเศษส่วนได้ s = ${fmt(s)} cm`);
  } else if (s !== null && sPrime !== null) {
    const inv = 1 / s + 1 / sPrime;
    if (Math.abs(inv) < 1e-9) return { ok: false, error: 'โฟกัส f เป็นอนันต์ (กระจกราบ)', formulaUsed: '', summary: '', values: {}, steps: [] };
    f = 1 / inv;
    steps.push(`1) แทนค่า 1/f = 1/s + 1/s′ = 1/${fmt(s)} + 1/${fmt(sPrime)} = ${fmt(inv, 5)}`);
    steps.push(`2) กลับเศษส่วนได้ f = ${fmt(f)} cm`);
  }

  const m = -sPrime! / s!;
  const absM = Math.abs(m);
  const imageType = sPrime! > 0 ? 'ภาพจริง หัวกลับ' : 'ภาพเสมือน หัวตั้ง';
  const sizeDesc =
    Math.abs(absM - 1) < 0.01 ? 'ขนาดเท่าวัตถุ' : absM > 1 ? `ขยาย ${fmt(absM, 2)} เท่า` : `ย่อ ${fmt(absM, 2)} เท่า`;

  steps.push(`3) กำลังขยาย m = −s′/s = −(${fmt(sPrime!)})/${fmt(s!)} = ${fmt(m, 3)} (${imageType}, ${sizeDesc})`);

  return {
    ok: true,
    formulaUsed: '1/f = 1/s + 1/s′ และ m = −s′/s',
    summary: `f = ${fmt(f!)} cm, s = ${fmt(s!)} cm, s′ = ${fmt(sPrime!)} cm • ${imageType} (${sizeDesc})`,
    values: {
      'f (ความยาวโฟกัส)': `${fmt(f!)} cm`,
      's (ระยะวัตถุ)': `${fmt(s!)} cm`,
      's′ (ระยะภาพ)': `${fmt(sPrime!)} cm`,
      'm (กำลังขยาย)': `${fmt(m, 3)}×`,
      'ลักษณะภาพ': `${imageType} • ${sizeDesc}`,
    },
    steps,
  };
}

/**
 * 3. Chemistry Ideal Gas Law Solver (PV = nRT, R = 0.0821 L·atm/(mol·K))
 */
export function solveIdealGas(input: {
  P?: number | null;
  V?: number | null;
  n?: number | null;
  T_celsius?: number | null;
}): StepSolverResult {
  const R = 0.0821;
  const has = (x?: number | null): x is number =>
    typeof x === 'number' && Number.isFinite(x);

  const count = [input.P, input.V, input.n, input.T_celsius].filter(has).length;
  if (count !== 3) {
    return {
      ok: false,
      error: 'กรุณากรอกค่าที่ทราบให้ครบ 3 ตัวแปร (P, V, n หรือ T °C)',
      formulaUsed: '',
      summary: '',
      values: {},
      steps: [],
    };
  }

  let P = has(input.P) ? input.P : null;
  let V = has(input.V) ? input.V : null;
  let n = has(input.n) ? input.n : null;
  let Tc = has(input.T_celsius) ? input.T_celsius : null;
  let Tk = Tc !== null ? Tc + 273.15 : null;

  if (Tk !== null && Tk <= 0) {
    return { ok: false, error: 'อุณหภูมิเคลวินต้องมากกว่า 0 K (−273.15°C)', formulaUsed: '', summary: '', values: {}, steps: [] };
  }

  const steps: string[] = [];
  if (Tc !== null) {
    steps.push(`1) แปลงอุณหภูมิเป็นเคลวิน: T = ${fmt(Tc, 2)} + 273.15 = ${fmt(Tk!, 2)} K`);
  }

  if (P === null) {
    if (V! <= 0) return { ok: false, error: 'ปริมาตร V ต้องมากกว่า 0', formulaUsed: '', summary: '', values: {}, steps: [] };
    P = (n! * R * Tk!) / V!;
    steps.push(`2) หาความดัน P = nRT/V = (${fmt(n!)})(0.0821)(${fmt(Tk!, 2)}) / ${fmt(V!)} = ${fmt(P)} atm`);
  } else if (V === null) {
    if (P <= 0) return { ok: false, error: 'ความดัน P ต้องมากกว่า 0', formulaUsed: '', summary: '', values: {}, steps: [] };
    V = (n! * R * Tk!) / P;
    steps.push(`2) หาปริมาตร V = nRT/P = (${fmt(n!)})(0.0821)(${fmt(Tk!, 2)}) / ${fmt(P)} = ${fmt(V)} L`);
  } else if (n === null) {
    n = (P * V) / (R * Tk!);
    steps.push(`2) หาจำนวนโมล n = PV/RT = (${fmt(P)})(${fmt(V)}) / ((0.0821)(${fmt(Tk!, 2)})) = ${fmt(n)} mol`);
  } else if (Tk === null) {
    if (n <= 0) return { ok: false, error: 'จำนวนโมล n ต้องมากกว่า 0', formulaUsed: '', summary: '', values: {}, steps: [] };
    Tk = (P * V) / (n * R);
    Tc = Tk - 273.15;
    steps.push(`1) หาอุณหภูมิ T = PV/nR = (${fmt(P)})(${fmt(V)}) / ((${fmt(n)})(0.0821)) = ${fmt(Tk, 2)} K`);
    steps.push(`2) แปลงกลับเป็นองศาเซลเซียส: ${fmt(Tk, 2)} − 273.15 = ${fmt(Tc, 2)} °C`);
  }

  return {
    ok: true,
    formulaUsed: 'PV = nRT (R = 0.0821 L·atm/mol·K)',
    summary: `P = ${fmt(P!)} atm, V = ${fmt(V!)} L, n = ${fmt(n!)} mol, T = ${fmt(Tc!, 2)}°C (${fmt(Tk!, 2)} K)`,
    values: {
      'P (ความดัน)': `${fmt(P!)} atm`,
      'V (ปริมาตร)': `${fmt(V!)} L`,
      'n (จำนวนโมล)': `${fmt(n!)} mol`,
      'T (อุณหภูมิ)': `${fmt(Tc!, 2)} °C (${fmt(Tk!, 2)} K)`,
    },
    steps,
  };
}

/**
 * 4. Biology Hardy-Weinberg Equilibrium Solver (p + q = 1, p² + 2pq + q² = 1)
 */
export function solveHardyWeinberg(input: {
  mode: 'q2_pct' | 'q';
  value: number;
}): StepSolverResult {
  if (!Number.isFinite(input.value)) {
    return { ok: false, error: 'กรุณากรอกตัวเลขที่ถูกต้อง', formulaUsed: '', summary: '', values: {}, steps: [] };
  }

  let q: number;
  const steps: string[] = [];

  if (input.mode === 'q2_pct') {
    if (input.value < 0 || input.value > 100) {
      return { ok: false, error: 'ร้อยละลักษณะด้อย (q²) ต้องอยู่ระหว่าง 0–100%', formulaUsed: '', summary: '', values: {}, steps: [] };
    }
    const q2 = input.value / 100;
    q = Math.sqrt(q2);
    steps.push(`1) เปลี่ยนร้อยละเป็นสัดส่วน: q² = ${fmt(input.value, 2)}% = ${fmt(q2, 4)}`);
    steps.push(`2) ถอดรากหาความถี่อัลลีลด้อย: q = √${fmt(q2, 4)} = ${fmt(q, 4)}`);
  } else {
    if (input.value < 0 || input.value > 1) {
      return { ok: false, error: 'ความถี่อัลลีล q ต้องอยู่ระหว่าง 0–1', formulaUsed: '', summary: '', values: {}, steps: [] };
    }
    q = input.value;
    steps.push(`1) ความถี่อัลลีลด้อย q = ${fmt(q, 4)}`);
  }

  const p = 1 - q;
  const p2 = p * p;
  const twoPq = 2 * p * q;
  const q2 = q * q;

  steps.push(`3) หาความถี่อัลลีลเด่น: p = 1 − q = 1 − ${fmt(q, 4)} = ${fmt(p, 4)}`);
  steps.push(
    `4) จีโนไทป์: AA (p²) = ${fmt(p2 * 100, 2)}%, พาหะ Aa (2pq) = ${fmt(twoPq * 100, 2)}%, aa (q²) = ${fmt(q2 * 100, 2)}%`
  );

  return {
    ok: true,
    formulaUsed: 'p + q = 1 และ p² + 2pq + q² = 1',
    summary: `p = ${fmt(p, 3)}, q = ${fmt(q, 3)} • พาหะ (2pq) = ${fmt(twoPq * 100, 2)}%`,
    values: {
      'p (อัลลีลเด่น A)': fmt(p, 4),
      'q (อัลลีลด้อย a)': fmt(q, 4),
      'AA (เด่นแท้ p²)': `${fmt(p2 * 100, 2)}%`,
      'Aa (พาหะ 2pq)': `${fmt(twoPq * 100, 2)}%`,
      'aa (ด้อย q²)': `${fmt(q2 * 100, 2)}%`,
    },
    steps,
  };
}
