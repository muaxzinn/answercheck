// Pure TypeScript OMR Scanner Engine (zero OpenCV, runs in Browser & Node/Vitest)
// Pipeline: RGBA -> Grayscale -> Integral-Image Adaptive Binarize -> Square Fiducial Detection -> 4-Corner Homography -> Bubble Fill Scoring

import { buildOmrLayout, type OmrSheetConfig } from './layout';

export interface Point2D {
  x: number;
  y: number;
}

export interface DetectedCorners {
  TL: Point2D;
  TR: Point2D;
  BL: Point2D;
  BR: Point2D;
}

export interface ScannedQuestionResult {
  num: number;
  answer: string | null;
  status: 'filled' | 'blank' | 'ambiguous';
  scores: Array<{ choice: string; fill: number; x: number; y: number }>;
}

export interface OmrScanResult {
  ok: boolean;
  error?: string;
  corners?: DetectedCorners;
  questions: ScannedQuestionResult[];
  summary: {
    total: number;
    filled: number;
    blank: number;
    ambiguous: number;
  };
}

export function rgbaToGray(data: Uint8ClampedArray | Uint8Array, width: number, height: number): Uint8Array {
  const gray = new Uint8Array(width * height);
  for (let i = 0, j = 0; i < gray.length; i++, j += 4) {
    gray[i] = (data[j] * 77 + data[j + 1] * 150 + data[j + 2] * 29) >> 8;
  }
  return gray;
}

/**
 * Adaptive local-mean binarization using an integral image.
 * Clamps very dark backgrounds (e.g. dark desk next to white paper) to >= 50% of paper brightness
 * so dark edges never wash out corner markers.
 */
export function adaptiveBinarize(gray: Uint8Array, w: number, h: number): Uint8Array {
  const hist = new Uint32Array(256);
  for (let i = 0; i < gray.length; i += 7) hist[gray[i]]++;
  let acc = 0;
  const total = Math.ceil(gray.length / 7);
  let paper = 255;
  for (let v = 255; v >= 0; v--) {
    acc += hist[v];
    if (acc >= total * 0.05) {
      paper = v;
      break;
    }
  }
  const floor = Math.round(paper * 0.5);

  const W = w + 1;
  const integral = new Uint32Array(W * (h + 1));
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    const rowOff = y * w;
    const iOff = (y + 1) * W;
    const prevOff = y * W;
    for (let x = 0; x < w; x++) {
      const v = gray[rowOff + x];
      rowSum += v < floor ? floor : v;
      integral[iOff + x + 1] = integral[prevOff + x + 1] + rowSum;
    }
  }

  const r = Math.max(8, Math.round(Math.min(w, h) / 14));
  const bin = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const y1 = Math.max(0, y - r);
    const y2 = Math.min(h, y + r + 1);
    const y1W = y1 * W;
    const y2W = y2 * W;
    const rowOff = y * w;
    for (let x = 0; x < w; x++) {
      const x1 = Math.max(0, x - r);
      const x2 = Math.min(w, x + r + 1);
      const sum = integral[y2W + x2] - integral[y1W + x2] - integral[y2W + x1] + integral[y1W + x1];
      const cnt = (x2 - x1) * (y2 - y1);
      if (gray[rowOff + x] * cnt < sum * 0.74) {
        bin[rowOff + x] = 1;
      }
    }
  }
  return bin;
}

interface BlobCandidate {
  cx: number;
  cy: number;
  area: number;
  width: number;
  height: number;
  fillRatio: number;
  aspect: number;
}

function findSquareCandidates(bin: Uint8Array, w: number, h: number): BlobCandidate[] {
  const visited = new Uint8Array(w * h);
  const stack = new Int32Array(w * h);
  const candidates: BlobCandidate[] = [];

  const imgArea = w * h;
  // An 8x8mm marker on a 210x297mm A4 sheet is ~0.10% of the page area.
  const minArea = Math.max(20, Math.floor(imgArea * 0.00018));
  const maxArea = Math.floor(imgArea * 0.015);

  for (let start = 0; start < bin.length; start++) {
    if (!bin[start] || visited[start]) continue;

    let sp = 0;
    let area = 0;
    let sx = 0;
    let sy = 0;
    let minX = w;
    let maxX = 0;
    let minY = h;
    let maxY = 0;
    let touchesBorder = false;

    stack[sp++] = start;
    visited[start] = 1;

    while (sp > 0) {
      const p = stack[--sp];
      const x = p % w;
      const y = (p - x) / w;
      area++;
      sx += x;
      sy += y;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) touchesBorder = true;

      // 4-neighbour flood fill
      if (x > 0 && bin[p - 1] && !visited[p - 1]) {
        visited[p - 1] = 1;
        stack[sp++] = p - 1;
      }
      if (x + 1 < w && bin[p + 1] && !visited[p + 1]) {
        visited[p + 1] = 1;
        stack[sp++] = p + 1;
      }
      if (y > 0 && bin[p - w] && !visited[p - w]) {
        visited[p - w] = 1;
        stack[sp++] = p - w;
      }
      if (y + 1 < h && bin[p + w] && !visited[p + w]) {
        visited[p + w] = 1;
        stack[sp++] = p + w;
      }
    }

    if (touchesBorder || area < minArea || area > maxArea) continue;
    const bw = maxX - minX + 1;
    const bh = maxY - minY + 1;
    const aspect = bw > bh ? bw / bh : bh / bw;
    if (aspect > 1.55) continue;

    const fillRatio = area / (bw * bh);
    // Solid black square (even rotated up to ~20 deg) has fillRatio >= 0.65
    if (fillRatio < 0.62) continue;

    candidates.push({
      cx: sx / area,
      cy: sy / area,
      area,
      width: bw,
      height: bh,
      fillRatio,
      aspect,
    });
  }

  return candidates;
}

export function detectCornerMarkers(
  bin: Uint8Array,
  w: number,
  h: number
): DetectedCorners | null {
  const candidates = findSquareCandidates(bin, w, h);
  if (candidates.length < 4) return null;

  // Pick best square candidate in each quadrant, preferring high fillRatio & consistent area
  const pickInQuadrant = (
    filter: (b: BlobCandidate) => boolean,
    cornerTarget: Point2D
  ): BlobCandidate | null => {
    const list = candidates.filter(filter);
    if (!list.length) return null;
    // Sort by closeness to the image corner combined with square quality
    list.sort((a, b) => {
      const da = Math.hypot(a.cx - cornerTarget.x, a.cy - cornerTarget.y);
      const db = Math.hypot(b.cx - cornerTarget.x, b.cy - cornerTarget.y);
      const scoreA = da - a.fillRatio * 40;
      const scoreB = db - b.fillRatio * 40;
      return scoreA - scoreB;
    });
    return list[0];
  };

  const midX = w / 2;
  const midY = h / 2;

  const tl = pickInQuadrant((b) => b.cx < midX && b.cy < midY, { x: 0, y: 0 });
  const tr = pickInQuadrant((b) => b.cx >= midX && b.cy < midY, { x: w, y: 0 });
  const bl = pickInQuadrant((b) => b.cx < midX && b.cy >= midY, { x: 0, y: h });
  const br = pickInQuadrant((b) => b.cx >= midX && b.cy >= midY, { x: w, y: h });

  if (!tl || !tr || !bl || !br) return null;

  // Sanity check: the 4 markers should have roughly comparable area (within 4x of median)
  const areas = [tl.area, tr.area, bl.area, br.area].sort((a, b) => a - b);
  const medianArea = (areas[1] + areas[2]) / 2;
  for (const a of areas) {
    if (a < medianArea * 0.25 || a > medianArea * 4) return null;
  }

  // Sanity check: span must be substantial
  const topW = Math.hypot(tr.cx - tl.cx, tr.cy - tl.cy);
  const leftH = Math.hypot(bl.cx - tl.cx, bl.cy - tl.cy);
  if (topW < w * 0.25 || leftH < h * 0.25) return null;

  return {
    TL: { x: tl.cx, y: tl.cy },
    TR: { x: tr.cx, y: tr.cy },
    BL: { x: bl.cx, y: bl.cy },
    BR: { x: br.cx, y: br.cy },
  };
}

/**
 * Solves 8-DOF projective homography H mapping src[i] -> dst[i].
 * Returns 9-element matrix [h0..h7, 1].
 */
export function computeHomography(src: Point2D[], dst: Point2D[]): number[] | null {
  if (src.length !== 4 || dst.length !== 4) return null;

  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const { x, y } = src[i];
    const { x: u, y: v } = dst[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }

  // Gaussian elimination with partial pivoting
  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(A[row][col]) > Math.abs(A[pivot][col])) pivot = row;
    }
    if (Math.abs(A[pivot][col]) < 1e-10) return null;
    if (pivot !== col) {
      [A[col], A[pivot]] = [A[pivot], A[col]];
      [b[col], b[pivot]] = [b[pivot], b[col]];
    }
    const div = A[col][col];
    for (let j = col; j < n; j++) A[col][j] /= div;
    b[col] /= div;

    for (let row = 0; row < n; row++) {
      if (row === col) continue;
      const factor = A[row][col];
      for (let j = col; j < n; j++) A[row][j] -= factor * A[col][j];
      b[row] -= factor * b[col];
    }
  }

  return [...b, 1];
}

export function applyHomography(H: number[], x: number, y: number): Point2D {
  const denom = H[6] * x + H[7] * y + H[8];
  return {
    x: (H[0] * x + H[1] * y + H[2]) / denom,
    y: (H[3] * x + H[4] * y + H[5]) / denom,
  };
}

function sampleBubbleFill(
  gray: Uint8Array,
  w: number,
  h: number,
  cx: number,
  cy: number,
  radiusPx: number
): number {
  const innerR = Math.max(1.5, radiusPx * 0.72);
  const outerMin = radiusPx * 1.25;
  const outerMax = radiusPx * 1.75;
  const scanR = Math.ceil(outerMax);

  let innerSum = 0;
  let innerCnt = 0;
  let outerSum = 0;
  let outerCnt = 0;

  const y0 = Math.max(0, Math.floor(cy - scanR));
  const y1 = Math.min(h - 1, Math.ceil(cy + scanR));
  const x0 = Math.max(0, Math.floor(cx - scanR));
  const x1 = Math.min(w - 1, Math.ceil(cx + scanR));

  for (let y = y0; y <= y1; y++) {
    const dy = y - cy;
    const rowOff = y * w;
    for (let x = x0; x <= x1; x++) {
      const dx = x - cx;
      const dist = Math.hypot(dx, dy);
      if (dist <= innerR) {
        innerSum += gray[rowOff + x];
        innerCnt++;
      } else if (dist >= outerMin && dist <= outerMax) {
        outerSum += gray[rowOff + x];
        outerCnt++;
      }
    }
  }

  if (innerCnt === 0 || outerCnt === 0) return 0;
  const innerMean = innerSum / innerCnt;
  const outerMean = Math.max(40, outerSum / outerCnt);

  // Normalized darkness relative to local paper ring (0 = blank white paper, 1 = pitch black)
  const darkness = (outerMean - innerMean) / outerMean;
  return Math.max(0, Math.min(1, darkness));
}

export function scanOmrImage(
  rgba: Uint8ClampedArray | Uint8Array,
  width: number,
  height: number,
  config: OmrSheetConfig
): OmrScanResult {
  const layout = buildOmrLayout(config);
  const gray = rgbaToGray(rgba, width, height);
  const bin = adaptiveBinarize(gray, width, height);
  const corners = detectCornerMarkers(bin, width, height);

  if (!corners) {
    return {
      ok: false,
      error: 'ไม่พบกรอบสี่เหลี่ยมดำทั้ง 4 มุม กรุณาจัดกระดาษให้อยู่ในกรอบและมีแสงสว่างเพียงพอ',
      questions: [],
      summary: { total: layout.questions.length, filled: 0, blank: layout.questions.length, ambiguous: 0 },
    };
  }

  const srcPts = layout.markers.map((m) => ({ x: m.x, y: m.y }));
  const dstPts = [corners.TL, corners.TR, corners.BL, corners.BR];
  const H = computeHomography(srcPts, dstPts);

  if (!H) {
    return {
      ok: false,
      error: 'ไม่สามารถคำนวณมุมเอียงของกระดาษได้ กรุณาถ่ายภาพใหม่ให้ตรงขึ้น',
      corners,
      questions: [],
      summary: { total: layout.questions.length, filled: 0, blank: layout.questions.length, ambiguous: 0 },
    };
  }

  // Estimate pixels-per-mm scale from top edge
  const pxPerMm =
    Math.hypot(corners.TR.x - corners.TL.x, corners.TR.y - corners.TL.y) /
    (layout.markers[1].x - layout.markers[0].x);
  const bubbleRadiusPx = layout.bubbleRadius * pxPerMm;

  const results: ScannedQuestionResult[] = [];
  let filledCount = 0;
  let blankCount = 0;
  let ambiguousCount = 0;

  for (const q of layout.questions) {
    const scores = q.bubbles.map((b) => {
      const pt = applyHomography(H, b.x, b.y);
      const fill = sampleBubbleFill(gray, width, height, pt.x, pt.y, bubbleRadiusPx);
      return {
        choice: b.choice,
        fill: Number(fill.toFixed(3)),
        x: Math.round(pt.x),
        y: Math.round(pt.y),
      };
    });

    const sorted = [...scores].sort((a, b) => b.fill - a.fill);
    const top = sorted[0];
    const second = sorted[1] ?? { fill: 0 };

    // Classification thresholds tuned for pencil 2B / black pen on printed light-letter bubbles
    const FILL_THRESHOLD = 0.24;
    const MARGIN_THRESHOLD = 0.08;

    let answer: string | null = null;
    let status: 'filled' | 'blank' | 'ambiguous' = 'blank';

    if (top.fill < FILL_THRESHOLD) {
      status = 'blank';
      blankCount++;
    } else if (second.fill >= FILL_THRESHOLD && top.fill - second.fill < MARGIN_THRESHOLD) {
      // Double-marked or ambiguous
      status = 'ambiguous';
      answer = top.choice;
      ambiguousCount++;
    } else {
      status = 'filled';
      answer = top.choice;
      filledCount++;
    }

    results.push({ num: q.num, answer, status, scores });
  }

  return {
    ok: true,
    corners,
    questions: results,
    summary: {
      total: results.length,
      filled: filledCount,
      blank: blankCount,
      ambiguous: ambiguousCount,
    },
  };
}
