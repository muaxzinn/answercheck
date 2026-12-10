// Adobe-Standard Saddle-Stitch Booklet Imposition Engine (A4 Landscape -> A5 Folded Booklet)
// For S physical A4 sheets => 4*S logical A5 pages:
//   Sheet k (0-indexed from outermost to innermost):
//     Front side (Print Pass 1): Left = 4S - 2k,   Right = 2k + 1
//     Back  side (Print Pass 2): Left = 2k + 2,    Right = 4S - 2k - 1
// Invariant: left + right === 4S + 1 on every single spread!
//   Page 1        = A5 Front Cover (on Sheet 1 Front Right -> folds to exact front of booklet!)
//   Pages 2..4S-1 = Real numbered OMR Answer Sheets (หน้า 1 .. หน้า 4S-2)
//   Page 4S       = A5 Back Cover (on Sheet 1 Front Left -> folds to exact back of booklet!)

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

export type BookletCoverStyle = 'standard' | 'minimal' | 'blank' | 'none';
export type BookletBackCoverStyle = 'notes' | 'blank';

export interface BookletCoverOptions {
  style: BookletCoverStyle;
  backStyle: BookletBackCoverStyle;
  title?: string;
  subtitle?: string;
  showName?: boolean;
  showSubject?: boolean;
  showDate?: boolean;
}

export const DEFAULT_BOOKLET_COVER_OPTIONS: BookletCoverOptions = {
  style: 'standard',
  backStyle: 'notes',
  showName: false,
  showSubject: true,
  showDate: false,
};

export function normalizeCoverOptions(
  cover: boolean | BookletCoverOptions
): BookletCoverOptions {
  if (typeof cover === 'boolean') {
    return cover
      ? DEFAULT_BOOKLET_COVER_OPTIONS
      : { style: 'none', backStyle: 'blank' };
  }
  return cover;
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
  totalAnswerSheets: number,
  coverOpts: BookletCoverOptions
): string {
  // Completely pure blank white cover (zero text, zero lines, zero border)
  if (coverOpts.style === 'blank') {
    return `<rect x="0" y="0" width="${panelW}" height="${panelH}" fill="#ffffff" />`;
  }

  const pad = 11;
  const cx = panelW / 2;
  const defaultTitle =
    config.subjectName.replace(/ส่วนกลาง|กลาง/g, '').replace(/\s+/g, ' ').trim() ||
    `กระดาษคำตอบ ${config.numQuestions} ข้อ`;
  const title = (coverOpts.title ?? '').trim() || defaultTitle;
  const subtitle =
    (coverOpts.subtitle ?? '').trim() ||
    `จำนวน ${config.numQuestions} ข้อ  •  ตัวเลือก ${config.choices.join(' ')}`;

  // Minimal cover: clean title & specs centered with subtle frame, no fill-in box
  if (coverOpts.style === 'minimal') {
    return `
      <rect x="${pad}" y="${pad}" width="${panelW - pad * 2}" height="${panelH - pad * 2}" rx="3" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.45" />
      <rect x="${cx - 16}" y="78" width="32" height="1.2" rx="0.6" fill="#2563EB" />
      <text x="${cx}" y="94" font-size="8.4" font-weight="800" text-anchor="middle" fill="#0f172a">${escapeXml(title)}</text>
      <text x="${cx}" y="104" font-size="3.8" font-weight="600" text-anchor="middle" fill="#475569">${escapeXml(subtitle)}</text>
      <text x="${cx}" y="112" font-size="3.2" text-anchor="middle" fill="#94a3b8">รวม ${totalAnswerSheets} หน้ากระดาษคำตอบในเล่มนี้</text>
    `;
  }

  // Standard cover with customizable info fields
  const fields: Array<{ label: string; labelW: number }> = [];
  if (coverOpts.showName) fields.push({ label: 'ชื่อ–สกุล:', labelW: 16 });
  if (coverOpts.showSubject ?? true) fields.push({ label: 'วิชา / ชุดสอบ:', labelW: 22 });
  if (coverOpts.showDate) fields.push({ label: 'วันที่เริ่มใช้:', labelW: 19 });

  const cardTop = 98;
  const rowGap = 14;
  const cardH = fields.length > 0 ? fields.length * rowGap + 12 : 0;

  const infoCardSvg =
    fields.length > 0
      ? `
      <rect x="${pad + 8}" y="${cardTop}" width="${panelW - (pad + 8) * 2}" height="${cardH}" rx="2.5" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.4" />
      ${fields
        .map((f, idx) => {
          const y = cardTop + 13 + idx * rowGap;
          return `
            <text x="${pad + 14}" y="${y}" font-size="3.6" font-weight="700" fill="#0f172a">${f.label}</text>
            <line x1="${pad + 14 + f.labelW}" y1="${y + 0.5}" x2="${panelW - pad - 14}" y2="${y + 0.5}" stroke="#94a3b8" stroke-width="0.35" />
          `;
        })
        .join('\n')}
      `
      : '';

  return `
    <rect x="${pad}" y="${pad}" width="${panelW - pad * 2}" height="${panelH - pad * 2}" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="0.5" />
    <rect x="${pad}" y="${pad}" width="${panelW - pad * 2}" height="14" rx="2.5" fill="#0f172a" />
    <text x="${pad + 6}" y="${pad + 9.2}" font-size="4.6" font-weight="800" fill="#ffffff">AnswerCheck</text>
    <text x="${panelW - pad - 6}" y="${pad + 9}" font-size="3.1" font-weight="600" text-anchor="end" fill="#cbd5e1">สมุดกระดาษคำตอบ</text>

    <rect x="${cx - 18}" y="52" width="36" height="1.2" rx="0.6" fill="#2563EB" />

    <text x="${cx}" y="66" font-size="8.2" font-weight="800" text-anchor="middle" fill="#0f172a">${escapeXml(title)}</text>
    <text x="${cx}" y="75" font-size="3.8" font-weight="600" text-anchor="middle" fill="#475569">${escapeXml(subtitle)}</text>
    <text x="${cx}" y="82.5" font-size="3.3" text-anchor="middle" fill="#64748b">รวม ${totalAnswerSheets} หน้ากระดาษคำตอบในเล่มนี้</text>

    ${infoCardSvg}

    <text x="${cx}" y="${panelH - pad - 7}" font-size="2.7" text-anchor="middle" fill="#64748b">สมุดกระดาษคำตอบ OMR • พับตามแนวเส้นประตรงกลางเพื่อเข้าเล่ม</text>
  `;
}

function renderA5BackCoverGroup(
  panelW: number,
  panelH: number,
  totalPages: number,
  backStyle: BookletBackCoverStyle
): string {
  if (backStyle === 'blank') {
    return `<rect x="0" y="0" width="${panelW}" height="${panelH}" fill="#ffffff" />`;
  }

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
 * and customizable A5 front cover (Page 1), back cover (Page 4S), and numbered answer sheets.
 */
export function renderBookletSpreadSvg(
  config: OmrSheetConfig,
  options: OmrPrintOptions,
  spread: BookletSpread,
  totalPages: number,
  cover: boolean | BookletCoverOptions = DEFAULT_BOOKLET_COVER_OPTIONS
): string {
  const w = A4_MM.h; // 297 mm
  const h = A4_MM.w; // 210 mm
  const halfW = w / 2; // 148.5 mm
  const coverOpts = normalizeCoverOptions(cover);
  const hasCover = coverOpts.style !== 'none';
  const totalAnswerSheets = hasCover ? totalPages - 2 : totalPages;

  // Strip "ส่วนกลาง" / "กลาง" from printed sheet header so it reads like a real exam answer sheet
  const cleanSheetConfig: OmrSheetConfig = {
    ...config,
    subjectName:
      config.subjectName.replace(/ส่วนกลาง|กลาง/g, '').replace(/\s+/g, ' ').trim() ||
      `กระดาษคำตอบ ${config.numQuestions} ข้อ`,
    chapterName:
      config.chapterName.replace(/ส่วนกลาง|กลาง/g, '').replace(/\s+/g, ' ').trim() ||
      'แบบปรนัยมาตรฐาน',
  };

  const renderLogicalPage = (logicalPage: number, side: 'left' | 'right', clipId: string) => {
    if (hasCover && logicalPage === 1) {
      return renderA5FrontCoverGroup(cleanSheetConfig, halfW, h, totalAnswerSheets, coverOpts);
    }
    if (hasCover && logicalPage === totalPages) {
      return renderA5BackCoverGroup(halfW, h, totalPages, coverOpts.backStyle);
    }
    const displayPageNum = hasCover ? logicalPage - 1 : logicalPage;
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

  // Clean dashed center fold line ONLY
  parts.push(
    `<line x1="${halfW}" y1="4" x2="${halfW}" y2="${h - 4}" stroke="#94a3b8" stroke-width="0.35" stroke-dasharray="2.4,2.4" />`
  );

  parts.push(`</svg>`);
  return parts.join('\n');
}

/**
 * Renders a standalone full-page A4 or A5 cover SVG (works for both 1-sheet and multi-sheet prints)
 * with exact WYSIWYG fidelity for live preview and print output.
 */
export function renderSingleCoverSvg(
  config: OmrSheetConfig,
  dims: { w: number; h: number },
  copies: number,
  coverOpts: BookletCoverOptions
): string {
  const { w, h } = dims;
  const parts: string[] = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" style="background:#ffffff;font-family:var(--font-sarabun),'Sarabun','TH Sarabun New','IBM Plex Sans Thai',sans-serif;">`
  );
  parts.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff" />`);
  if (coverOpts.style !== "none" && coverOpts.style !== "blank") {
    // Scale proportionally from canonical A5 (148.5 x 210) to fit A4/A5 portrait or landscape cleanly
    const isLand = w > h;
    const baseW = isLand ? 210 : 148.5;
    const baseH = isLand ? 148.5 : 210;
    const sx = w / baseW;
    const sy = h / baseH;
    const s = Math.min(sx, sy);
    const tx = (w - baseW * s) / 2;
    const ty = (h - baseH * s) / 2;
    parts.push(`<g transform="translate(${tx.toFixed(2)}, ${ty.toFixed(2)}) scale(${s.toFixed(4)})">`);
    parts.push(renderA5FrontCoverGroup(config, baseW, baseH, copies, coverOpts));
    parts.push(`</g>`);
  }
  parts.push(`</svg>`);
  return parts.join("\n");
}
