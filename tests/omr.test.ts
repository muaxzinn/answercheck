import { describe, expect, it } from 'vitest';
import { scanOmrImage } from '@/lib/omr/engine';
import { buildOmrLayout, getPageDimensionsMm, inspectOmrBubbleSpec, OMR_BUBBLE_STANDARD_MM, renderOmrDocumentSvg, renderOmrSheetSvg, type OmrSheetConfig } from '@/lib/omr/layout';

/**
 * Renders a synthetic RGBA raster image of an AnswerCheck OMR sheet
 * with known filled bubbles and subtle uneven lighting to test the full CV pipeline.
 */
function renderSyntheticOmrRaster(
  config: OmrSheetConfig,
  filledAnswers: Record<number, string>,
  scale = 4 // 4 px/mm => 840 x 1188 px
) {
  const layout = buildOmrLayout(config);
  const w = Math.round(layout.page.w * scale);
  const h = Math.round(layout.page.h * scale);
  const rgba = new Uint8ClampedArray(w * h * 4);

  // Fill white paper with subtle left-to-right lighting gradient (248 -> 215)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const shade = Math.round(248 - (x / w) * 28 - (y / h) * 10);
      const idx = (y * w + x) * 4;
      rgba[idx] = shade;
      rgba[idx + 1] = shade;
      rgba[idx + 2] = shade;
      rgba[idx + 3] = 255;
    }
  }

  const drawRect = (cxMm: number, cyMm: number, sizeMm: number, val: number) => {
    const x0 = Math.max(0, Math.round((cxMm - sizeMm / 2) * scale));
    const x1 = Math.min(w - 1, Math.round((cxMm + sizeMm / 2) * scale));
    const y0 = Math.max(0, Math.round((cyMm - sizeMm / 2) * scale));
    const y1 = Math.min(h - 1, Math.round((cyMm + sizeMm / 2) * scale));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const idx = (y * w + x) * 4;
        rgba[idx] = val;
        rgba[idx + 1] = val;
        rgba[idx + 2] = val;
      }
    }
  };

  const drawCircle = (cxMm: number, cyMm: number, rMm: number, filled: boolean) => {
    const cx = cxMm * scale;
    const cy = cyMm * scale;
    const r = rMm * scale;
    const x0 = Math.max(0, Math.floor(cx - r - 2));
    const x1 = Math.min(w - 1, Math.ceil(cx + r + 2));
    const y0 = Math.max(0, Math.floor(cy - r - 2));
    const y1 = Math.min(h - 1, Math.ceil(cy + r + 2));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (filled ? d <= r * 0.92 : Math.abs(d - r) <= 0.9) {
          const idx = (y * w + x) * 4;
          const v = filled ? 35 : 60;
          rgba[idx] = v;
          rgba[idx + 1] = v;
          rgba[idx + 2] = v;
        }
      }
    }
  };

  // Draw 4 corner fiducials
  for (const m of layout.markers) {
    drawRect(m.x, m.y, m.size, 15);
  }

  // Draw all bubbles (filled where specified)
  for (const q of layout.questions) {
    const expected = filledAnswers[q.num];
    for (const b of q.bubbles) {
      drawCircle(b.x, b.y, b.r, b.choice === expected);
    }
  }

  return { rgba, w, h };
}

describe('OMR Layout & Pure TS Scanner Engine', () => {
  it('generates valid A4 SVG and coordinates for 20, 30, 60, and 100 questions', () => {
    for (const numQuestions of [20, 30, 60, 100]) {
      const cfg: OmrSheetConfig = {
        subjectName: 'คณิตศาสตร์',
        chapterName: `ชุดที่ ${numQuestions}`,
        numQuestions,
        choices: ['ก', 'ข', 'ค', 'ง'],
      };
      const layout = buildOmrLayout(cfg);
      expect(layout.questions).toHaveLength(numQuestions);
      for (const q of layout.questions) {
        for (const b of q.bubbles) {
          expect(b.x).toBeGreaterThan(18);
          expect(b.x).toBeLessThan(192);
          expect(b.y).toBeGreaterThan(56);
          expect(b.y).toBeLessThan(278);
        }
      }
      const svg = renderOmrSheetSvg(cfg);
      expect(svg).toContain('<svg');
      expect(svg).toContain('AnswerCheck');
    }
  });

  it('scans a 30-question synthetic sheet with 100% accuracy under uneven lighting', () => {
    const choices = ['ก', 'ข', 'ค', 'ง'];
    const cfg: OmrSheetConfig = {
      subjectName: 'ฟิสิกส์',
      chapterName: 'กลศาสตร์',
      numQuestions: 30,
      choices,
    };

    const groundTruth: Record<number, string> = {};
    for (let i = 1; i <= 30; i++) {
      // Leave Q15 intentionally blank to test blank detection
      if (i === 15) continue;
      groundTruth[i] = choices[(i * 7) % 4];
    }

    const { rgba, w, h } = renderSyntheticOmrRaster(cfg, groundTruth);
    const result = scanOmrImage(rgba, w, h, cfg);

    expect(result.ok).toBe(true);
    expect(result.summary.total).toBe(30);
    expect(result.summary.filled).toBe(29);
    expect(result.summary.blank).toBe(1);

    for (const q of result.questions) {
      if (q.num === 15) {
        expect(q.status).toBe('blank');
        expect(q.answer).toBeNull();
      } else {
        expect(q.status).toBe('filled');
        expect(q.answer).toBe(groundTruth[q.num]);
      }
    }
  });

  it('renders official Sarabun SVG for A4 full, A4 half-fold 2-up (portrait & landscape), and A5 single', () => {
    const cfg: OmrSheetConfig = {
      subjectName: 'ข้อสอบจริง A-Level TCAS69 — สายวิทย์-คณิต (พร้อมคลังเฉลยทางการ ทปอ.)',
      chapterName: 'รหัส 64 ฟิสิกส์ (ตอนที่ 1 ปรนัย 25 ข้อ • เฉลยทางการครบ)',
      numQuestions: 25,
      choices: ['1', '2', '3', '4', '5'],
    };

    const a4Full = renderOmrDocumentSvg(cfg, { preset: 'a4_full', orientation: 'portrait', showStudentName: true, showScoreBox: true });
    expect(a4Full).toContain('Sarabun');
    expect(a4Full).toContain('viewBox="0 0 210 297"');
    expect(a4Full).toContain('clipPath');
    expect(a4Full).toContain('คะแนนที่ได้');

    const a4HalfLand = renderOmrDocumentSvg(cfg, { preset: 'a4_half_2up', orientation: 'landscape', showStudentName: true, showScoreBox: true });
    expect(a4HalfLand).toContain('viewBox="0 0 297 210"');
    expect(a4HalfLand).toContain('stroke-dasharray="2.4,2.4"');
    expect(a4HalfLand).toContain('omr-L');
    expect(a4HalfLand).toContain('omr-R');

    const a4HalfPort = renderOmrDocumentSvg(cfg, { preset: 'a4_half_2up', orientation: 'portrait', showStudentName: false, showScoreBox: true });
    expect(a4HalfPort).toContain('viewBox="0 0 210 297"');
    expect(a4HalfPort).toContain('omr-T');
    expect(a4HalfPort).toContain('omr-B');
    expect(a4HalfPort).not.toContain('ชื่อ–สกุล');
    expect(a4HalfPort).toContain('คะแนนที่ได้');

    const a5 = getPageDimensionsMm({ preset: 'a5_single', orientation: 'landscape' });
    expect(a5.w).toBe(210);
    expect(a5.h).toBe(148);
    expect(a5.cssPageSize).toBe('A5 landscape');
  });

  it('auto-optimizes bubble diameter strictly within official OMR standard (3.2–4.6 mm) on A4', () => {
    for (const numQuestions of [10, 20, 30, 50, 60, 100]) {
      const cfg: OmrSheetConfig = {
        subjectName: 'กระดาษคำตอบ',
        chapterName: 'มาตรฐาน',
        numQuestions,
        choices: ['1', '2', '3', '4', '5'],
      };
      const spec = inspectOmrBubbleSpec(cfg, { preset: 'a4_full', orientation: 'portrait' });
      expect(spec.diameterMm).toBeGreaterThanOrEqual(OMR_BUBBLE_STANDARD_MM.minDiameter);
      expect(spec.diameterMm).toBeLessThanOrEqual(OMR_BUBBLE_STANDARD_MM.maxDiameter);
      expect(spec.inStandardRange).toBe(true);
    }
  });

  it("supports granular per-sheet header fields (subject blank line + score only, no student name)", () => {
    const cfg: OmrSheetConfig = {
      subjectName: "ฟิสิกส์",
      chapterName: "ชุดที่ 1",
      numQuestions: 50,
      choices: ["1", "2", "3", "4", "5"],
    };

    const subjectScoreOnly = renderOmrDocumentSvg(cfg, {
      preset: "a4_full",
      orientation: "portrait",
      showSubjectField: true,
      subjectBlankLine: true,
      showChapterField: false,
      showStudentName: false,
      showDateField: false,
      showScoreBox: true,
      showMarkingGuide: false,
    });
    expect(subjectScoreOnly).toContain("วิชา:");
    expect(subjectScoreOnly).toContain("____");
    expect(subjectScoreOnly).toContain("คะแนนที่ได้");
    expect(subjectScoreOnly).not.toContain("ชุดสอบ:");
    expect(subjectScoreOnly).not.toContain("ชื่อ–สกุล");
    expect(subjectScoreOnly).not.toContain("ห้ามกากบาท");
  });

  it("groups columns cleanly in multiples of 5 or 10 (e.g., 25Q -> 10-10-5, 50Q -> 25-25, 100Q -> 25-25-25-25)", () => {
    const check = (numQuestions: number, expected: number[]) => {
      const spec = inspectOmrBubbleSpec(
        {
          subjectName: "ทดสอบ",
          chapterName: "ชุดที่ 1",
          numQuestions,
          choices: ["1", "2", "3", "4", "5"],
        },
        { preset: "a4_full", orientation: "portrait" }
      );
      expect(spec.distribution).toEqual(expected);
      expect(spec.rowsPerCol % 5).toBe(0);
      expect(spec.inStandardRange).toBe(true);
    };

    check(20, [10, 10]);
    check(25, [10, 10, 5]);
    check(30, [10, 10, 10]);
    check(40, [20, 20]);
    check(45, [15, 15, 15]);
    check(50, [25, 25]);
    check(60, [30, 30]);
    check(80, [20, 20, 20, 20]);
    check(100, [25, 25, 25, 25]);
  });

  it("scales bubble diameter dynamically across 3.5–4.5 mm and respects custom 3.2–4.6 mm override", () => {
    const spacious = inspectOmrBubbleSpec(
      { subjectName: "ทดสอบ", chapterName: "1", numQuestions: 20, choices: ["1", "2", "3", "4"] },
      { preset: "a4_full", orientation: "portrait" }
    );
    expect(spacious.diameterMm).toBe(4.5);

    const a5Compact = inspectOmrBubbleSpec(
      { subjectName: "ทดสอบ", chapterName: "1", numQuestions: 40, choices: ["1", "2", "3", "4", "5"] },
      { preset: "a5_single", orientation: "portrait" }
    );
    expect(a5Compact.diameterMm).toBeGreaterThanOrEqual(3.2);
    expect(a5Compact.diameterMm).toBeLessThanOrEqual(4.5);

    const customSmall = inspectOmrBubbleSpec(
      { subjectName: "ทดสอบ", chapterName: "1", numQuestions: 20, choices: ["1", "2", "3", "4"] },
      { preset: "a4_full", orientation: "portrait", customBubbleDiameterMm: 3.4 }
    );
    expect(customSmall.diameterMm).toBe(3.4);
  });
});
