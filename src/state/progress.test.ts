import { describe, expect, it } from 'vitest';
import { allLessons, findLesson, levelForLesson, levelWords, levels, nextLesson } from '../data/content';
import {
  initialProgress,
  lessonStats,
  progressReducer,
  rankFor,
  validateSentence,
  wordStatus,
} from './progress';

const words = allLessons[0].words;

describe('progress reducer', () => {
  it('starts clean and completes a word once', () => {
    const once = progressReducer(initialProgress, { type: 'complete', id: 'pass' });
    const twice = progressReducer(once, { type: 'complete', id: 'pass' });
    expect(once.completedIds).toEqual(['pass']);
    expect(twice).toBe(once);
    expect(lessonStats(words, twice).completed).toBe(1);
  });

  it('does not count a skip as completion', () => {
    const skipped = progressReducer(initialProgress, { type: 'skip', id: 'pass' });
    expect(wordStatus('pass', skipped)).toBe('skipped');
    expect(lessonStats(words, skipped).completed).toBe(0);
  });

  it('yields 2 of 4 for two completions plus one skip', () => {
    let state = progressReducer(initialProgress, { type: 'complete', id: 'pass' });
    state = progressReducer(state, { type: 'complete', id: 'goal' });
    state = progressReducer(state, { type: 'skip', id: 'match' });
    const stats = lessonStats(words, state);
    expect(stats.completed).toBe(2);
    expect(stats.skipped).toBe(1);
    expect(stats.total).toBe(4);
    expect(stats.percent).toBe(50);
  });

  it('yields zero completion after skipping all words', () => {
    let state = initialProgress;
    for (const word of words) {
      state = progressReducer(state, { type: 'skip', id: word.id });
    }
    const stats = lessonStats(words, state);
    expect(stats.completed).toBe(0);
    expect(stats.skipped).toBe(4);
    expect(stats.percent).toBe(0);
  });

  it('resets only on the reset action', () => {
    const state = progressReducer(initialProgress, { type: 'complete', id: 'pass' });
    const cancelled = state;
    expect(cancelled.completedIds).toEqual(['pass']);
    expect(progressReducer(state, { type: 'reset' })).toEqual(initialProgress);
  });

  it('avoids division by zero and derives counts from words', () => {
    expect(lessonStats([], initialProgress)).toEqual({
      total: 0,
      completed: 0,
      skipped: 0,
      notStarted: 0,
      percent: 0,
    });
    expect(lessonStats(words, initialProgress).total).toBe(words.length);
  });
});

describe('sentence validation', () => {
  it('rejects empty and whitespace-only input', () => {
    expect(validateSentence('')).not.toBeNull();
    expect(validateSentence('   ')).not.toBeNull();
    expect(validateSentence('\n\t')).not.toBeNull();
  });

  it('accepts non-whitespace input at the 500-character boundary', () => {
    expect(validateSentence('a'.repeat(500))).toBeNull();
    expect(validateSentence('b'.repeat(499) + ' ')).toBeNull();
  });

  it('rejects input above 500 characters with a helpful message', () => {
    const error = validateSentence('a'.repeat(501));
    expect(error).toContain('500');
  });
});

describe('course shape', () => {
  it('has three levels, two lessons each and four words per lesson', () => {
    expect(levels).toHaveLength(3);
    for (const level of levels) {
      expect(level.lessons).toHaveLength(2);
      for (const lesson of level.lessons) {
        expect(lesson.words).toHaveLength(4);
      }
      expect(levelWords(level)).toHaveLength(8);
    }
    expect(allLessons).toHaveLength(6);
  });

  it('uses unique stable word IDs across the whole course', () => {
    const ids = allLessons.flatMap((lesson) => lesson.words.map((word) => word.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toHaveLength(24);
  });

  it('finds a lesson and the level it belongs to', () => {
    const lesson = findLesson('positions');
    expect(lesson?.title).toBe('Positions');
    expect(levelForLesson(lesson!).id).toBe('level-2');
    expect(findLesson('missing-lesson')).toBeUndefined();
  });

  it('offers the next lesson inside a level and stops at the last one', () => {
    const first = findLesson('match-basics')!;
    const second = findLesson('the-result')!;
    expect(nextLesson(first)?.id).toBe('the-result');
    expect(nextLesson(second)).toBeUndefined();
  });
});

describe('ranks', () => {
  it('starts at Rookie and reaches Captain at every word', () => {
    expect(rankFor(0).current.name).toBe('Rookie');
    expect(rankFor(4).current.name).toBe('Starter');
    expect(rankFor(11).toNext).toBe(1);
    expect(rankFor(24).current.name).toBe('Captain');
    expect(rankFor(24).next).toBeNull();
  });
});
