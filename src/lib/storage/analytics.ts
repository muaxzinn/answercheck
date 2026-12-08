import type { AttemptRecord, StudentLocalDB } from '@/types/domain';
import { getChapterStats, getSubjectStats } from './db';

export interface MistakeChapterItem {
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  wrongCount: number;
  totalQuestions: number;
  accuracy: number | null;
}

export interface FlaggedChapterItem {
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
  flaggedCount: number;
}

export interface RecentAttemptItem extends AttemptRecord {
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterName: string;
}

export interface SubjectMasteryItem {
  subjectId: string;
  subjectName: string;
  answered: number;
  total: number;
  correct: number;
  wrong: number;
  accuracy: number | null;
}

export interface StudyAnalyticsSummary {
  totalSubjects: number;
  totalChapters: number;
  totalQuestions: number;
  totalAnswered: number;
  totalCorrect: number;
  totalWrong: number;
  totalFlagged: number;
  overallAccuracy: number | null;
  totalAttempts: number;
  omrAttempts: number;
  digitalAttempts: number;
  mistakeChapters: MistakeChapterItem[];
  flaggedChapters: FlaggedChapterItem[];
  subjectMastery: SubjectMasteryItem[];
  recentAttempts: RecentAttemptItem[];
}

export function computeStudyAnalytics(db: StudentLocalDB): StudyAnalyticsSummary {
  let totalChapters = 0;
  let totalQuestions = 0;
  let totalAnswered = 0;
  let totalCorrect = 0;
  let totalWrong = 0;
  let totalFlagged = 0;
  let totalAttempts = 0;
  let omrAttempts = 0;
  let digitalAttempts = 0;

  const mistakeChapters: MistakeChapterItem[] = [];
  const flaggedChapters: FlaggedChapterItem[] = [];
  const subjectMastery: SubjectMasteryItem[] = [];
  const recentAttempts: RecentAttemptItem[] = [];

  for (const sub of db.subjects) {
    const subStats = getSubjectStats(sub);
    subjectMastery.push({
      subjectId: sub.id,
      subjectName: sub.name,
      answered: subStats.answered,
      total: subStats.total,
      correct: subStats.correct,
      wrong: subStats.wrong,
      accuracy: subStats.accuracy,
    });

    for (const ch of sub.chapters) {
      totalChapters++;
      const st = getChapterStats(ch);
      totalQuestions += st.total;
      totalAnswered += st.answered;
      totalCorrect += st.correct;
      totalWrong += st.wrong;
      totalFlagged += st.flagged;

      if (st.wrong > 0) {
        mistakeChapters.push({
          subjectId: sub.id,
          subjectName: sub.name,
          chapterId: ch.id,
          chapterName: ch.name,
          wrongCount: st.wrong,
          totalQuestions: st.total,
          accuracy: st.accuracy,
        });
      }

      if (st.flagged > 0) {
        flaggedChapters.push({
          subjectId: sub.id,
          subjectName: sub.name,
          chapterId: ch.id,
          chapterName: ch.name,
          flaggedCount: st.flagged,
        });
      }

      for (const att of ch.attempts || []) {
        totalAttempts++;
        if (att.source === 'omr') omrAttempts++;
        else digitalAttempts++;
        recentAttempts.push({
          ...att,
          subjectId: sub.id,
          subjectName: sub.name,
          chapterId: ch.id,
          chapterName: ch.name,
        });
      }
    }
  }

  mistakeChapters.sort((a, b) => b.wrongCount - a.wrongCount);
  flaggedChapters.sort((a, b) => b.flaggedCount - a.flaggedCount);
  subjectMastery.sort((a, b) => (a.accuracy ?? 101) - (b.accuracy ?? 101));
  recentAttempts.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  const graded = totalCorrect + totalWrong;
  const overallAccuracy = graded > 0 ? Math.round((totalCorrect / graded) * 100) : null;

  return {
    totalSubjects: db.subjects.length,
    totalChapters,
    totalQuestions,
    totalAnswered,
    totalCorrect,
    totalWrong,
    totalFlagged,
    overallAccuracy,
    totalAttempts,
    omrAttempts,
    digitalAttempts,
    mistakeChapters,
    flaggedChapters,
    subjectMastery,
    recentAttempts: recentAttempts.slice(0, 15),
  };
}
