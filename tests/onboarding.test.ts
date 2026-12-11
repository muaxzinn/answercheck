import { describe, expect, it } from 'vitest';
import {
  CONTEXT_TOURS,
  createSandboxDemoSubject,
  DEMO_AUTOPILOT_SEQUENCE,
  DEMO_SANDBOX_ANSWER_KEY,
  DEMO_SANDBOX_CHAPTER_ID,
  DEMO_SANDBOX_SUBJECT_ID,
} from '@/lib/onboarding/tours';

describe('Contextual Onboarding Tours & Sandbox Mission', () => {
  it('defines detailed first-time tours for every major page and feature modal', () => {
    const requiredContexts = [
      'home',
      'library',
      'catalog',
      'settings',
      'print_studio',
      'omr_scanner',
      'study_helpers',
      'create_sheet',
    ] as const;

    for (const ctx of requiredContexts) {
      const steps = CONTEXT_TOURS[ctx];
      expect(steps.length).toBeGreaterThan(0);
      for (const step of steps) {
        expect(step.id.length).toBeGreaterThan(2);
        expect(step.selector.startsWith('[data-tour=')).toBe(true);
        expect(step.title.trim().length).toBeGreaterThan(3);
        expect(step.description.trim().length).toBeGreaterThan(15);
      }
    }
  });

  it('does not force printing or camera capture in print_studio or omr_scanner tours', () => {
    for (const step of [...CONTEXT_TOURS.print_studio, ...CONTEXT_TOURS.omr_scanner]) {
      expect(step.requireAction).not.toBe(true);
    }
  });

  it('creates a valid 5-question sandbox demo subject with pre-filled answer keys', () => {
    const demo = createSandboxDemoSubject();
    expect(demo.id).toBe(DEMO_SANDBOX_SUBJECT_ID);
    expect(demo.chapters).toHaveLength(1);
    const ch = demo.chapters[0];
    expect(ch.id).toBe(DEMO_SANDBOX_CHAPTER_ID);
    expect(ch.questions).toHaveLength(5);
    expect(Object.keys(ch.answerKey)).toHaveLength(5);
    expect(ch.answerKey).toEqual(DEMO_SANDBOX_ANSWER_KEY);
  });

  it('configures animated auto-pilot for Q3-Q5 with one intentional wrong answer on Q4', () => {
    expect(DEMO_AUTOPILOT_SEQUENCE.map((s) => s.qNum)).toEqual([3, 4, 5]);
    const q4 = DEMO_AUTOPILOT_SEQUENCE.find((s) => s.qNum === 4)!;
    expect(q4.choice).not.toBe(DEMO_SANDBOX_ANSWER_KEY[4]);
    const q3 = DEMO_AUTOPILOT_SEQUENCE.find((s) => s.qNum === 3)!;
    expect(q3.choice).toBe(DEMO_SANDBOX_ANSWER_KEY[3]);
    const q5 = DEMO_AUTOPILOT_SEQUENCE.find((s) => s.qNum === 5)!;
    expect(q5.choice).toBe(DEMO_SANDBOX_ANSWER_KEY[5]);
  });
});
