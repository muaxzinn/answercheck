// AnswerCheck — Shared A4 OMR Geometry & Vector SVG Printer (Canonical mm coordinates)

export interface OmrSheetConfig {
  subjectName: string;
  chapterName: string;
  numQuestions: number; // 1..100
  choices: string[];    // 2..5 choices (e.g. ['ก','ข','ค','ง'] or ['A','B','C','D','E'])
}

export interface OmrBubble {
  choice: string;
  choiceIndex: number;
  x: number; // mm from left of A4
  y: number; // mm from top of A4
  r: number; // radius in mm
}

export interface OmrQuestionLayout {
  num: number;
  labelX: number;
  y: number;
  bubbles: OmrBubble[];
}

export interface OmrMarker {
  id: 'TL' | 'TR' | 'BL' | 'BR';
  x: number; // center x in mm
  y: number; // center y in mm
  size: number; // square width/height in mm
}

export interface OmrLayout {
  page: { w: number; h: number };
  markers: OmrMarker[];
  columns: number;
  rowsPerCol: number;
  bubbleRadius: number;
  questions: OmrQuestionLayout[];
  columnHeaders: Array<{ y: number; items: Array<{ x: number; label: string }> }>;
}

export const A4_MM = { w: 210, h: 297 } as const;

// 4 solid black corner fiducial markers framing the answer grid (with generous white quiet zones)
export const CORNER_MARKERS: OmrMarker[] = [
  { id: 'TL', x: 14, y: 52, size: 8 },
  { id: 'TR', x: 196, y: 52, size: 8 },
  { id: 'BL', x: 14, y: 282, size: 8 },
  { id: 'BR', x: 196, y: 282, size: 8 },
];

export function buildOmrLayout(config: OmrSheetConfig): OmrLayout {
  const numQuestions = Math.max(1, Math.min(100, Math.round(config.numQuestions)));
  const choices = (config.choices.length >= 2 ? config.choices : ['ก', 'ข', 'ค', 'ง']).slice(0, 5);
  const numChoices = choices.length;

  // Choose clean column count based on question count
  const columns =
    numQuestions <= 20 ? 1 : numQuestions <= 50 ? 2 : numQuestions <= 75 ? 3 : 4;
  const rowsPerCol = Math.ceil(numQuestions / columns);

  // Grid bounding box safely inside the 4 corner markers
  const gridLeft = 24;
  const gridRight = 186;
  const gridTop = 68;
  const gridBottom = 272;
  const gridW = gridRight - gridLeft;
  const gridH = gridBottom - gridTop;

  const colGap = columns === 1 ? 0 : columns === 2 ? 12 : columns === 3 ? 7 : 4.5;
  const colWidth = (gridW - colGap * (columns - 1)) / columns;

  const rowStep = Math.min(9.5, gridH / Math.max(rowsPerCol, 1));
  const bubbleRadius = Math.max(
    1.85,
    Math.min(2.7, rowStep * 0.31, (colWidth - 11) / (numChoices * 2.65))
  );

  const labelReserve = columns >= 4 ? 7.5 : 10;
  const bubbleAreaW = colWidth - labelReserve - 2;
  const bubbleStep =
    numChoices > 1 ? Math.min(bubbleRadius * 2.9, bubbleAreaW / numChoices) : bubbleRadius * 2.8;

  const questions: OmrQuestionLayout[] = [];
  const columnHeaders: OmrLayout['columnHeaders'] = [];

  for (let c = 0; c < columns; c++) {
    const colX = gridLeft + c * (colWidth + colGap);
    const firstBubbleX = colX + labelReserve + bubbleStep * 0.5;

    columnHeaders.push({
      y: gridTop - 5.5,
      items: choices.map((label, j) => ({
        x: firstBubbleX + j * bubbleStep,
        label,
      })),
    });

    for (let r = 0; r < rowsPerCol; r++) {
      const qNum = c * rowsPerCol + r + 1;
      if (qNum > numQuestions) break;
      const y = gridTop + r * rowStep + rowStep * 0.5;
      const bubbles: OmrBubble[] = choices.map((choice, j) => ({
        choice,
        choiceIndex: j,
        x: firstBubbleX + j * bubbleStep,
        y,
        r: bubbleRadius,
      }));
      questions.push({
        num: qNum,
        labelX: colX + labelReserve - 2.2,
        y,
        bubbles,
      });
    }
  }

  return {
    page: { w: A4_MM.w, h: A4_MM.h },
    markers: CORNER_MARKERS,
    columns,
    rowsPerCol,
    bubbleRadius,
    questions,
    columnHeaders,
  };
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderOmrSheetSvg(config: OmrSheetConfig): string {
  const layout = buildOmrLayout(config);
  const { w, h } = layout.page;
  const parts: string[] = [];

  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" style="background:#ffffff;font-family:'Noto Sans Thai',Inter,sans-serif;">`
  );
  parts.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff" />`);

  // Header box (strictly above markers y=52 so it never interferes with fiducials)
  parts.push(
    `<rect x="14" y="10" width="182" height="30" rx="2.5" fill="none" stroke="#111827" stroke-width="0.5" />`
  );
  parts.push(
    `<text x="19" y="18.5" font-size="6" font-weight="800" fill="#111827">AnswerCheck • กระดาษคำตอบ OMR</text>`
  );
  parts.push(
    `<text x="19" y="26" font-size="3.8" font-weight="600" fill="#374151">วิชา: ${escapeXml(config.subjectName || '—')}   •   บท: ${escapeXml(config.chapterName || '—')}</text>`
  );
  parts.push(
    `<text x="19" y="33.5" font-size="3.2" fill="#6b7280">จำนวน ${config.numQuestions} ข้อ (${escapeXml(config.choices.join(' '))})   •   วันที่: ____/____/______</text>`
  );

  // Fill guide box on top right of header
  parts.push(`<line x1="142" y1="12" x2="142" y2="38" stroke="#d1d5db" stroke-width="0.35" />`);
  parts.push(
    `<text x="146" y="18" font-size="3.1" font-weight="700" fill="#111827">วิธีฝนคำตอบให้สแกนแม่นยำ</text>`
  );
  parts.push(`<circle cx="150" cy="24.5" r="2.2" fill="#111827" />`);
  parts.push(`<text x="155" y="25.6" font-size="2.9" fill="#111827">ฝนทึบเต็มวงด้วยดินสอ 2B / ปากกาดำ</text>`);
  parts.push(`<circle cx="150" cy="32.5" r="2.2" fill="none" stroke="#111827" stroke-width="0.45" />`);
  parts.push(`<path d="M148.6 31.1 L151.4 33.9 M151.4 31.1 L148.6 33.9" stroke="#111827" stroke-width="0.45" />`);
  parts.push(`<text x="155" y="33.6" font-size="2.9" fill="#6b7280">ห้ามกากบาท หรือขีดทับกรอบมุมดำ</text>`);

  // 4 Corner Fiducial Squares
  for (const m of layout.markers) {
    const half = m.size / 2;
    parts.push(
      `<rect x="${(m.x - half).toFixed(2)}" y="${(m.y - half).toFixed(2)}" width="${m.size}" height="${m.size}" fill="#000000" />`
    );
  }

  // Subtle dashed guide frame connecting inner corners (light gray so binarizer ignores it)
  parts.push(
    `<rect x="21" y="59" width="168" height="216" rx="1.5" fill="none" stroke="#e5e7eb" stroke-width="0.35" />`
  );

  // Column headers
  const headerFontSize = Math.max(2.9, Math.min(3.8, layout.bubbleRadius * 1.45));
  for (const ch of layout.columnHeaders) {
    for (const item of ch.items) {
      parts.push(
        `<text x="${item.x.toFixed(2)}" y="${ch.y.toFixed(2)}" font-size="${headerFontSize.toFixed(2)}" font-weight="700" text-anchor="middle" fill="#111827">${escapeXml(item.label)}</text>`
      );
    }
  }

  // Question rows & bubbles
  const numFontSize = Math.max(2.8, Math.min(3.7, layout.bubbleRadius * 1.4));
  const letterFontSize = Math.max(2.1, layout.bubbleRadius * 0.98);
  for (const q of layout.questions) {
    // Alternating subtle row tint for readability (light enough to stay pure white after threshold)
    if (q.num % 5 === 0) {
      const x1 = q.labelX - 5;
      const lastB = q.bubbles[q.bubbles.length - 1];
      const x2 = lastB.x + lastB.r + 1.5;
      parts.push(
        `<line x1="${x1.toFixed(2)}" y1="${(q.y + layout.bubbleRadius + 1.1).toFixed(2)}" x2="${x2.toFixed(2)}" y2="${(q.y + layout.bubbleRadius + 1.1).toFixed(2)}" stroke="#e5e7eb" stroke-width="0.25" />`
      );
    }
    parts.push(
      `<text x="${q.labelX.toFixed(2)}" y="${(q.y + numFontSize * 0.35).toFixed(2)}" font-size="${numFontSize.toFixed(2)}" font-weight="700" text-anchor="end" fill="#111827">${q.num}</text>`
    );
    for (const b of q.bubbles) {
      parts.push(
        `<circle cx="${b.x.toFixed(2)}" cy="${b.y.toFixed(2)}" r="${b.r.toFixed(2)}" fill="#ffffff" stroke="#111827" stroke-width="0.42" />`
      );
      parts.push(
        `<text x="${b.x.toFixed(2)}" y="${(b.y + letterFontSize * 0.36).toFixed(2)}" font-size="${letterFontSize.toFixed(2)}" font-weight="500" text-anchor="middle" fill="#9ca3af">${escapeXml(b.choice)}</text>`
      );
    }
  }

  // Footer note
  parts.push(
    `<text x="105" y="291" font-size="2.6" text-anchor="middle" fill="#9ca3af">AnswerCheck OMR Sheet • วางกระดาษให้เห็นกรอบสี่เหลี่ยมดำทั้ง 4 มุมขณะสแกน</text>`
  );

  parts.push(`</svg>`);
  return parts.join('\n');
}
