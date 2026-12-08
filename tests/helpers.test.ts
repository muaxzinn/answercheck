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
});
