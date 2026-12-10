import { solveHardyWeinberg, solveIdealGas, solveLensMirror, solveSuvat } from '@/lib/helpers/step-solvers';
import { BIO_FORMULAS, enrichFormulaGroups, EXTRA_CHEM_FORMULAS, EXTRA_MATH_FORMULAS } from '@/lib/helpers/formula-guides';
import { CHEM_FORMULAS, MATH_FORMULAS } from '@/lib/helpers/reference-bank';
import { PHYSICS_FORMULAS } from '@/lib/helpers/stem-tools';
import { describe, expect, it } from 'vitest';
import { convertUnit, evaluateExpression } from '@/lib/helpers/calculator';

describe('Study Helpers: Scientific Calculator & Unit Converter', () => {
  it('evaluates scientific expressions safely without eval', () => {
    expect(evaluateExpression('2 + 3 * 4').value).toBe(14);
    expect(evaluateExpression('(2 + 3) * 4').value).toBe(20);
    expect(evaluateExpression('2 ^ 3 ^ 2').value).toBe(512);
    expect(evaluateExpression('sin(30)', 'deg').value).toBeCloseTo(0.5, 6);
    expect(evaluateExpression('sqrt(16) + log(100)').value).toBe(6);
    expect(evaluateExpression('10 / 0').ok).toBe(false);
    expect(evaluateExpression('sqrt(-4)').ok).toBe(false);
  });

  it('converts physics/chemistry units accurately', () => {
    expect(convertUnit('length', 150, 'cm', 'm')).toBe(1.5);
    expect(convertUnit('temperature', 0, 'c', 'k')).toBe(273.15);
    expect(convertUnit('temperature', 212, 'f', 'c')).toBe(100);
    expect(convertUnit('pressure', 1, 'atm', 'pa')).toBe(101325);
    expect(convertUnit('energy', 1, 'kcal', 'j')).toBe(4184);
  });

  it("enriches Math, Physics, Chemistry, and Biology formulas with interactive usage guides", () => {
    const math = enrichFormulaGroups([...MATH_FORMULAS, ...EXTRA_MATH_FORMULAS]);
    const phys = enrichFormulaGroups(PHYSICS_FORMULAS);
    const chem = enrichFormulaGroups([...CHEM_FORMULAS, ...EXTRA_CHEM_FORMULAS]);

    expect(math.length).toBeGreaterThanOrEqual(12);
    expect(phys.length).toBeGreaterThanOrEqual(9);
    expect(chem.flatMap((g) => g.items).length).toBeGreaterThanOrEqual(8);
    expect(BIO_FORMULAS.length).toBeGreaterThanOrEqual(2);

    const quad = math.flatMap((g) => g.items).find((i) => i.label === "สูตรสมการกำลังสอง");
    expect(quad?.variables).toBeTruthy();
    expect(quad?.usage).toBeTruthy();
    expect(quad?.example).toBeTruthy();
    expect(quad?.tip).toBeTruthy();

    const hw = BIO_FORMULAS.flatMap((g) => g.items).find((i) => i.label?.includes("Hardy"));
    expect(hw?.tex).toContain("p^2 + 2pq + q^2 = 1");
    expect(hw?.example).toContain("18%");
  });

  it("achieves 100% interactive guide coverage across all Math, Physics, Chemistry, and Biology formulas", () => {
    const allGroups = [
      ...enrichFormulaGroups([...MATH_FORMULAS, ...EXTRA_MATH_FORMULAS]),
      ...enrichFormulaGroups(PHYSICS_FORMULAS),
      ...enrichFormulaGroups([...CHEM_FORMULAS, ...EXTRA_CHEM_FORMULAS]),
      ...BIO_FORMULAS,
    ];
    const allItems = allGroups.flatMap((g) => g.items);
    const missing = allItems.filter((i) => !i.variables || !i.usage || !i.example || !i.tip);
    expect(missing.map((m) => m.label || m.tex)).toEqual([]);
    expect(allItems.length).toBeGreaterThanOrEqual(140);
  });

  it("solves SUVAT, Lens/Mirror, Ideal Gas, and Hardy-Weinberg with step-by-step workings", () => {
    const suvat = solveSuvat({ u: 0, a: 2, t: 5 });
    expect(suvat.ok).toBe(true);
    expect(suvat.values['v (ความเร็วปลาย)']).toBe('10 m/s');
    expect(suvat.values['s (การกระจัด)']).toBe('25 m');
    expect(suvat.steps.length).toBeGreaterThanOrEqual(2);

    const lens = solveLensMirror({ f: 10, s: 15 });
    expect(lens.ok).toBe(true);
    expect(lens.values['s′ (ระยะภาพ)']).toBe('30 cm');
    expect(lens.values['ลักษณะภาพ']).toContain('ภาพจริง');

    const gas = solveIdealGas({ V: 24.63, n: 1, T_celsius: 27 });
    expect(gas.ok).toBe(true);
    expect(gas.values['P (ความดัน)']).toContain('1');

    const hw = solveHardyWeinberg({ mode: 'q2_pct', value: 1 });
    expect(hw.ok).toBe(true);
    expect(hw.values['Aa (พาหะ 2pq)']).toBe('18%');
  });
});
