import { describe, expect, it } from 'vitest';
import { computeSaddleStitchImposition, renderBookletSpreadSvg, renderSingleCoverSvg } from '@/lib/omr/booklet';
import { DEFAULT_OMR_PRINT_OPTIONS, type OmrSheetConfig } from '@/lib/omr/layout';

describe('Adobe Saddle-Stitch Booklet Imposition Engine', () => {
  it('satisfies exact 4S imposition invariants for 1, 2, 5, and 10 sheets', () => {
    for (const S of [1, 2, 5, 10]) {
      const totalPages = S * 4;
      const sheets = computeSaddleStitchImposition(S);
      expect(sheets).toHaveLength(S);

      // Sheet 1 Front must be [Back Cover 4S | Front Cover 1]
      expect(sheets[0].front.leftPage).toBe(totalPages);
      expect(sheets[0].front.rightPage).toBe(1);

      // Innermost Sheet S Back (centerfold) must be [2S | 2S + 1]
      expect(sheets[S - 1].back.leftPage).toBe(2 * S);
      expect(sheets[S - 1].back.rightPage).toBe(2 * S + 1);

      // Every spread must satisfy left + right === 4S + 1 and every page 1..4S appears exactly once
      const seen = new Set<number>();
      for (const sh of sheets) {
        expect(sh.front.leftPage + sh.front.rightPage).toBe(totalPages + 1);
        expect(sh.back.leftPage + sh.back.rightPage).toBe(totalPages + 1);
        for (const p of [sh.front.leftPage, sh.front.rightPage, sh.back.leftPage, sh.back.rightPage]) {
          expect(seen.has(p)).toBe(false);
          seen.add(p);
        }
      }
      expect(seen.size).toBe(totalPages);
    }
  });

  it('renders A5 front/back cover on Sheet 1 Front and numbered OMR pages without text on fold line', () => {
    const cfg: OmrSheetConfig = {
      subjectName: 'กระดาษคำตอบกลาง 100 ข้อ',
      chapterName: '4 ตัวเลือก',
      numQuestions: 100,
      choices: ['A', 'B', 'C', 'D'],
    };
    const sheets = computeSaddleStitchImposition(5); // 20 pages
    const sheet1FrontSvg = renderBookletSpreadSvg(
      cfg,
      { ...DEFAULT_OMR_PRINT_OPTIONS, preset: 'a4_half_2up', orientation: 'landscape' },
      sheets[0].front,
      20,
      true
    );
    expect(sheet1FrontSvg).toContain('viewBox="0 0 297 210"');
    expect(sheet1FrontSvg).toContain('สมุดกระดาษคำตอบ');
    expect(sheet1FrontSvg).toContain('ปกหลัง');
    expect(sheet1FrontSvg).not.toContain('กระดาษคำตอบกลาง');
    expect(sheet1FrontSvg).not.toContain('ตัดแบ่งตามแนวเส้นประ');

    const sheet1BackSvg = renderBookletSpreadSvg(
      cfg,
      { ...DEFAULT_OMR_PRINT_OPTIONS, preset: 'a4_half_2up', orientation: 'landscape' },
      sheets[0].back,
      20,
      true
    );
    expect(sheet1BackSvg).toContain('หน้า 1');
    expect(sheet1BackSvg).toContain('หน้า 18');
  });

  it("supports blank cover, minimal cover, custom title, and no-name standard cover", () => {
    const cfg: OmrSheetConfig = {
      subjectName: "กระดาษคำตอบ 50 ข้อ",
      chapterName: "ชุดฝึก",
      numQuestions: 50,
      choices: ["1", "2", "3", "4"],
    };
    const sheets = computeSaddleStitchImposition(5);

    const blankCoverSvg = renderBookletSpreadSvg(
      cfg,
      { ...DEFAULT_OMR_PRINT_OPTIONS, preset: "a4_half_2up", orientation: "landscape" },
      sheets[0].front,
      20,
      { style: "blank", backStyle: "blank" }
    );
    expect(blankCoverSvg).not.toContain("สมุดกระดาษคำตอบ");
    expect(blankCoverSvg).not.toContain("ปกหลัง");
    expect(blankCoverSvg).not.toContain("ชื่อ–สกุล");

    const customStandardSvg = renderBookletSpreadSvg(
      cfg,
      { ...DEFAULT_OMR_PRINT_OPTIONS, preset: "a4_half_2up", orientation: "landscape" },
      sheets[0].front,
      20,
      { style: "standard", backStyle: "blank", title: "สมุดฟิสิกส์ A-Level", showName: false, showSubject: true, showDate: false }
    );
    expect(customStandardSvg).toContain("สมุดฟิสิกส์ A-Level");
    expect(customStandardSvg).toContain("วิชา / ชุดสอบ:");
    expect(customStandardSvg).not.toContain("ชื่อ–สกุล:");
    expect(customStandardSvg).not.toContain("ปกหลัง");
  });

  it("renders standalone single-page A4 and A5 covers (standard, minimal, blank)", () => {
    const cfg: OmrSheetConfig = {
      subjectName: "ฟิสิกส์ A-Level",
      chapterName: "ชุดที่ 1",
      numQuestions: 30,
      choices: ["1", "2", "3", "4", "5"],
    };
    const a4Cover = renderSingleCoverSvg(cfg, { w: 210, h: 297 }, 1, {
      style: "standard",
      backStyle: "blank",
      title: "หน้าปก A4 เดี่ยว",
      showName: false,
      showSubject: true,
    });
    expect(a4Cover).toContain('viewBox="0 0 210 297"');
    expect(a4Cover).toContain("หน้าปก A4 เดี่ยว");
    expect(a4Cover).not.toContain("ชื่อ–สกุล:");

    const a5Blank = renderSingleCoverSvg(cfg, { w: 148, h: 210 }, 1, {
      style: "blank",
      backStyle: "blank",
    });
    expect(a5Blank).toContain('viewBox="0 0 148 210"');
    expect(a5Blank).not.toContain("สมุดกระดาษคำตอบ");
  });
});
