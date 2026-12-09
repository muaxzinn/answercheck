// Adobe-Standard Saddle-Stitch Booklet Imposition Engine (A4 Landscape -> A5 Folded Booklet)
// For S physical A4 sheets => 4*S logical A5 pages:
//   Sheet k (0-indexed from outermost to innermost):
//     Front side (Print Pass 1): Left = 4S - 2k,   Right = 2k + 1
//     Back  side (Print Pass 2): Left = 2k + 2,    Right = 4S - 2k - 1
// Invariant: left + right === 4S + 1 on every single spread!
//   Page 1       = A5 Front Cover (on Sheet 1 Front Right -> folds to exact front of booklet!)
//   Pages 2..4S-1 = Real numbered OMR Answer Sheets (หน้า 2 .. หน้า 4S-1)
//   Page 4S      = A5 Back Cover (on Sheet 1 Front Left -> folds to exact back of booklet!)

import {
  A4_MM,
  renderOmrPanelGroup,
  type OmrPrintOptions,
  type OmrSheetConfig,
} from './layout';

export interface BookletSpread {
  sheetNumber: number; // 1..S
  side: 'front' | 'back';
  leftPage: number;  // 1..4S
  rightPage: number; // 1..4S
  label: string;
}

export interface BookletSheetPair {
  sheetNumber: number;
  front: BookletSpread;
  back: BookletSpread;
}

export function computeSaddleStitchImposition(sheetCount: number): BookletSheetPair[] {
  const S = Math.max(1, Math.min(25, Math.round(sheetCount)));
  const totalPages = S * 4;
  const sheets: BookletSheetPair[] = [];

  for (let k = 0; k < S; k++) {
    const sheetNumber = k + 1;
    const frontLeft = totalPages - 2 * k;
    const frontRight = 2 * k + 1;
    const backLeft = 2 * k + 2;
    const backRight = totalPages - 2 * k - 1;

    sheets.push({
      sheetNumber,
      front: {
        sheetNumber,
        side: 'front',
        leftPage: frontLeft,
        rightPage: frontRight,
        label: `แผ่นที่ ${sheetNumber} ด้านหน้า (${frontLeft} | ${frontRight})`,
      },
      back: {
        sheetNumber,
        side: 'back',
        leftPage: backLeft,
        rightPage: backRight,
        label: `แผ่นที่ ${sheetNumber} ด้านหลัง (${backLeft} | ${backRight})`,
      },
    });
  }

  return sheets;
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderA5FrontCoverGroup(
  config: OmrSheetConfig,
  panelW: number,
  panelH: number,
  totalAnswerSheets: number
): string {
  const pad = 11;
  const cx = panelW / 2;
  const cleanTitle = config.subjectName.replace(/ส่วนกลาง|กลาง/g, '').replace(/\s+/g, ' ').trim() || `กระดาษคำตอบ ${config.numQuestions} ข้อ`;

  return `
    <rect x="${pad}" y="${pad}" width="${panelW - pad * 2}" height="${panelH - pad * 2}" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="0.5" />
    <rect x="${pad}" y="${pad}" width="${panelW - pad * 2}" height="14" rx="2.5" fill="#0f172a" />
    <text x="${pad + 6}" y="${pad + 9.2}" font-size="4.6" font-weight="800" fill="#ffffff">AnswerCheck</text>
    <text x="${panelW - pad - 6}" y="${pad + 9}" font-size="3.1" font-weight="600" text-anchor="end" fill="#cbd5e1">สมุดกระดาษคำตอบ</text>

    <!-- Official Emblem Accent Line -->
    <rect x="${cx - 18}" y="52" width="36" height="1.2" rx="0.6" fill="#2563EB" />

    <text x="${cx}" y="66" font-size="8.2" font-weight="800" text-anchor="middle" fill="#0f172a">${escapeXml(cleanTitle)}</text>
    <text x="${cx}" y="75" font-size="3.8" font-weight="600" text-anchor="middle" fill="#475569">จำนวน ${config.numQuestions} ข้อ  •  ตัวเลือก ${escapeXml(config.choices.join(' '))}</text>
    <text x="${cx}" y="82.5" font-size="3.3" text-anchor="middle" fill="#64748b">รวม ${totalAnswerSheets} หน้ากระดาษคำตอบในเล่มนี้</text>

    <!-- Student Info Card -->
    <rect x="${pad + 8}" y="98" width="${panelW - (pad + 8) * 2}" height="52" rx="2.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.4" />
    <text x="${pad + 14}" y="111" font-size="3.6" font-weight="700" fill="#0f172a">ชื่อ–สกุล:</text>
    <line x1="${pad + 30}" y1="111.5" x2="${panelW - pad - 14}" y2="111.5" stroke="#94a3b8" stroke-width="0.35" />

    <text x="${pad + 14}" y="125" font-size="3.6" font-weight="700" fill="#0f172a">วิชา / ชุดสอบ:</text>
    <line x1="${pad + 36}" y1="125.5" x2="${panelW - pad - 14}" y2="125.5" stroke="#94a3b8" stroke-width="0.35" />

    <text x="${pad + 14}" y="139" font-size="3.6" font-weight="700" fill="#0f172a">วันที่เริ่มใช้:</text>
    <line x1="${pad + 33}" y1="139.5" x2="${panelW - pad - 14}" y2="139.5" stroke="#94a3b8" stroke-width="0.35" />

    <text x="${cx}" y="${panelH - pad - 7}" font-size="2.7" text-anchor="middle" fill="#64748b">สมุดกระดาษคำตอบ OMR • พับตามแนวเส้นประตรงกลางเพื่อเข้าเล่ม</text>
  `;
}

function renderA5BackCoverGroup(
  panelW: number,
  panelH: number,
  totalPages: number
): string {
  const pad = 11;
  const cx = panelW / 2;
  return `
    <rect x="${pad}" y="${pad}" width="${panelW - pad * 2}" height="${panelH - pad * 2}" rx="3" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.45" />
    <text x="${cx}" y="30" font-size="4.4" font-weight="700" text-anchor="middle" fill="#0f172a">บันทึกคะแนนรวม &amp; โน้ตทบทวน</text>
    <line x1="${pad + 10}" y1="36" x2="${panelW - pad - 10}" y2="36" stroke="#cbd5e1" stroke-width="0.35" />
    ${Array.from({ length: 12 }, (_, i) => {
      const y = 48 + i * 10.5;
      return `<line x1="${pad + 10}" y1="${y}" x2="${panelW - pad - 10}" y2="${y}" stroke="#e2e8f0" stroke-width="0.3" />`;
    }).join('\n')}
    <text x="${cx}" y="${panelH - pad - 12}" font-size="3.4" font-weight="700" text-anchor="middle" fill="#0f172a">AnswerCheck</text>
    <text x="${cx}" y="${panelH - pad - 6.5}" font-size="2.5" text-anchor="middle" fill="#94a3b8">ปกหลัง • รวมทั้งเล่ม ${totalPages} หน้า</text>
  `;
}

/**
 * Renders a single imposed A4 Landscape spread (297 × 210 mm) with clean dashed center fold line
 * and real A5 front cover (Page 1), back cover (Page 4S), and numbered answer sheets (Pages 2..4S-1).
 */
export function renderBookletSpreadSvg(
  config: OmrSheetConfig,
  options: OmrPrintOptions,
  spread: BookletSpread,
  totalPages: number,
  includeCover: boolean
): string {
  const w = A4_MM.h; // 297 mm
  const h = A4_MM.w; // 210 mm
  const halfW = w / 2; // 148.5 mm
  const totalAnswerSheets = includeCover ? totalPages - 2 : totalPages;

  // Strip "ส่วนกลาง" / "กลาง" from printed sheet header so it reads like a real exam answer sheet
  const cleanSheetConfig: OmrSheetConfig = {
    ...config,
    subjectName:
      config.subjectName.replace(/ส่วนกลาง|กลาง/g, '').replace(/\s+/g, ' ').trim() ||
      `กระดาษคำตอบ ${config.numQuestions} ข้อ`,
    chapterName: config.chapterName.replace(/ส่วนกลาง|กลาง/g, '').replace(/\s+/g, ' ').trim() || 'แบบปรนัยมาตรฐาน',
  };

  const renderLogicalPage = (logicalPage: number, side: 'left' | 'right', clipId: string) => {
    if (includeCover && logicalPage === 1) {
      return renderA5FrontCoverGroup(cleanSheetConfig, halfW, h, totalAnswerSheets);
    }
    if (includeCover && logicalPage === totalPages) {
      return renderA5BackCoverGroup(halfW, h, totalPages);
    }
    const displayPageNum = includeCover ? logicalPage - 1 : logicalPage;
    return renderOmrPanelGroup(
      cleanSheetConfig,
      { w: halfW, h, canonicalA4: false },
      options,
      clipId,
      { pageNumber: displayPageNum, side }
    );
  };

  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" style="background:#ffffff;font-family:var(--font-sarabun),'Sarabun','TH Sarabun New','IBM Plex Sans Thai',sans-serif;">`
  );
  parts.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff" />`);

  parts.push(`<g transform="translate(0, 0)">`);
  parts.push(renderLogicalPage(spread.leftPage, 'left', `bk-${spread.sheetNumber}-${spread.side}-L`));
  parts.push(`</g>`);

  parts.push(`<g transform="translate(${halfW}, 0)">`);
  parts.push(renderLogicalPage(spread.rightPage, 'right', `bk-${spread.sheetNumber}-${spread.side}-R`));
  parts.push(`</g>`);

  // Clean dashed center fold line ONLY (no distracting text!)
  parts.push(
    `<line x1="${halfW}" y1="4" x2="${halfW}" y2="${h - 4}" stroke="#94a3b8" stroke-width="0.35" stroke-dasharray="2.4,2.4" />`
  );

  parts.push(`</svg>`);
  return parts.join('\n');
}
