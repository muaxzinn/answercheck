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
});
