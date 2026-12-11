import { computeSectionBreakdown } from '@/lib/storage/section-breakdown';
import { describe, expect, it } from 'vitest';
import { computeStudyAnalytics } from '@/lib/storage/analytics';
import { createEmptyDB } from '@/lib/storage/db';

describe('Study Analytics & Global Mistake Bank', () => {
  it('aggregates accuracy, mistakes, flagged items, and digital/OMR attempts across subjects', () => {
    const db = createEmptyDB();
    db.subjects = [
      {
        id: 's1',
        name: 'คณิตศาสตร์',
        updatedAt: 1000,
        chapters: [
          {
            id: 'c1',
            name: 'บทที่ 1',
            choices: ['ก', 'ข', 'ค', 'ง'],
            questions: [
              { num: 1, answer: 'ก', grade: 'correct', eliminated: [], flagged: false },
              { num: 2, answer: 'ข', grade: 'wrong', eliminated: [], flagged: true },
              { num: 3, answer: 'ค', grade: 'wrong', eliminated: [], flagged: false },
            ],
            answerKey: { 1: 'ก', 2: 'ก', 3: 'ก' },
            attempts: [
              {
                id: 'a1',
                createdAt: '2026-12-08T10:00:00.000Z',
                mode: 'full',
                source: 'omr',
                score: 1,
                total: 3,
                durationSec: 120,
              },
            ],
            scratchpad: '',
            updatedAt: 1000,
          },
        ],
      },
      {
        id: 's2',
        name: 'ฟิสิกส์',
        updatedAt: 2000,
        chapters: [
          {
            id: 'c2',
            name: 'บทที่ 1',
            choices: ['ก', 'ข', 'ค', 'ง'],
            questions: [
              { num: 1, answer: 'ก', grade: 'correct', eliminated: [], flagged: false },
              { num: 2, answer: 'ข', grade: 'correct', eliminated: [], flagged: false },
            ],
            answerKey: { 1: 'ก', 2: 'ข' },
            attempts: [
              {
                id: 'a2',
                createdAt: '2026-12-08T11:00:00.000Z',
                mode: 'full',
                source: 'digital',
                score: 2,
                total: 2,
                durationSec: 60,
              },
            ],
            scratchpad: '',
            updatedAt: 2000,
          },
        ],
      },
    ];

    const summary = computeStudyAnalytics(db);
    expect(summary.totalAnswered).toBe(5);
    expect(summary.totalCorrect).toBe(3);
    expect(summary.totalWrong).toBe(2);
    expect(summary.overallAccuracy).toBe(60);
    expect(summary.totalFlagged).toBe(1);
    expect(summary.omrAttempts).toBe(1);
    expect(summary.digitalAttempts).toBe(1);
    expect(summary.mistakeChapters).toHaveLength(1);
    expect(summary.mistakeChapters[0].wrongCount).toBe(2);
    // Weakest subject comes first in mastery list
    expect(summary.subjectMastery[0].subjectName).toBe('คณิตศาสตร์');
    expect(summary.recentAttempts[0].id).toBe('a2');
  });

  it("computes 20-question section breakdowns for 80Q TGAT 2 and flags weakest block", () => {
    const questions = Array.from({ length: 80 }, (_, i) => ({
      num: i + 1,
      answer: '1',
      grade: (i >= 20 && i < 30 ? 'wrong' : 'correct') as 'correct' | 'wrong',
      flagged: false,
      note: '',
      eliminated: [],
    }));
    const blocks = computeSectionBreakdown(questions);
    expect(blocks).toHaveLength(4);
    expect(blocks[0].label).toBe('ข้อ 1–20');
    expect(blocks[0].pct).toBe(100);
    expect(blocks[1].label).toBe('ข้อ 21–40');
    expect(blocks[1].correct).toBe(10);
    expect(blocks[1].wrong).toBe(10);
    expect(blocks[1].pct).toBe(50);
    expect(blocks[1].isWeakest).toBe(true);
    expect(blocks[2].isWeakest).toBe(false);
  });
});
