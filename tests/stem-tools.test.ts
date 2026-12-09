import { describe, expect, it } from 'vitest';
import {
  calculateMolarMass,
  computeCombinatorics,
  computePunnettSquare,
  computeQuickStats,
  searchElements,
  solveQuadratic,
  transcribeAndTranslateDna,
} from '@/lib/helpers/stem-tools';

describe('All-Subjects STEM Helpers (Chemistry, Biology, Math, Physics)', () => {
  it('calculates molar mass accurately including parentheses and hydrates', () => {
    const water = calculateMolarMass('H2O');
    expect(water.ok).toBe(true);
    if (water.ok) expect(water.molarMass).toBeCloseTo(18.015, 2);

    const caoh2 = calculateMolarMass('Ca(OH)2');
    expect(caoh2.ok).toBe(true);
    if (caoh2.ok) expect(caoh2.molarMass).toBeCloseTo(74.093, 2);

    const hydrate = calculateMolarMass('CuSO4.5H2O');
    expect(hydrate.ok).toBe(true);
    if (hydrate.ok) expect(hydrate.molarMass).toBeCloseTo(249.68, 1);

    const invalid = calculateMolarMass('Xx2');
    expect(invalid.ok).toBe(false);
  });

  it('searches periodic table by symbol, atomic number, or Thai/English name', () => {
    expect(searchElements('Fe')[0]?.symbol).toBe('Fe');
    expect(searchElements('79')[0]?.symbol).toBe('Au');
    expect(searchElements('ออกซิเจน')[0]?.symbol).toBe('O');
  });

  it('transcribes DNA to mRNA and translates codons to amino acids', () => {
    const res = transcribeAndTranslateDna('ATGGCTTAA');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.mrna).toBe('AUGGCUUAA');
      expect(res.codons).toEqual(['AUG', 'GCU', 'UAA']);
      expect(res.aminoAcids).toEqual(['Met (Start)', 'Ala', 'STOP']);
    }
  });

  it('computes monohybrid Punnett square genotype and phenotype ratios', () => {
    const res = computePunnettSquare('Aa', 'Aa');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.grid).toEqual([
        ['AA', 'Aa'],
        ['Aa', 'aa'],
      ]);
      expect(res.genotypeCounts).toEqual({ AA: 1, Aa: 2, aa: 1 });
      expect(res.dominantPercent).toBe(75);
      expect(res.recessivePercent).toBe(25);
    }
  });

  it('solves quadratic equations, combinatorics, and quick stats accurately', () => {
    const q1 = solveQuadratic(1, -5, 6);
    expect(q1.ok).toBe(true);
    if (q1.ok) expect(q1.rootsLabel).toContain('3');

    const qComplex = solveQuadratic(1, 0, 4);
    expect(qComplex.ok).toBe(true);
    if (qComplex.ok) expect(qComplex.rootsLabel).toContain('i');

    const comb = computeCombinatorics(5, 2);
    expect(comb.ok).toBe(true);
    if (comb.ok) {
      expect(comb.nPr).toBe(20);
      expect(comb.nCr).toBe(10);
      expect(comb.nFact).toBe(120);
    }

    const stats = computeQuickStats('10, 20, 30, 40');
    expect(stats.ok).toBe(true);
    if (stats.ok) {
      expect(stats.mean).toBe(25);
      expect(stats.median).toBe(25);
      expect(stats.count).toBe(4);
    }
  });
});

import {
  calculatePh,
  PERIODIC_ELEMENTS,
  solveDilution,
  solveOhm,
} from '@/lib/helpers/stem-tools';

describe('Full 118-Element Periodic Table, pH, Dilution & Ohm Calculators', () => {
  it('contains all 118 IUPAC elements in exact Z=1..118 order with valid electron configs', () => {
    expect(PERIODIC_ELEMENTS).toHaveLength(118);
    expect(PERIODIC_ELEMENTS[0].symbol).toBe('H');
    expect(PERIODIC_ELEMENTS[117].symbol).toBe('Og');
    expect(PERIODIC_ELEMENTS.every((e, i) => e.z === i + 1)).toBe(true);
    expect(PERIODIC_ELEMENTS[23].config).toBe('[Ar] 3d⁵ 4s¹'); // Cr exception
    expect(PERIODIC_ELEMENTS[28].config).toBe('[Ar] 3d¹⁰ 4s¹'); // Cu exception

    const wo3 = calculateMolarMass('WO3');
    expect(wo3.ok).toBe(true);
    if (wo3.ok) expect(wo3.molarMass).toBeCloseTo(231.837, 2);
  });

  it('computes pH/pOH, dilution C1V1=C2V2, and Ohm V=IR/P=IV accurately', () => {
    const ph = calculatePh('h_conc', 0.001);
    expect(ph.ok).toBe(true);
    if (ph.ok) {
      expect(ph.ph).toBe(3);
      expect(ph.poh).toBe(11);
      expect(ph.nature).toContain('กรด');
    }

    expect(solveDilution(2, 50, 0.5)).toBe(200);
    expect(solveOhm(12, 3, null)).toEqual({ v: 12, i: 3, r: 4, p: 36 });
  });
});
