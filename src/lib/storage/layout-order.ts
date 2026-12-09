import type { ColumnFlowMode } from '@/types/domain';

export function arrangeTwoColumnQuestions<T>(
  items: T[],
  flow: ColumnFlowMode = 'col_ltr'
): { left: T[]; right: T[] } {
  if (flow === 'row') {
    const left: T[] = [];
    const right: T[] = [];
    items.forEach((item, idx) => {
      if (idx % 2 === 0) left.push(item);
      else right.push(item);
    });
    return { left, right };
  }

  const mid = Math.ceil(items.length / 2);
  const firstHalf = items.slice(0, mid);
  const secondHalf = items.slice(mid);

  if (flow === 'col_rtl') {
    return { left: secondHalf, right: firstHalf };
  }
  return { left: firstHalf, right: secondHalf };
}
