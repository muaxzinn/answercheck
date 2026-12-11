import type { QuestionItem } from '@/types/domain';

export interface SectionBlockStat {
  label: string;
  start: number;
  end: number;
  total: number;
  graded: number;
  correct: number;
  wrong: number;
  pct: number;
  isWeakest: boolean;
}

/**
 * Automatically groups questions into psychologically digestible exam blocks:
 * - >= 70 questions (e.g., 80Q TGAT 2, 100Q): blocks of 20
 * - 25..69 questions (e.g., 30Q, 50Q, 60Q): blocks of 10
 * - < 25 questions: blocks of 5
 */
export function computeSectionBreakdown(questions: readonly QuestionItem[]): SectionBlockStat[] {
  const total = questions.length;
  if (total === 0) return [];

  const blockSize = total >= 70 ? 20 : total >= 25 ? 10 : 5;
  const blocks: SectionBlockStat[] = [];

  for (let i = 0; i < total; i += blockSize) {
    const slice = questions.slice(i, i + blockSize);
    const start = slice[0].num;
    const end = slice[slice.length - 1].num;
    let graded = 0;
    let correct = 0;
    let wrong = 0;
    for (const q of slice) {
      if (q.grade === 'correct') {
        graded++;
        correct++;
      } else if (q.grade === 'wrong') {
        graded++;
        wrong++;
      }
    }
    const pct = graded > 0 ? Math.round((correct / slice.length) * 100) : 0;
    blocks.push({
      label: `ข้อ ${start}–${end}`,
      start,
      end,
      total: slice.length,
      graded,
      correct,
      wrong,
      pct,
      isWeakest: false,
    });
  }

  // Mark weakest block if at least 2 blocks exist and at least 1 block has wrong answers
  const withWrong = blocks.filter((b) => b.wrong > 0);
  if (blocks.length >= 2 && withWrong.length > 0) {
    let worst = withWrong[0];
    for (const b of withWrong) {
      if (b.pct < worst.pct || (b.pct === worst.pct && b.wrong > worst.wrong)) {
        worst = b;
      }
    }
    worst.isWeakest = true;
  }

  return blocks;
}
