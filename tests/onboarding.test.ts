import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  clampSpotlightRect,
  computeCoachCardLayout,
} from '@/lib/onboarding/positioning';
import {
  CONTEXT_TOURS,
  createSandboxDemoSubject,
  DEMO_AUTOPILOT_SEQUENCE,
  DEMO_SANDBOX_ANSWER_KEY,
  DEMO_SANDBOX_CHAPTER_ID,
  DEMO_SANDBOX_SUBJECT_ID,
  ONBOARDING_STORAGE_KEY,
} from '@/lib/onboarding/tours';

describe('Contextual Onboarding Tours & Sandbox Mission', () => {
  it('resets previous onboarding via v4 storage key and covers every page & modal with bullets', () => {
    expect(ONBOARDING_STORAGE_KEY).toBe('answercheck_seen_tours_v4');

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
        expect(step.bullets && step.bullets.length >= 2).toBe(true);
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

  it('places Physics SI units & constants first in StudyHelpersDrawer', () => {
    const drawerSrc = fs.readFileSync('src/components/helpers/StudyHelpersDrawer.tsx', 'utf8');
    expect(drawerSrc).toContain("useState<'constants' | 'calc' | 'formulas'>('constants')");
    const siIdx = drawerSrc.indexOf('หน่วยฐาน SI (7 SI Base Units)');
    const constIdx = drawerSrc.indexOf('ค่าคงตัวฟิสิกส์ (แตะเพื่อส่งเข้าเครื่องคิดเลข)');
    expect(siIdx).toBeGreaterThan(0);
    expect(constIdx).toBeGreaterThan(siIdx);
  });
});

describe('Spotlight & Coach Card Positioning Across Viewports', () => {
  const viewports = [
    { name: 'iPhone SE', w: 375, h: 667 },
    { name: 'iPhone 16', w: 393, h: 852 },
    { name: 'iPad Portrait', w: 768, h: 1024 },
    { name: 'iPad Landscape', w: 1024, h: 768 },
    { name: 'Desktop', w: 1440, h: 900 },
  ];

  it('never clips coach card outside viewport bounds for top, bottom, or giant targets', () => {
    const cardHeight = 290;
    for (const vp of viewports) {
      const targets = [
        // Top header button
        { top: 12, left: vp.w - 130, width: 110, height: 40 },
        // Bottom nav button
        { top: vp.h - 68, left: vp.w / 2 - 36, width: 72, height: 54 },
        // Mid-screen question card
        { top: vp.h / 2 - 32, left: 16, width: Math.min(500, vp.w - 32), height: 64 },
        // Giant scrollable body
        { top: 90, left: 12, width: vp.w - 24, height: vp.h - 140 },
      ];

      for (const rawTarget of targets) {
        const spot = clampSpotlightRect(rawTarget, vp.w, vp.h);
        expect(spot.top).toBeGreaterThanOrEqual(4);
        expect(spot.left).toBeGreaterThanOrEqual(4);
        expect(spot.left + spot.width).toBeLessThanOrEqual(vp.w - 4);
        expect(spot.top + spot.height).toBeLessThanOrEqual(vp.h - 4);

        const layout = computeCoachCardLayout({
          spotlight: spot,
          viewportWidth: vp.w,
          viewportHeight: vp.h,
          cardHeight,
        });

        expect(layout.left).toBeGreaterThanOrEqual(12);
        expect(layout.left + layout.width).toBeLessThanOrEqual(vp.w - 12);
        expect(layout.top).toBeGreaterThanOrEqual(14);
        expect(layout.top + cardHeight).toBeLessThanOrEqual(vp.h - 14);
      }
    }
  });

  it('places coach card below top elements and above bottom elements without overlap', () => {
    const topSpot = clampSpotlightRect({ top: 16, left: 20, width: 320, height: 52 }, 393, 852);
    const below = computeCoachCardLayout({
      spotlight: topSpot,
      viewportWidth: 393,
      viewportHeight: 852,
      cardHeight: 280,
    });
    expect(below.placement).toBe('below');
    expect(below.top).toBeGreaterThanOrEqual(topSpot.top + topSpot.height);

    const botSpot = clampSpotlightRect({ top: 770, left: 150, width: 90, height: 56 }, 393, 852);
    const above = computeCoachCardLayout({
      spotlight: botSpot,
      viewportWidth: 393,
      viewportHeight: 852,
      cardHeight: 280,
    });
    expect(above.placement).toBe('above');
    expect(above.top + 280).toBeLessThanOrEqual(botSpot.top);
  });
});
