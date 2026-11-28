import {
  createContext,
  useContext,
  useMemo,
  useReducer,
  type ReactNode,
} from 'react';
import type { Word } from '../data/content';

export type WordStatus = 'completed' | 'skipped' | 'new';

export interface ProgressState {
  completedIds: string[];
  skippedIds: string[];
}

export const initialProgress: ProgressState = {
  completedIds: [],
  skippedIds: [],
};

export type ProgressAction =
  | { type: 'complete'; id: string }
  | { type: 'skip'; id: string }
  | { type: 'reset' };

export function progressReducer(
  state: ProgressState,
  action: ProgressAction,
): ProgressState {
  switch (action.type) {
    case 'complete':
      if (state.completedIds.includes(action.id)) return state;
      return { ...state, completedIds: [...state.completedIds, action.id] };
    case 'skip':
      if (state.skippedIds.includes(action.id)) return state;
      return { ...state, skippedIds: [...state.skippedIds, action.id] };
    case 'reset':
      return initialProgress;
  }
}

export const SENTENCE_LIMIT = 500;

/** Returns a helpful Arabic message, or null when the answer may be counted. */
export function validateSentence(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return 'Write a sentence first. Spaces alone cannot be recorded.';
  if (trimmed.length > SENTENCE_LIMIT) {
    return `Too long: ${trimmed.length} characters. The limit is ${SENTENCE_LIMIT}.`;
  }
  return null;
}

export interface LessonStats {
  total: number;
  completed: number;
  skipped: number;
  notStarted: number;
  percent: number;
}

export function lessonStats(words: Pick<Word, 'id'>[], state: ProgressState): LessonStats {
  const total = words.length;
  const completed = words.filter((word) => state.completedIds.includes(word.id)).length;
  const skipped = words.filter(
    (word) => !state.completedIds.includes(word.id) && state.skippedIds.includes(word.id),
  ).length;
  const notStarted = Math.max(0, total - completed - skipped);
  return {
    total,
    completed,
    skipped,
    notStarted,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function wordStatus(wordId: string, state: ProgressState): WordStatus {
  if (state.completedIds.includes(wordId)) return 'completed';
  if (state.skippedIds.includes(wordId)) return 'skipped';
  return 'new';
}

interface ProgressApi {
  state: ProgressState;
  completeWord: (id: string) => void;
  skipWord: (id: string) => void;
  reset: () => void;
}

const ProgressContext = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(progressReducer, initialProgress);
  const value = useMemo<ProgressApi>(
    () => ({
      state,
      completeWord: (id) => dispatch({ type: 'complete', id }),
      skipWord: (id) => dispatch({ type: 'skip', id }),
      reset: () => dispatch({ type: 'reset' }),
    }),
    [state],
  );
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const value = useContext(ProgressContext);
  if (!value) throw new Error('useProgress must be used inside ProgressProvider');
  return value;
}
