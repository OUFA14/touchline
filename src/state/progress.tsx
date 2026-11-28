import {
  createContext,
  useContext,
  useMemo,
  useEffect,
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

const PROGRESS_KEY = 'tl-progress';

function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY);
    if (!raw) return initialProgress;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const ids = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
    return { completedIds: ids(parsed.completedIds), skippedIds: ids(parsed.skippedIds) };
  } catch {
    return initialProgress;
  }
}

export interface Rank {
  id: string;
  name: string;
  /** Words recorded needed to hold this rank. */
  min: number;
  note: string;
}

/** Ranks count words recorded in this browser. They are a motivation tool, not a test result. */
export const ranks: Rank[] = [
  { id: 'rookie', name: 'Rookie', min: 0, note: 'Welcome to the squad.' },
  { id: 'starter', name: 'Starter', min: 4, note: 'One full lesson of words recorded.' },
  { id: 'playmaker', name: 'Playmaker', min: 12, note: 'Half of the demo course recorded.' },
  { id: 'captain', name: 'Captain', min: 24, note: 'Every demo word recorded.' },
];

export function rankFor(completed: number): { current: Rank; next: Rank | null; toNext: number } {
  let index = 0;
  ranks.forEach((rank, i) => {
    if (completed >= rank.min) index = i;
  });
  const next = ranks[index + 1] ?? null;
  return { current: ranks[index], next, toNext: next ? next.min - completed : 0 };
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
  const [state, dispatch] = useReducer(progressReducer, undefined, loadProgress);
  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(state));
    } catch {
      /* storage can be blocked; progress then lasts for this visit only */
    }
  }, [state]);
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
