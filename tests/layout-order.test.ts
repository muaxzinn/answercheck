import { describe, expect, it } from 'vitest';
import { arrangeTwoColumnQuestions } from '@/lib/storage/layout-order';

describe('Two-Column Question Ordering Helper', () => {
  const qs = [1, 2, 3, 4, 5, 6, 7, 8].map((num) => ({ num }));

  it('arranges col_ltr as 1-4 on left column and 5-8 on right column', () => {
    const res = arrangeTwoColumnQuestions(qs, 'col_ltr');
    expect(res.left.map((q) => q.num)).toEqual([1, 2, 3, 4]);
    expect(res.right.map((q) => q.num)).toEqual([5, 6, 7, 8]);
  });

  it('arranges col_rtl as 1-4 on right column and 5-8 on left column', () => {
    const res = arrangeTwoColumnQuestions(qs, 'col_rtl');
    expect(res.right.map((q) => q.num)).toEqual([1, 2, 3, 4]);
    expect(res.left.map((q) => q.num)).toEqual([5, 6, 7, 8]);
  });

  it('arranges row as alternating left/right (1,3,5,7 left and 2,4,6,8 right)', () => {
    const res = arrangeTwoColumnQuestions(qs, 'row');
    expect(res.left.map((q) => q.num)).toEqual([1, 3, 5, 7]);
    expect(res.right.map((q) => q.num)).toEqual([2, 4, 6, 8]);
  });

  it('handles odd question counts cleanly without losing items', () => {
    const odd = [1, 2, 3, 4, 5].map((num) => ({ num }));
    const rtl = arrangeTwoColumnQuestions(odd, 'col_rtl');
    expect(rtl.right.map((q) => q.num)).toEqual([1, 2, 3]);
    expect(rtl.left.map((q) => q.num)).toEqual([4, 5]);
  });
});
