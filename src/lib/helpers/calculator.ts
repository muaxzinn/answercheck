// Safe recursive-descent Scientific Calculator + Unit Converter (zero eval / zero Function)

export interface CalcResult {
  ok: boolean;
  value?: number;
  formatted?: string;
  error?: string;
}

type Token =
  | { type: 'num'; value: number }
  | { type: 'ident'; value: string }
  | { type: 'op'; value: string }
  | { type: 'lparen' }
  | { type: 'rparen' };

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = expr.replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/π/g, 'pi');

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let start = i;
      let dots = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') dots++;
        i++;
      }
      if (dots > 1) throw new Error('รูปแบบตัวเลขไม่ถูกต้อง');
      const val = Number(s.slice(start, i));
      if (!Number.isFinite(val)) throw new Error('ตัวเลขไม่ถูกต้อง');
      tokens.push({ type: 'num', value: val });
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let start = i;
      while (i < s.length && /[a-zA-Z0-9]/.test(s[i])) i++;
      tokens.push({ type: 'ident', value: s.slice(start, i).toLowerCase() });
      continue;
    }
    if ('+-*/^%'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    throw new Error(`ไม่รองรับสัญลักษณ์ "${ch}"`);
  }
  return tokens;
}

export function evaluateExpression(expr: string, angleMode: 'deg' | 'rad' = 'deg'): CalcResult {
  const trimmed = expr.trim();
  if (!trimmed) return { ok: false, error: 'กรุณากรอกนิพจน์' };

  try {
    const tokens = tokenize(trimmed);
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];
    const toRad = (v: number) => (angleMode === 'deg' ? (v * Math.PI) / 180 : v);

    function parseExpr(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek() as { value: string }).value.match(/^[+-]$/)) {
        const op = (consume() as { value: string }).value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parsePower();
      while (peek()?.type === 'op' && ['*', '/', '%'].includes((peek() as { value: string }).value)) {
        const op = (consume() as { value: string }).value;
        const right = parsePower();
        if (op === '*') left *= right;
        else if (op === '/') {
          if (right === 0) throw new Error('ไม่สามารถหารด้วย 0 ได้');
          left /= right;
        } else {
          if (right === 0) throw new Error('ไม่สามารถ mod ด้วย 0 ได้');
          left %= right;
        }
      }
      return left;
    }

    function parsePower(): number {
      let base = parseUnary();
      if (peek()?.type === 'op' && (peek() as { value: string }).value === '^') {
        consume();
        const exp = parsePower(); // right-associative
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary(): number {
      if (peek()?.type === 'op' && (peek() as { value: string }).value === '-') {
        consume();
        return -parseUnary();
      }
      if (peek()?.type === 'op' && (peek() as { value: string }).value === '+') {
        consume();
        return parseUnary();
      }
      return parsePrimary();
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) throw new Error('นิพจน์ไม่สมบูรณ์');

      if (tok.type === 'num') {
        consume();
        return tok.value;
      }
      if (tok.type === 'lparen') {
        consume();
        const val = parseExpr();
        if (peek()?.type !== 'rparen') throw new Error('วงเล็บปิดไม่ครบ');
        consume();
        return val;
      }
      if (tok.type === 'ident') {
        consume();
        if (tok.value === 'pi') return Math.PI;
        if (tok.value === 'e') return Math.E;

        if (peek()?.type !== 'lparen') {
          throw new Error(`ฟังก์ชัน "${tok.value}" ต้องใส่วงเล็บ`);
        }
        consume();
        const arg = parseExpr();
        if (peek()?.type !== 'rparen') throw new Error('วงเล็บปิดไม่ครบ');
        consume();

        switch (tok.value) {
          case 'sin':
            return Math.sin(toRad(arg));
          case 'cos':
            return Math.cos(toRad(arg));
          case 'tan':
            return Math.tan(toRad(arg));
          case 'sqrt':
            if (arg < 0) throw new Error('ไม่สามารถถอดรากที่สองของค่าติดลบได้');
            return Math.sqrt(arg);
          case 'abs':
            return Math.abs(arg);
          case 'log':
            if (arg <= 0) throw new Error('log ต้องรับค่ามากกว่า 0');
            return Math.log10(arg);
          case 'ln':
            if (arg <= 0) throw new Error('ln ต้องรับค่ามากกว่า 0');
            return Math.log(arg);
          case 'round':
            return Math.round(arg);
          default:
            throw new Error(`ไม่รู้จักฟังก์ชัน "${tok.value}"`);
        }
      }
      throw new Error('รูปแบบนิพจน์ไม่ถูกต้อง');
    }

    const value = parseExpr();
    if (pos < tokens.length) {
      throw new Error('นิพจน์มีส่วนเกินที่ไม่ถูกต้อง');
    }
    if (!Number.isFinite(value)) {
      throw new Error('ผลลัพธ์เกินขอบเขตตัวเลข');
    }
    // Trim floating-point noise like 0.30000000000000004
    const clean = Math.abs(value) < 1e-12 ? 0 : Number(value.toPrecision(12));
    return { ok: true, value: clean, formatted: String(clean) };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'ไม่สามารถคำนวณได้',
    };
  }
}

export type UnitCategory = 'length' | 'mass' | 'temperature' | 'time' | 'pressure' | 'energy';

export interface UnitDef {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (v: number) => number;
}

export const UNIT_CATEGORIES: Record<UnitCategory, { name: string; units: UnitDef[] }> = {
  length: {
    name: 'ความยาว',
    units: [
      { id: 'mm', label: 'มิลลิเมตร (mm)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'cm', label: 'เซนติเมตร (cm)', toBase: (v) => v / 100, fromBase: (v) => v * 100 },
      { id: 'm', label: 'เมตร (m)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'km', label: 'กิโลเมตร (km)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'in', label: 'นิ้ว (in)', toBase: (v) => v * 0.0254, fromBase: (v) => v / 0.0254 },
    ],
  },
  mass: {
    name: 'มวล',
    units: [
      { id: 'mg', label: 'มิลลิกรัม (mg)', toBase: (v) => v / 1000, fromBase: (v) => v * 1000 },
      { id: 'g', label: 'กรัม (g)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kg', label: 'กิโลกรัม (kg)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'lb', label: 'ปอนด์ (lb)', toBase: (v) => v * 453.59237, fromBase: (v) => v / 453.59237 },
    ],
  },
  temperature: {
    name: 'อุณหภูมิ',
    units: [
      { id: 'c', label: 'เซลเซียส (°C)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'k', label: 'เคลวิน (K)', toBase: (v) => v - 273.15, fromBase: (v) => v + 273.15 },
      {
        id: 'f',
        label: 'ฟาเรนไฮต์ (°F)',
        toBase: (v) => ((v - 32) * 5) / 9,
        fromBase: (v) => (v * 9) / 5 + 32,
      },
    ],
  },
  time: {
    name: 'เวลา',
    units: [
      { id: 's', label: 'วินาที (s)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'min', label: 'นาที (min)', toBase: (v) => v * 60, fromBase: (v) => v / 60 },
      { id: 'hr', label: 'ชั่วโมง (hr)', toBase: (v) => v * 3600, fromBase: (v) => v / 3600 },
    ],
  },
  pressure: {
    name: 'ความดัน',
    units: [
      { id: 'pa', label: 'ปาสคาล (Pa)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kpa', label: 'กิโลปาสคาล (kPa)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'atm', label: 'บรรยากาศ (atm)', toBase: (v) => v * 101325, fromBase: (v) => v / 101325 },
      { id: 'mmhg', label: 'mmHg (Torr)', toBase: (v) => v * 133.322368, fromBase: (v) => v / 133.322368 },
    ],
  },
  energy: {
    name: 'พลังงาน',
    units: [
      { id: 'j', label: 'จูล (J)', toBase: (v) => v, fromBase: (v) => v },
      { id: 'kj', label: 'กิโลจูล (kJ)', toBase: (v) => v * 1000, fromBase: (v) => v / 1000 },
      { id: 'cal', label: 'แคลอรี (cal)', toBase: (v) => v * 4.184, fromBase: (v) => v / 4.184 },
      { id: 'kcal', label: 'กิโลแคลอรี (kcal)', toBase: (v) => v * 4184, fromBase: (v) => v / 4184 },
    ],
  },
};

export function convertUnit(
  category: UnitCategory,
  value: number,
  fromId: string,
  toId: string
): number | null {
  if (!Number.isFinite(value)) return null;
  const cat = UNIT_CATEGORIES[category];
  const from = cat.units.find((u) => u.id === fromId);
  const to = cat.units.find((u) => u.id === toId);
  if (!from || !to) return null;
  const base = from.toBase(value);
  const result = to.fromBase(base);
  return Number(result.toPrecision(10));
}
