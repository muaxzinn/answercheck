import { describe, expect, it } from 'vitest';
import {
  applyAnswerKeyGrading,
  createQuestions,
  getChapterStats,
  prepareChapterReset,
} from '@/lib/storage/db';
import type { Chapter } from '@/types/domain';

describe('Smart Answer Key & Retake Wrong Items', () => {
  it('saves answer key once and reuses it automatically on retake without re-entering', () => {
    const qs = createQuestions(5);
    qs[0].answer = 'ก';
    qs[1].answer = 'ข';
    qs[2].answer = 'ค';
    qs[3].answer = 'ง';
    qs[4].answer = 'ก';

    const answerKey: Record<number, string> = { 1: 'ก', 2: 'ก', 3: 'ค', 4: 'ก', 5: 'ก' };
    const graded = applyAnswerKeyGrading(qs, answerKey);

    const chapter: Chapter = {
      id: 'ch1',
      name: 'บทที่ 1',
      choices: ['ก', 'ข', 'ค', 'ง'],
      questions: graded,
      answerKey,
      attempts: [],
      scratchpad: '',
      updatedAt: Date.now(),
    };

    const st1 = getChapterStats(chapter);
    expect(st1.correct).toBe(3); // Q1, Q3, Q5
    expect(st1.wrong).toBe(2);   // Q2, Q4

    // Retake only wrong questions: Q2 & Q4 cleared, Q1/Q3/Q5 preserved, answerKey intact!
    const retaken = prepareChapterReset(chapter, 'retake');
    expect(retaken.answerKey).toEqual(answerKey);
    expect(retaken.questions[0].grade).toBe('correct');
    expect(retaken.questions[1].answer).toBeNull();
    expect(retaken.questions[3].answer).toBeNull();

    // Student fixes Q2 & Q4 with correct answers -> auto-graded immediately!
    retaken.questions[1].answer = 'ก';
    retaken.questions[3].answer = 'ก';
    retaken.questions = applyAnswerKeyGrading(retaken.questions, retaken.answerKey);

    const st2 = getChapterStats(retaken);
    expect(st2.correct).toBe(5);
    expect(st2.wrong).toBe(0);
    expect(st2.accuracy).toBe(100);
  });
});
