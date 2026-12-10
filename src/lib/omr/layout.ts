// AnswerCheck — Official Exam-Grade OMR Geometry & Vector SVG/PDF Printer
// Canonical mm coordinates for A4 Portrait (100% compatible with OMR CV scanner)
// + Multi-format support: A4 Full, A4 Half-Fold (2-up A5 with fold/cut line), A5 Single, Portrait & Landscape.

export interface OmrSheetConfig {
  subjectName: string;
  chapterName: string;
  numQuestions: number; // 1..100
  choices: string[];    // 2..5 choices (e.g. ['ก','ข','ค','ง'] or ['1','2','3','4','5'])
}

export type OmrPaperPreset = 'a4_full' | 'a4_half_2up' | 'a5_single';
export type OmrOrientation = 'portrait' | 'landscape';

export interface OmrPrintOptions {
  preset: OmrPaperPreset;
  orientation: OmrOrientation;
  showStudentName: boolean;
  showScoreBox: boolean;
  /** Granular per-sheet header controls */
  showSubjectField?: boolean;
  subjectBlankLine?: boolean;
  showChapterField?: boolean;
  chapterBlankLine?: boolean;
  showDateField?: boolean;
  showMarkingGuide?: boolean;
  customHeaderTitle?: string;
  /** Optional manual bubble diameter in mm (3.2–4.6); omit for auto 3.5–4.5 mm scaling */
  customBubbleDiameterMm?: number;
  /** @deprecated legacy fallback */
  showStudentInfo?: boolean;
}

export const DEFAULT_OMR_PRINT_OPTIONS: OmrPrintOptions = {
  preset: 'a4_full',
  orientation: 'portrait',
  showStudentName: true,
  showScoreBox: true,
};

export interface OmrBubble {
  choice: string;
  choiceIndex: number;
  x: number; // mm from left
  y: number; // mm from top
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
  columnHeaders: Array<{
    colLeft: number;
    colWidth: number;
    y: number;
    items: Array<{ x: number; label: string }>;
  }>;
  gridBox: { left: number; right: number; top: number; bottom: number };
}

export const A4_MM = { w: 210, h: 297 } as const;
export const A5_MM = { w: 148, h: 210 } as const;

/**
 * Official OMR Optical Scanning & 2B Pencil Ergonomic Standards (Scantron / TCAS / NIETS)
 * - Golden Target Diameter: 4.0 mm (radius 2.0 mm)
 * - Certified Standard Range: 3.2 mm – 4.6 mm (radius 1.6 mm – 2.3 mm)
 * - Horizontal Center-to-Center Pitch: >= 1.38 × diameter (clean white separation)
 * - Vertical Row Pitch: >= 1.48 × diameter
 */
export const OMR_BUBBLE_STANDARD_MM = {
  minDiameter: 3.2,
  autoMinDiameter: 3.5,
  idealDiameter: 4.0,
  autoMaxDiameter: 4.5,
  maxDiameter: 4.6,
  minPitchRatio: 1.38,
  idealPitchRatio: 1.48,
  minRowPitchRatio: 1.48,
} as const;

// 4 solid black corner fiducial markers framing the canonical A4 Portrait answer grid
export const CORNER_MARKERS: OmrMarker[] = [
  { id: 'TL', x: 14, y: 52, size: 8 },
  { id: 'TR', x: 196, y: 52, size: 8 },
  { id: 'BL', x: 14, y: 282, size: 8 },
  { id: 'BR', x: 196, y: 282, size: 8 },
];

export function getPageDimensionsMm(options: Pick<OmrPrintOptions, 'preset' | 'orientation'>): {
  w: number;
  h: number;
  cssPageSize: string;
  label: string;
} {
  const isA5 = options.preset === 'a5_single';
  const base = isA5 ? A5_MM : A4_MM;
  const w = options.orientation === 'landscape' ? base.h : base.w;
  const h = options.orientation === 'landscape' ? base.w : base.h;
  const cssPageSize = `${isA5 ? 'A5' : 'A4'} ${options.orientation}`;
  const label = `${w} × ${h} mm`;
  return { w, h, cssPageSize, label };
}

export interface PanelGeometry {
  w: number;
  h: number;
  canonicalA4: boolean;
}

function buildPanelLayout(config: OmrSheetConfig, panel: PanelGeometry, customBubbleDiameterMm?: number): OmrLayout {
  const numQuestions = Math.max(1, Math.min(100, Math.round(config.numQuestions)));
  const choices = (config.choices.length >= 2 ? config.choices : ['ก', 'ข', 'ค', 'ง']).slice(0, 5);
  const numChoices = choices.length;
  const { w, h, canonicalA4 } = panel;
  const isCompact = w < 175 || h < 175;
  const isWide = w > h;

  let markers: OmrMarker[];
  let gridLeft: number;
  let gridRight: number;
  let gridTop: number;
  let gridBottom: number;

  if (canonicalA4) {
    markers = CORNER_MARKERS;
    gridLeft = 24;
    gridRight = 186;
    gridTop = 68;
    gridBottom = 272;
  } else {
    const mPadX = isCompact ? 8.5 : 13;
    const mSize = isCompact ? 5.2 : 7;
    const headerH = isCompact ? 30 : 35;
    const mTop = headerH + 6;
    const mBottom = h - (isCompact ? 9 : 12);
    markers = [
      { id: 'TL', x: mPadX, y: mTop, size: mSize },
      { id: 'TR', x: w - mPadX, y: mTop, size: mSize },
      { id: 'BL', x: mPadX, y: mBottom, size: mSize },
      { id: 'BR', x: w - mPadX, y: mBottom, size: mSize },
    ];
    gridLeft = mPadX + mSize * 0.5 + (isCompact ? 4.5 : 6.5);
    gridRight = w - gridLeft;
    gridTop = mTop + (isCompact ? 11.5 : 14);
    gridBottom = mBottom - (isCompact ? 5.5 : 7);
  }

  const gridW = gridRight - gridLeft;
  const gridH = gridBottom - gridTop;

  // Automatic OMR Standard Solver with Block-of-5 / Block-of-10 Equal Column Grouping:
  // Evaluates clean rowsPerCol multiples of 5/10 (e.g. 25Q -> 10-10-5, 30Q -> 10-10-10 or 15-15,
  // 50Q -> 25-25, 60Q -> 20-20-20, 100Q -> 25-25-25-25) while keeping bubble diameter in Ø 3.2–4.6 mm.
  const maxCols = isWide ? 5 : 4;
  let best = {
    columns: 1,
    rowsPerCol: numQuestions,
    colGap: 0,
    colWidth: gridW,
    labelReserve: 9,
    rowStep: 7.5,
    bubbleRadius: OMR_BUBBLE_STANDARD_MM.idealDiameter / 2,
    bubbleStep: OMR_BUBBLE_STANDARD_MM.idealDiameter * OMR_BUBBLE_STANDARD_MM.idealPitchRatio,
    score: -Infinity,
  };

  // Build candidate (columns, rowsPerCol) pairs prioritizing multiples of 5 and 10
  const candidates: Array<{ c: number; rows: number }> = [];
  const seenPairs = new Set<string>();
  const addCandidate = (c: number, rows: number) => {
    if (c < 1 || c > maxCols || rows < 1) return;
    if (c * rows < numQuestions) return;
    const key = `${c}x${rows}`;
    if (seenPairs.has(key)) return;
    seenPairs.add(key);
    candidates.push({ c, rows });
  };

  if (numQuestions <= 5) {
    addCandidate(1, numQuestions);
  } else {
    const maxStep = Math.ceil(numQuestions / 5) * 5;
    for (let rows = 5; rows <= maxStep; rows += 5) {
      const c = Math.ceil(numQuestions / rows);
      addCandidate(c, rows);
    }
  }
  // Safety fallback if none fit maxCols
  if (candidates.length === 0) {
    for (let c = 1; c <= maxCols; c++) {
      addCandidate(c, Math.ceil(numQuestions / c));
    }
  }

  for (const { c, rows } of candidates) {
    const gap =
      c === 1
        ? 0
        : c === 2
          ? isCompact
            ? 5.5
            : 11
          : c === 3
            ? isCompact
              ? 4
              : 6.5
            : isCompact
              ? 2.8
              : 4.5;
    const colW = (gridW - gap * (c - 1)) / c;
    const lblReserve = c >= 4 ? (isCompact ? 5.4 : 7.2) : isCompact ? 6.8 : 9.5;
    const bubbleArea = colW - lblReserve - (isCompact ? 1.2 : 2.0);
    if (bubbleArea <= 0) continue;

    const rawRowStep = gridH / Math.max(rows, 1);
    const maxDiamByRow = rawRowStep / OMR_BUBBLE_STANDARD_MM.minRowPitchRatio;
    const maxDiamByCol = bubbleArea / (numChoices * OMR_BUBBLE_STANDARD_MM.minPitchRatio);
    const achievableDiam = Math.min(maxDiamByRow, maxDiamByCol);

    // Dynamic OMR standard scaling:
    // - Auto mode naturally scales across Ø 3.5–4.5 mm (larger on spacious A4, adaptive on A5/dense)
    // - Manual custom mode respects user diameter within certified Ø 3.2–4.6 mm (capped by achievable space)
    const hardFloor = canonicalA4 ? OMR_BUBBLE_STANDARD_MM.minDiameter : 2.6;
    const requestedCustom =
      typeof customBubbleDiameterMm === "number" && Number.isFinite(customBubbleDiameterMm)
        ? Math.max(
            OMR_BUBBLE_STANDARD_MM.minDiameter,
            Math.min(OMR_BUBBLE_STANDARD_MM.maxDiameter, customBubbleDiameterMm)
          )
        : null;
    const targetCeiling = requestedCustom ?? OMR_BUBBLE_STANDARD_MM.autoMaxDiameter;
    const diameter = Math.max(
      hardFloor,
      Math.min(targetCeiling, achievableDiam)
    );
    const radius = Number((diameter / 2).toFixed(2));

    // Comfortable row step (proportional to bubble diameter, never overly stretched)
    const idealRowStep = diameter * 1.82;
    const rowStep = Math.min(rawRowStep, Math.max(diameter * OMR_BUBBLE_STANDARD_MM.minRowPitchRatio, idealRowStep));

    // Comfortable horizontal center-to-center pitch
    const maxStep = bubbleArea / Math.max(numChoices, 1);
    const bubbleStep = Math.min(maxStep, diameter * OMR_BUBBLE_STANDARD_MM.idealPitchRatio);

    // Scoring:
    // 1. Auto sweet-spot compliance (Ø 3.5–4.5 mm gets zero penalty so bubbles scale naturally!)
    // 2. Certified optical range (Ø 3.2–4.6 mm)
    // 3. Exact equal columns & clean multiple-of-10 / multiple-of-5 grouping
    const inSweetSpot =
      diameter >= OMR_BUBBLE_STANDARD_MM.autoMinDiameter &&
      diameter <= OMR_BUBBLE_STANDARD_MM.autoMaxDiameter;
    const inStandard =
      achievableDiam >= OMR_BUBBLE_STANDARD_MM.autoMinDiameter
        ? 125
        : achievableDiam >= OMR_BUBBLE_STANDARD_MM.minDiameter
          ? 110
          : achievableDiam * 25;
    const distFromZone = requestedCustom
      ? Math.abs(diameter - requestedCustom)
      : inSweetSpot
        ? 0
        : Math.min(
            Math.abs(diameter - OMR_BUBBLE_STANDARD_MM.autoMinDiameter),
            Math.abs(diameter - OMR_BUBBLE_STANDARD_MM.autoMaxDiameter)
          );
    const rem = numQuestions % rows;
    const lastColRatio = c === 1 ? 0 : rem === 0 ? 1 : rem / rows;
    const isEqualCols = c >= 2 && rem === 0 ? 18 : 0;
    const isMultipleOf10 = rows % 10 === 0 ? 12 : rows % 5 === 0 ? 4 : 0;
    const singleColPenalty = c === 1 && numQuestions >= 15 ? -14 : 0;
    const fillBalance = Math.min(1, (rows * rowStep) / gridH);
    const score =
      inStandard -
      distFromZone * 16 +
      isEqualCols +
      lastColRatio * 10 +
      isMultipleOf10 +
      singleColPenalty +
      fillBalance * 2.5 -
      c * 0.35;

    if (score > best.score) {
      best = {
        columns: c,
        rowsPerCol: rows,
        colGap: gap,
        colWidth: colW,
        labelReserve: lblReserve,
        rowStep,
        bubbleRadius: radius,
        bubbleStep,
        score,
      };
    }
  }

  const { columns, rowsPerCol, colGap, colWidth, labelReserve, rowStep, bubbleRadius, bubbleStep } =
    best;

  const questions: OmrQuestionLayout[] = [];
  const columnHeaders: OmrLayout['columnHeaders'] = [];

  for (let c = 0; c < columns; c++) {
    const colX = gridLeft + c * (colWidth + colGap);
    const firstBubbleX = colX + labelReserve + bubbleStep * 0.5;

    columnHeaders.push({
      colLeft: colX,
      colWidth,
      y: gridTop - (isCompact ? 4.2 : 5.5),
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
        labelX: colX + labelReserve - (isCompact ? 1.5 : 2.2),
        y,
        bubbles,
      });
    }
  }

  return {
    page: { w, h },
    markers,
    columns,
    rowsPerCol,
    bubbleRadius,
    questions,
    columnHeaders,
    gridBox: { left: gridLeft, right: gridRight, top: gridTop, bottom: gridBottom },
  };
}

/**
 * Canonical A4 Portrait OMR layout used by both the printer and the CV camera scanner.
 */
export function buildOmrLayout(config: OmrSheetConfig): OmrLayout {
  return buildPanelLayout(config, { w: A4_MM.w, h: A4_MM.h, canonicalA4: true });
}

function escapeXml(str: string): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function truncateText(str: string, maxChars: number): string {
  const clean = String(str || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(4, maxChars - 1)).trimEnd()}…`;
}

export function renderOmrPanelGroup(
  config: OmrSheetConfig,
  panel: PanelGeometry,
  options: OmrPrintOptions,
  clipPrefix: string,
  pageMeta?: { pageNumber: number; side: 'left' | 'right' }
): string {
  const layout = buildPanelLayout(config, panel, options.customBubbleDiameterMm);
  const { w, h, canonicalA4 } = panel;
  const isCompact = w < 175 || h < 175;
  const parts: string[] = [];

  const padX = canonicalA4 ? 14 : isCompact ? 8.5 : 13;
  const headerTop = canonicalA4 ? 9 : isCompact ? 6.5 : 8.5;
  const headerH = canonicalA4 ? 33 : isCompact ? 26 : 31;
  const headerW = w - padX * 2;
  const titleBarH = isCompact ? 6.5 : 7.8;

  // Resolve granular per-sheet header controls
  const showSubject = options.showSubjectField ?? true;
  const subjectBlank = options.subjectBlankLine ?? false;
  const showChapter = options.showChapterField ?? true;
  const chapterBlank = options.chapterBlankLine ?? false;
  const showName = options.showStudentName ?? options.showStudentInfo ?? true;
  const showDate = options.showDateField ?? false;
  const showScore = options.showScoreBox ?? options.showStudentInfo ?? true;
  const showGuide = options.showMarkingGuide ?? true;
  const hasRightCol = showScore || showGuide;

  // Score box + marking guide reserve on right side of header (omitted cleanly when both hidden)
  const rightColW = hasRightCol
    ? isCompact
      ? Math.min(46, headerW * 0.36)
      : Math.min(62, headerW * 0.34)
    : 0;
  const dividerX = padX + headerW - rightColW;
  const leftTextMaxW = dividerX - padX - 4.5;
  const maxChars = Math.max(22, Math.floor(leftTextMaxW / (isCompact ? 1.45 : 1.7)));

  // Strict clipPath for left info column so text can NEVER bleed across the divider line
  parts.push(
    `<defs><clipPath id="${clipPrefix}-left"><rect x="${(padX + 2.5).toFixed(2)}" y="${(headerTop + titleBarH).toFixed(2)}" width="${leftTextMaxW.toFixed(2)}" height="${(headerH - titleBarH - 0.5).toFixed(2)}" /></clipPath></defs>`
  );

  // Outer official header box
  parts.push(
    `<rect x="${padX}" y="${headerTop}" width="${headerW}" height="${headerH}" rx="1.8" fill="#ffffff" stroke="#0f172a" stroke-width="0.48" />`
  );

  // Dark official title bar (TCAS / NIETS style)
  parts.push(
    `<path d="M ${padX + 1.8} ${headerTop} H ${padX + headerW - 1.8} Q ${padX + headerW} ${headerTop} ${padX + headerW} ${headerTop + 1.8} V ${headerTop + titleBarH} H ${padX} V ${headerTop + 1.8} Q ${padX} ${headerTop} ${padX + 1.8} ${headerTop} Z" fill="#0f172a" />`
  );

  const titleFontSize = isCompact ? 3.3 : 4.1;
  const badgeFontSize = isCompact ? 2.5 : 3.0;
  const headerBarTitle = (options.customHeaderTitle || "").trim() || "กระดาษคำตอบแบบปรนัย (OMR) • AnswerCheck";
  parts.push(
    `<text x="${(padX + 3.2).toFixed(2)}" y="${(headerTop + titleBarH * 0.68).toFixed(2)}" font-size="${titleFontSize}" font-weight="700" fill="#ffffff">${escapeXml(headerBarTitle)}</text>`
  );
  parts.push(
    `<text x="${(padX + headerW - 3.2).toFixed(2)}" y="${(headerTop + titleBarH * 0.67).toFixed(2)}" font-size="${badgeFontSize}" font-weight="600" text-anchor="end" fill="#cbd5e1">${config.numQuestions} ข้อ • ตัวเลือก ${escapeXml(config.choices.join(" "))}</text>`
  );

  // Vertical divider between left exam metadata & right score/guide box
  if (hasRightCol) {
    parts.push(
      `<line x1="${dividerX.toFixed(2)}" y1="${(headerTop + titleBarH).toFixed(2)}" x2="${dividerX.toFixed(2)}" y2="${(headerTop + headerH).toFixed(2)}" stroke="#cbd5e1" stroke-width="0.35" />`
    );
  }

  // Left info block (dynamically distributed vertically based on active fields)
  const bodyTop = headerTop + titleBarH;
  const bodyH = headerH - titleBarH;
  const infoFont = isCompact ? 2.85 : 3.45;
  const subFont = isCompact ? 2.5 : 3.0;
  const blankBar = isCompact ? (hasRightCol ? "________________________" : "________________________________________") : hasRightCol ? "__________________________________" : "________________________________________________________";

  const leftLines: Array<{ fontSize: number; content: string }> = [];
  if (showSubject) {
    leftLines.push({
      fontSize: infoFont,
      content: subjectBlank
        ? `วิชา: <tspan font-weight="400" fill="#64748b">${blankBar}</tspan>`
        : `วิชา: <tspan font-weight="500" fill="#334155">${escapeXml(truncateText(config.subjectName || "—", maxChars))}</tspan>`,
    });
  }
  if (showChapter) {
    leftLines.push({
      fontSize: subFont,
      content: chapterBlank
        ? `ชุดสอบ: <tspan font-weight="400" fill="#64748b">${blankBar}</tspan>`
        : `ชุดสอบ: <tspan font-weight="500" fill="#334155">${escapeXml(truncateText(config.chapterName || "—", maxChars))}</tspan>`,
    });
  }
  if (showName && showDate) {
    const combined = isCompact
      ? "ชื่อ–สกุล __________________  วันที่ ___/___/___"
      : "ชื่อ–สกุล __________________________   วันที่ ____/____/____";
    leftLines.push({
      fontSize: subFont - 0.1,
      content: `<tspan font-weight="500" fill="#475569">${combined}</tspan>`,
    });
  } else if (showName) {
    const nameLine = isCompact
      ? "ชื่อ–สกุล ________________________"
      : "ชื่อ–สกุล ______________________________   รหัส/เลขที่ ____________";
    leftLines.push({
      fontSize: subFont - 0.1,
      content: `<tspan font-weight="500" fill="#475569">${nameLine}</tspan>`,
    });
  } else if (showDate) {
    leftLines.push({
      fontSize: subFont - 0.1,
      content: `<tspan font-weight="700" fill="#0f172a">วันที่:</tspan> <tspan font-weight="400" fill="#64748b">______ / ______ / ____________</tspan>`,
    });
  }

  parts.push(`<g clip-path="url(#${clipPrefix}-left)">`);
  if (leftLines.length > 0) {
    const step = bodyH / (leftLines.length + 0.55);
    leftLines.forEach((line, idx) => {
      const y = bodyTop + step * (idx + 0.85);
      parts.push(
        `<text x="${(padX + 3.2).toFixed(2)}" y="${y.toFixed(2)}" font-size="${line.fontSize.toFixed(2)}" font-weight="700" fill="#0f172a">${line.content}</text>`
      );
    });
  }
  parts.push(`</g>`);

  // Right side: Score Box + Marking Guide (each independently toggleable)
  const rightPadX = dividerX + 2.8;
  const guideFont = isCompact ? 2.3 : 2.75;
  if (showScore && showGuide) {
    const scoreBoxH = bodyH * 0.44;
    parts.push(
      `<line x1="${dividerX.toFixed(2)}" y1="${(bodyTop + scoreBoxH).toFixed(2)}" x2="${(padX + headerW).toFixed(2)}" y2="${(bodyTop + scoreBoxH).toFixed(2)}" stroke="#e2e8f0" stroke-width="0.3" />`
    );
    parts.push(
      `<text x="${rightPadX.toFixed(2)}" y="${(bodyTop + scoreBoxH * 0.65).toFixed(2)}" font-size="${guideFont}" font-weight="700" fill="#0f172a">คะแนนที่ได้</text>`
    );
    parts.push(
      `<text x="${(padX + headerW - 3).toFixed(2)}" y="${(bodyTop + scoreBoxH * 0.68).toFixed(2)}" font-size="${(guideFont + 0.5).toFixed(2)}" font-weight="700" text-anchor="end" fill="#0f172a">______ / ${config.numQuestions}</text>`
    );
    const gTop = bodyTop + scoreBoxH;
    const gH = bodyH - scoreBoxH;
    const cR = isCompact ? 1.45 : 1.75;
    parts.push(
      `<circle cx="${(rightPadX + cR + 0.5).toFixed(2)}" cy="${(gTop + gH * 0.34).toFixed(2)}" r="${cR}" fill="#0f172a" />`
    );
    parts.push(
      `<text x="${(rightPadX + cR * 2 + 2).toFixed(2)}" y="${(gTop + gH * 0.42).toFixed(2)}" font-size="${(guideFont - 0.15).toFixed(2)}" fill="#0f172a">ฝนทึบเต็มวง (2B/ปากกาดำ)</text>`
    );
    const badY = gTop + gH * 0.76;
    const badX = rightPadX + cR + 0.5;
    parts.push(
      `<circle cx="${badX.toFixed(2)}" cy="${badY.toFixed(2)}" r="${cR}" fill="none" stroke="#0f172a" stroke-width="0.38" />`
    );
    parts.push(
      `<path d="M ${(badX - cR * 0.65).toFixed(2)} ${(badY - cR * 0.65).toFixed(2)} L ${(badX + cR * 0.65).toFixed(2)} ${(badY + cR * 0.65).toFixed(2)} M ${(badX + cR * 0.65).toFixed(2)} ${(badY - cR * 0.65).toFixed(2)} L ${(badX - cR * 0.65).toFixed(2)} ${(badY + cR * 0.65).toFixed(2)}" stroke="#0f172a" stroke-width="0.38" />`
    );
    parts.push(
      `<text x="${(rightPadX + cR * 2 + 2).toFixed(2)}" y="${(badY + 0.85).toFixed(2)}" font-size="${(guideFont - 0.15).toFixed(2)}" fill="#64748b">ห้ามกากบาท/ขีดทับมุมดำ</text>`
    );
  } else if (showScore && !showGuide) {
    const scoreMidY = bodyTop + bodyH * 0.5;
    parts.push(
      `<text x="${(dividerX + rightColW / 2).toFixed(2)}" y="${(scoreMidY - 2.6).toFixed(2)}" font-size="${(guideFont + 0.2).toFixed(2)}" font-weight="700" text-anchor="middle" fill="#475569">คะแนนที่ได้</text>`
    );
    parts.push(
      `<text x="${(dividerX + rightColW / 2).toFixed(2)}" y="${(scoreMidY + 4.4).toFixed(2)}" font-size="${(guideFont + 1.4).toFixed(2)}" font-weight="800" text-anchor="middle" fill="#0f172a">________ / ${config.numQuestions}</text>`
    );
  } else if (!showScore && showGuide) {
    const cR = isCompact ? 1.55 : 1.9;
    parts.push(
      `<text x="${rightPadX.toFixed(2)}" y="${(bodyTop + 5).toFixed(2)}" font-size="${guideFont}" font-weight="700" fill="#0f172a">วิธีฝนให้สแกนแม่นยำ</text>`
    );
    parts.push(
      `<circle cx="${(rightPadX + cR + 0.5).toFixed(2)}" cy="${(bodyTop + 10.5).toFixed(2)}" r="${cR}" fill="#0f172a" />`
    );
    parts.push(
      `<text x="${(rightPadX + cR * 2 + 2).toFixed(2)}" y="${(bodyTop + 11.4).toFixed(2)}" font-size="${(guideFont - 0.1).toFixed(2)}" fill="#0f172a">ฝนทึบเต็มวง (2B / ปากกาดำ)</text>`
    );
    const badY = bodyTop + 16.5;
    const badX = rightPadX + cR + 0.5;
    parts.push(
      `<circle cx="${badX.toFixed(2)}" cy="${badY.toFixed(2)}" r="${cR}" fill="none" stroke="#0f172a" stroke-width="0.4" />`
    );
    parts.push(
      `<path d="M ${(badX - cR * 0.65).toFixed(2)} ${(badY - cR * 0.65).toFixed(2)} L ${(badX + cR * 0.65).toFixed(2)} ${(badY + cR * 0.65).toFixed(2)} M ${(badX + cR * 0.65).toFixed(2)} ${(badY - cR * 0.65).toFixed(2)} L ${(badX - cR * 0.65).toFixed(2)} ${(badY + cR * 0.65).toFixed(2)}" stroke="#0f172a" stroke-width="0.4" />`
    );
    parts.push(
      `<text x="${(rightPadX + cR * 2 + 2).toFixed(2)}" y="${(badY + 0.9).toFixed(2)}" font-size="${(guideFont - 0.1).toFixed(2)}" fill="#64748b">ห้ามกากบาท/ขีดทับมุมดำ</text>`
    );
  }

  // 4 Solid Black Corner Fiducial Squares (quiet zone preserved!)
  for (const m of layout.markers) {
    const half = m.size / 2;
    parts.push(
      `<rect x="${(m.x - half).toFixed(2)}" y="${(m.y - half).toFixed(2)}" width="${m.size}" height="${m.size}" fill="#000000" />`
    );
  }

  // Crisp light-gray answer grid frame (stays pure white after CV binarizer threshold)
  const framePadX = isCompact ? 2.2 : 3;
  const frameTop = layout.gridBox.top - (isCompact ? 7.8 : 9.2);
  const frameBottom = layout.gridBox.bottom + (isCompact ? 2 : 3);
  parts.push(
    `<rect x="${(layout.gridBox.left - framePadX).toFixed(2)}" y="${frameTop.toFixed(2)}" width="${(layout.gridBox.right - layout.gridBox.left + framePadX * 2).toFixed(2)}" height="${(frameBottom - frameTop).toFixed(2)}" rx="1.2" fill="none" stroke="#cbd5e1" stroke-width="0.35" />`
  );

  // Column headers with subtle official header shading (#f1f5f9)
  const headerFontSize = Math.max(2.3, Math.min(3.6, layout.bubbleRadius * 1.4));
  const barH = isCompact ? 5.2 : 6.4;
  for (let idx = 0; idx < layout.columnHeaders.length; idx++) {
    const ch = layout.columnHeaders[idx];
    const barY = ch.y - barH * 0.72;
    parts.push(
      `<rect x="${(ch.colLeft - 0.5).toFixed(2)}" y="${barY.toFixed(2)}" width="${(ch.colWidth + 1).toFixed(2)}" height="${barH.toFixed(2)}" rx="0.8" fill="#f1f5f9" />`
    );
    parts.push(
      `<text x="${(ch.colLeft + (isCompact ? 4.8 : 6.8)).toFixed(2)}" y="${ch.y.toFixed(2)}" font-size="${(headerFontSize * 0.92).toFixed(2)}" font-weight="700" text-anchor="end" fill="#475569">ข้อ</text>`
    );
    for (const item of ch.items) {
      parts.push(
        `<text x="${item.x.toFixed(2)}" y="${ch.y.toFixed(2)}" font-size="${headerFontSize.toFixed(2)}" font-weight="700" text-anchor="middle" fill="#0f172a">${escapeXml(item.label)}</text>`
      );
    }
    // Vertical column separator between columns
    if (idx < layout.columnHeaders.length - 1) {
      const nextCh = layout.columnHeaders[idx + 1];
      const sepX = (ch.colLeft + ch.colWidth + nextCh.colLeft) / 2;
      parts.push(
        `<line x1="${sepX.toFixed(2)}" y1="${(frameTop + 1.5).toFixed(2)}" x2="${sepX.toFixed(2)}" y2="${(frameBottom - 1.5).toFixed(2)}" stroke="#e2e8f0" stroke-width="0.28" />`
      );
    }
  }

  // Question rows & bubbles
  const numFontSize = Math.max(2.3, Math.min(3.5, layout.bubbleRadius * 1.38));
  const letterFontSize = Math.max(1.85, layout.bubbleRadius * 0.96);
  for (const q of layout.questions) {
    const posInCol = (q.num - 1) % layout.rowsPerCol;
    const isEndOfCol = posInCol === layout.rowsPerCol - 1 || q.num === config.numQuestions;
    if (q.num % 5 === 0 && !isEndOfCol) {
      const x1 = q.labelX - (isCompact ? 4.2 : 5.5);
      const lastB = q.bubbles[q.bubbles.length - 1];
      const x2 = lastB.x + lastB.r + 1.2;
      parts.push(
        `<line x1="${x1.toFixed(2)}" y1="${(q.y + layout.bubbleRadius + 1.05).toFixed(2)}" x2="${x2.toFixed(2)}" y2="${(q.y + layout.bubbleRadius + 1.05).toFixed(2)}" stroke="#e2e8f0" stroke-width="0.28" />`
      );
    }
    parts.push(
      `<text x="${q.labelX.toFixed(2)}" y="${(q.y + numFontSize * 0.34).toFixed(2)}" font-size="${numFontSize.toFixed(2)}" font-weight="700" text-anchor="end" fill="#0f172a">${q.num}</text>`
    );
    for (const b of q.bubbles) {
      parts.push(
        `<circle cx="${b.x.toFixed(2)}" cy="${b.y.toFixed(2)}" r="${b.r.toFixed(2)}" fill="#ffffff" stroke="#0f172a" stroke-width="${isCompact ? '0.36' : '0.42'}" />`
      );
      parts.push(
        `<text x="${b.x.toFixed(2)}" y="${(b.y + letterFontSize * 0.35).toFixed(2)}" font-size="${letterFontSize.toFixed(2)}" font-weight="500" text-anchor="middle" fill="#94a3b8">${escapeXml(b.choice)}</text>`
      );
    }
  }

  // Official Footer note + Real Booklet Page Number (outer corner)
  const footerFont = isCompact ? 2.1 : 2.55;
  const footerY = h - (isCompact ? 3.2 : 5.2);
  if (pageMeta) {
    const pgX = pageMeta.side === 'left' ? padX : w - padX;
    const anchor = pageMeta.side === 'left' ? 'start' : 'end';
    parts.push(
      `<text x="${pgX.toFixed(2)}" y="${footerY.toFixed(2)}" font-size="${(footerFont + 0.45).toFixed(2)}" font-weight="700" text-anchor="${anchor}" fill="#334155">หน้า ${pageMeta.pageNumber}</text>`
    );
    parts.push(
      `<text x="${(w / 2).toFixed(2)}" y="${footerY.toFixed(2)}" font-size="${(footerFont - 0.1).toFixed(2)}" text-anchor="middle" fill="#94a3b8">AnswerCheck</text>`
    );
  } else {
    parts.push(
      `<text x="${(w / 2).toFixed(2)}" y="${footerY.toFixed(2)}" font-size="${footerFont}" text-anchor="middle" fill="#94a3b8">AnswerCheck • วางกระดาษให้เห็นกรอบสี่เหลี่ยมดำทั้ง 4 มุมขณะสแกน</text>`
    );
  }

  return parts.join('\n');
}

/**
 * Renders a complete printable vector SVG document (A4 Full, A4 Half-Fold 2-up, or A5 Single, Portrait or Landscape)
 * using the official Thai exam font Sarabun.
 */
export function renderOmrDocumentSvg(
  config: OmrSheetConfig,
  options: OmrPrintOptions = DEFAULT_OMR_PRINT_OPTIONS
): string {
  const { w, h } = getPageDimensionsMm(options);
  const parts: string[] = [];

  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" style="background:#ffffff;font-family:var(--font-sarabun),'Sarabun','TH Sarabun New','IBM Plex Sans Thai',sans-serif;">`
  );
  parts.push(`<rect x="0" y="0" width="${w}" height="${h}" fill="#ffffff" />`);

  if (options.preset === 'a4_half_2up') {
    if (options.orientation === 'landscape') {
      // 2 × A5 Portrait side-by-side on A4 Landscape (297 × 210 mm)
      const halfW = w / 2; // 148.5 mm
      parts.push(`<g transform="translate(0, 0)">`);
      parts.push(renderOmrPanelGroup(config, { w: halfW, h, canonicalA4: false }, options, 'omr-L'));
      parts.push(`</g>`);
      parts.push(`<g transform="translate(${halfW}, 0)">`);
      parts.push(renderOmrPanelGroup(config, { w: halfW, h, canonicalA4: false }, options, 'omr-R'));
      parts.push(`</g>`);
      // Clean dashed center fold line only
      parts.push(
        `<line x1="${halfW}" y1="4" x2="${halfW}" y2="${h - 4}" stroke="#94a3b8" stroke-width="0.35" stroke-dasharray="2.4,2.4" />`
      );
    } else {
      // 2 × A5 Landscape stacked top/bottom on A4 Portrait (210 × 297 mm)
      const halfH = h / 2; // 148.5 mm
      parts.push(`<g transform="translate(0, 0)">`);
      parts.push(renderOmrPanelGroup(config, { w, h: halfH, canonicalA4: false }, options, 'omr-T'));
      parts.push(`</g>`);
      parts.push(`<g transform="translate(0, ${halfH})">`);
      parts.push(renderOmrPanelGroup(config, { w, h: halfH, canonicalA4: false }, options, 'omr-B'));
      parts.push(`</g>`);
      // Clean dashed center fold line only
      parts.push(
        `<line x1="4" y1="${halfH}" x2="${w - 4}" y2="${halfH}" stroke="#94a3b8" stroke-width="0.35" stroke-dasharray="2.4,2.4" />`
      );
    }
  } else {
    const canonicalA4 = options.preset === 'a4_full' && options.orientation === 'portrait';
    parts.push(renderOmrPanelGroup(config, { w, h, canonicalA4 }, options, 'omr-main'));
  }

  parts.push(`</svg>`);
  return parts.join('\n');
}

/**
 * Backward-compatible helper for canonical A4 Portrait OMR SVG.
 */
export function renderOmrSheetSvg(config: OmrSheetConfig): string {
  return renderOmrDocumentSvg(config, DEFAULT_OMR_PRINT_OPTIONS);
}

export function inspectOmrBubbleSpec(
  config: OmrSheetConfig,
  options: Pick<OmrPrintOptions, 'preset' | 'orientation' | 'customBubbleDiameterMm'>
): {
  diameterMm: number;
  columns: number;
  rowsPerCol: number;
  distribution: number[];
  inStandardRange: boolean;
} {
  const { w, h } = getPageDimensionsMm(options);
  const panelW = options.preset === 'a4_half_2up' && options.orientation === 'landscape' ? w / 2 : w;
  const panelH = options.preset === 'a4_half_2up' && options.orientation === 'portrait' ? h / 2 : h;
  const canonicalA4 = options.preset === 'a4_full' && options.orientation === 'portrait';
  const layout = buildPanelLayout(config, { w: panelW, h: panelH, canonicalA4 }, options.customBubbleDiameterMm);
  const diameterMm = Number((layout.bubbleRadius * 2).toFixed(1));
  const distribution: number[] = [];
  let remaining = Math.max(1, Math.min(100, Math.round(config.numQuestions)));
  for (let c = 0; c < layout.columns; c++) {
    const take = Math.min(layout.rowsPerCol, remaining);
    if (take > 0) distribution.push(take);
    remaining -= take;
  }
  return {
    diameterMm,
    columns: layout.columns,
    rowsPerCol: layout.rowsPerCol,
    distribution,
    inStandardRange:
      diameterMm >= OMR_BUBBLE_STANDARD_MM.minDiameter &&
      diameterMm <= OMR_BUBBLE_STANDARD_MM.maxDiameter,
  };
}
