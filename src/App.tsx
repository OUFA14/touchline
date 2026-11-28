import { useState } from 'react';
import { Link, NavLink, Route, Routes, useNavigate } from 'react-router-dom';
import sourceFiles from './standalone-source.json';
import {
  allLessons,
  levelForLesson,
  levelWords,
  levels,
  nextLesson,
  type Lesson,
  type Level,
  type Word,
} from './data/content';
import {
  ProgressProvider,
  SENTENCE_LIMIT,
  lessonStats,
  useProgress,
  validateSentence,
} from './state/progress';

type SourceFile = { name: string; text: string };
const standalone = (sourceFiles as { standalone: SourceFile[] }).standalone;
const preview = (sourceFiles as { preview: SourceFile[] }).preview;

function cx(...parts: Array<string | false | undefined>) {
  return parts.filter(Boolean).join(' ');
}

/* ------------------------------------------------------------------ controls */

type BtnProps = {
  to: string;
  children: React.ReactNode;
  variant?: 'primary' | 'outline' | 'quiet';
  size?: 'sm' | 'md';
  block?: boolean;
};

function Btn({ to, children, variant = 'primary', size = 'md', block }: BtnProps) {
  return (
    <Link
      className={cx('tl-btn', `tl-btn--${variant}`, size === 'sm' && 'tl-btn--sm', block && 'tl-btn--block')}
      to={to}
    >
      <span className="tl-btn__text">{children}</span>
      <span className="tl-btn__icon" aria-hidden="true">↗</span>
    </Link>
  );
}

function Action({
  children,
  onClick,
  variant = 'primary',
  disabled,
  icon,
}: {
  children: React.ReactNode;
  onClick: () => void;
  variant?: 'primary' | 'outline' | 'quiet';
  disabled?: boolean;
  icon?: string;
}) {
  return (
    <button type="button" className={cx('tl-btn', `tl-btn--${variant}`)} onClick={onClick} disabled={disabled}>
      <span className="tl-btn__text">{children}</span>
      {icon ? <span className="tl-btn__icon" aria-hidden="true">{icon}</span> : null}
    </button>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="tl-eyebrow">{children}</p>;
}

function PageHead({
  kicker,
  title,
  lede,
}: {
  kicker: string;
  title: React.ReactNode;
  lede: string;
}) {
  return (
    <header className="tl-pagehead">
      <Eyebrow>{kicker}</Eyebrow>
      <h1>{title}</h1>
      <p className="tl-lede">{lede}</p>
    </header>
  );
}

function Meter({ value, total, label }: { value: number; total: number; label: string }) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div
      className="tl-meter"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={value}
      aria-label={label}
    >
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}

/* ------------------------------------------------------------------- content */

function PitchArt() {
  return (
    <div className="tl-board">
      <svg className="tl-board__pitch" viewBox="0 0 320 420" aria-hidden="true" focusable="false">
        <rect x="10" y="10" width="300" height="400" rx="4" />
        <line x1="10" y1="210" x2="310" y2="210" />
        <circle cx="160" cy="210" r="48" />
        <circle cx="160" cy="210" r="3" />
        <rect x="86" y="10" width="148" height="56" />
        <rect x="86" y="354" width="148" height="56" />
        <rect x="122" y="10" width="76" height="22" />
        <rect x="122" y="388" width="76" height="22" />
        <path d="M10 34 A 24 24 0 0 0 34 10" />
        <path d="M286 10 A 24 24 0 0 0 310 34" />
        <path d="M10 386 A 24 24 0 0 1 34 410" />
        <path d="M286 410 A 24 24 0 0 0 310 386" />
      </svg>
      <span className="tl-board__tag">Your starting three</span>
      <span className="tl-orb tl-orb--one">pass</span>
      <span className="tl-orb tl-orb--two">goal</span>
      <span className="tl-orb tl-orb--three">match</span>
      <span className="tl-board__foot">Small steps. Real practice.</span>
    </div>
  );
}

function LevelCard({ level }: { level: Level }) {
  const { state } = useProgress();
  const words = levelWords(level);
  const stats = lessonStats(words, state);
  return (
    <article className="tl-level">
      <div className="tl-level__top">
        <span className="tl-level__num">{level.number}</span>
        <span className="tl-level__meta">
          {level.lessons.length} lessons · {words.length} words
        </span>
      </div>
      <h3>{level.title}</h3>
      <p>{level.tagline}</p>
      <Meter value={stats.completed} total={stats.total} label={`${level.title}: ${stats.completed} of ${stats.total} words recorded`} />
      <p className="tl-level__count">
        {stats.completed} of {stats.total} words recorded this session
      </p>
      <Btn to={`/levels/${level.id}`} variant="outline" size="sm">
        Open level {level.number}
      </Btn>
    </article>
  );
}

function LessonCard({ lesson, index }: { lesson: Lesson; index: number }) {
  const { state } = useProgress();
  const stats = lessonStats(lesson.words, state);
  const touched = stats.completed + stats.skipped > 0;
  return (
    <article className="tl-lesson">
      <div className="tl-lesson__head">
        <span className="tl-lesson__num">{String(index).padStart(2, '0')}</span>
        <div>
          <h3>{lesson.title}</h3>
          <p>{lesson.goal}</p>
        </div>
      </div>
      <ul className="tl-chips" aria-label="Words in this lesson">
        {lesson.words.map((word) => (
          <li key={word.id}>{word.term}</li>
        ))}
      </ul>
      <div className="tl-lesson__foot">
        <span className="tl-lesson__state">
          {stats.completed} of {stats.total} recorded
          {touched && stats.percent < 100 ? ' · in progress' : ''}
        </span>
        <Btn to={`/learn/${lesson.id}`} variant={touched ? 'outline' : 'primary'} size="sm">
          {stats.percent === 100 ? 'Practice again' : touched ? 'Continue' : 'Start lesson'}
        </Btn>
      </div>
    </article>
  );
}

function WordRows({ words }: { words: Word[] }) {
  const { state } = useProgress();
  return (
    <ul className="tl-words">
      {words.map((word, index) => {
        const done = state.completedIds.includes(word.id);
        const skipped = !done && state.skippedIds.includes(word.id);
        return (
          <li key={word.id} className={cx('tl-word', done && 'is-done', skipped && 'is-skipped')}>
            <span className="tl-word__num">{String(index + 1).padStart(2, '0')}</span>
            <span className="tl-word__term">{word.term}</span>
            <span className="tl-word__pos">{word.partOfSpeech}</span>
            <span className="tl-word__state">{done ? 'Recorded' : skipped ? 'Skipped' : 'Not started'}</span>
          </li>
        );
      })}
    </ul>
  );
}

/* --------------------------------------------------------------------- pages */

function Home() {
  const { state } = useProgress();
  const overall = lessonStats(
    allLessons.flatMap((lesson) => lesson.words),
    state,
  );
  return (
    <>
      <section className="tl-hero">
        <div className="tl-hero__copy">
          <Eyebrow>Football English · three levels</Eyebrow>
          <h1>
            Know the game.
            <br />
            <em>Find the words.</em>
          </h1>
          <p className="tl-lede">
            Twenty-four words that come up in every match, in three levels of two short lessons. Read a
            word, write one sentence, move on. Nothing is graded.
          </p>
          <div className="tl-actions">
            <Btn to="/learn/match-basics">Start level 1</Btn>
            <Btn to="/levels" variant="outline">
              See the three levels
            </Btn>
          </div>
          <dl className="tl-facts">
            <div>
              <dt>Levels</dt>
              <dd>03</dd>
            </div>
            <div>
              <dt>Lessons</dt>
              <dd>06</dd>
            </div>
            <div>
              <dt>Words</dt>
              <dd>24</dd>
            </div>
          </dl>
          {overall.completed > 0 ? (
            <p className="tl-session">
              This session: {overall.completed} of {overall.total} words recorded.{' '}
              <Link to="/dashboard">Open your dashboard ↗</Link>
            </p>
          ) : null}
        </div>
        <PitchArt />
      </section>

      <div className="tl-ticker" aria-hidden="true">
        <span>Read the word</span>
        <span>Write the sentence</span>
        <span>Keep moving</span>
        <span>Read the word</span>
      </div>

      <section className="tl-section">
        <div className="tl-section__head">
          <div>
            <Eyebrow>The ladder</Eyebrow>
            <h2>Three levels, one step at a time.</h2>
          </div>
          <p>Start at level 1 or jump to the words you need. Levels are stages, not a test.</p>
        </div>
        <div className="tl-level-grid">
          {levels.map((level) => (
            <LevelCard key={level.id} level={level} />
          ))}
        </div>
      </section>

      <section className="tl-section">
        <div className="tl-section__head">
          <div>
            <Eyebrow>How a lesson works</Eyebrow>
            <h2>Four words. One sentence each.</h2>
          </div>
          <p>A lesson takes a few minutes. You can stop after one word and come back.</p>
        </div>
        <ol className="tl-steps">
          {[
            ['Read the word', 'A plain-English definition, an example from a match and a short usage note.'],
            ['Write your own', 'One sentence using the word, up to 500 characters. It is not saved or graded.'],
            ['Record it', 'Recording counts the word as done. Skipping is kept separate from finishing.'],
            ['See the level', 'Your dashboard shows the words recorded in each level for this session.'],
          ].map(([title, body], index) => (
            <li key={title}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="tl-honest">
        <h2>Practice, without the hype.</h2>
        <p>
          This is an early learning demo. It records completion, not English accuracy. There is no level
          test, certificate or AI tutor, and progress lasts only until you refresh the page.
        </p>
        <Link className="tl-textlink" to="/help">
          What this demo does and doesn't do ↗
        </Link>
      </section>
    </>
  );
}

function LevelsPage() {
  return (
    <>
      <PageHead
        kicker="The training ground"
        title="Three levels. Six lessons."
        lede="Level 1 is the match itself, level 2 is the players, level 3 is how teams play and how the rules stop play. Each level has two lessons of four words."
      />
      <div className="tl-level-list">
        {levels.map((level) => (
          <section className="tl-levelblock" key={level.id}>
            <div className="tl-levelblock__head">
              <span className="tl-levelblock__num">{level.number}</span>
              <div>
                <h2>{level.title}</h2>
                <p>{level.description}</p>
                <ul className="tl-cando">
                  {level.canDo.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <Btn to={`/levels/${level.id}`} variant="outline" size="sm">
                Open level
              </Btn>
            </div>
            <ul className="tl-levelblock__lessons">
              {level.lessons.map((lesson, index) => (
                <li key={lesson.id}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <strong>{lesson.title}</strong>
                  <span className="tl-levelblock__words">
                    {lesson.words.map((word) => word.term).join(' · ')}
                  </span>
                  <Link to={`/learn/${lesson.id}`}>Start ↗</Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="tl-note">
        Levels are stages of the course, not a test result. Nothing is locked: open any level you like.
      </p>
    </>
  );
}

function LevelPage({ level }: { level: Level }) {
  return (
    <>
      <nav className="tl-crumb">
        <Link to="/levels">← All levels</Link>
      </nav>
      <header className="tl-levelhero">
        <span className="tl-levelhero__num">Level {level.number}</span>
        <h1>{level.title}</h1>
        <p className="tl-lede">{level.description}</p>
        <ul className="tl-cando">
          {level.canDo.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="tl-actions">
          <Btn to={`/learn/${level.lessons[0].id}`}>Start lesson 1</Btn>
          <Btn to="/dashboard" variant="outline">
            Your dashboard
          </Btn>
        </div>
      </header>
      <div className="tl-lessons">
        {level.lessons.map((lesson, index) => (
          <LessonCard key={lesson.id} lesson={lesson} index={index + 1} />
        ))}
      </div>
    </>
  );
}

function Practice({ lesson }: { lesson: Lesson }) {
  const { state, completeWord, skipWord } = useProgress();
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();

  const level = levelForLesson(lesson);
  const word = lesson.words[index];
  const stats = lessonStats(lesson.words, state);
  const last = index === lesson.words.length - 1;

  function goTo(next: number) {
    setAnswer('');
    setError('');
    setNotice('');
    if (next >= lesson.words.length) navigate(`/summary/${lesson.id}`);
    else setIndex(Math.max(0, next));
  }

  function record() {
    const problem = validateSentence(answer);
    if (problem) {
      setError(problem);
      setNotice('');
      return;
    }
    setError('');
    setNotice(
      state.completedIds.includes(word.id)
        ? 'Already recorded in this session. The count has not changed.'
        : 'Recorded. This counts the word. It does not check your English.',
    );
    completeWord(word.id);
    setAnswer('');
  }

  return (
    <>
      <div className="tl-practicetop">
        <Link to={`/levels/${level.id}`}>← {level.title}</Link>
        <span>
          Lesson {lesson.title} · word {String(index + 1).padStart(2, '0')} of{' '}
          {String(lesson.words.length).padStart(2, '0')}
        </span>
      </div>

      <div className="tl-practicehead">
        <Eyebrow>{lesson.title}</Eyebrow>
        <h1>Your next move.</h1>
        <p>Read the word. Write one sentence of your own. Recording a word is not a grade.</p>
        <Meter
          value={stats.completed}
          total={stats.total}
          label={`${stats.completed} of ${stats.total} words recorded in this lesson`}
        />
        <span className="tl-practicehead__count">
          {stats.completed} of {stats.total} words recorded · {stats.skipped} skipped
        </span>
      </div>

      <div className="tl-practice">
        <article className="tl-wordcard">
          <div className="tl-wordcard__top">
            <span className="tl-tag">{word.partOfSpeech}</span>
            <span className="tl-wordcard__draft">Draft example</span>
          </div>
          <h2 className="tl-wordcard__term">
            {word.term}
            <span aria-hidden="true">.</span>
          </h2>
          <p className="tl-wordcard__def">{word.definition}</p>
          <blockquote>{word.example}</blockquote>
          {word.tip ? <p className="tl-wordcard__tip">{word.tip}</p> : null}
        </article>

        <div className="tl-answer">
          <label htmlFor="sentence">Write a sentence using “{word.term}”.</label>
          <textarea
            id="sentence"
            dir="ltr"
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) record();
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby="answer-hint answer-feedback"
            placeholder="Your sentence goes here…"
          />
          <div className="tl-fieldmeta">
            <span id="answer-hint">Up to {SENTENCE_LIMIT} characters. Not saved, not graded.</span>
            <span>
              {answer.trim().length}/{SENTENCE_LIMIT}
            </span>
          </div>
          <div id="answer-feedback" aria-live="polite">
            {error ? (
              <p className="tl-error" role="alert">
                {error}
              </p>
            ) : null}
            {notice ? <p className="tl-notice">{notice}</p> : null}
          </div>
          <div className="tl-actions">
            <Action onClick={record} icon="✓">
              Record completion
            </Action>
            <Action
              onClick={() => {
                skipWord(word.id);
                goTo(index + 1);
              }}
              variant="outline"
              icon="→"
            >
              Skip word
            </Action>
          </div>
          <div className="tl-pager">
            <Action onClick={() => goTo(index - 1)} variant="quiet" disabled={index === 0} icon="←">
              Previous
            </Action>
            <Action onClick={() => goTo(index + 1)} variant="quiet" icon="→">
              {last ? 'View summary' : 'Next word'}
            </Action>
          </div>
        </div>
      </div>
    </>
  );
}

function Summary({ lesson }: { lesson: Lesson }) {
  const { state } = useProgress();
  const level = levelForLesson(lesson);
  const stats = lessonStats(lesson.words, state);
  const next = nextLesson(lesson);
  return (
    <>
      <PageHead
        kicker="Full time · your session"
        title="Every step counts."
        lede="A record of what you tried, not a judgment of your English. A skipped word stays different from a recorded one."
      />
      <div className="tl-stats">
        <div>
          <strong>
            {stats.completed}
            <small> / {stats.total}</small>
          </strong>
          <span>words recorded</span>
        </div>
        <div>
          <strong>{stats.skipped}</strong>
          <span>words skipped</span>
        </div>
        <div>
          <strong>{stats.percent}%</strong>
          <span>of this lesson, not a score</span>
        </div>
      </div>
      <section className="tl-panel">
        <h2>The final lineup.</h2>
        <WordRows words={lesson.words} />
      </section>
      <div className="tl-actions">
        {next ? (
          <Btn to={`/learn/${next.id}`}>Next lesson: {next.title}</Btn>
        ) : (
          <Btn to={`/levels/${level.id}`}>Back to level {level.number}</Btn>
        )}
        <Btn to={`/learn/${lesson.id}`} variant="outline">
          Practice again
        </Btn>
        <Btn to="/dashboard" variant="quiet">
          Dashboard
        </Btn>
      </div>
      <p className="tl-note">
        Recording the same word again does not add to the count. Refreshing the page clears this session.
      </p>
    </>
  );
}

function Dashboard() {
  const { state } = useProgress();
  const overall = lessonStats(
    allLessons.flatMap((lesson) => lesson.words),
    state,
  );
  return (
    <>
      <PageHead
        kicker="Your touchline"
        title="Keep the momentum."
        lede="Your current session across all three levels. Refreshing the page clears this progress."
      />
      <div className="tl-stats">
        <div>
          <strong>
            {overall.completed}
            <small> / {overall.total}</small>
          </strong>
          <span>words recorded</span>
        </div>
        <div>
          <strong>{overall.skipped}</strong>
          <span>words skipped</span>
        </div>
        <div>
          <strong>{overall.percent}%</strong>
          <span>of the course, not a score</span>
        </div>
      </div>

      <div className="tl-actions">
        <Btn to="/learn/match-basics">
          {overall.completed > 0 ? 'Continue where you left off' : 'Start level 1'}
        </Btn>
        <Btn to="/levels" variant="outline">
          See all levels
        </Btn>
      </div>

      <section className="tl-panel">
        <h2>By level.</h2>
        <ul className="tl-levelrows">
          {levels.map((level) => {
            const words = levelWords(level);
            const stats = lessonStats(words, state);
            return (
              <li key={level.id}>
                <div className="tl-levelrows__top">
                  <span className="tl-levelrows__num">{level.number}</span>
                  <Link to={`/levels/${level.id}`}>{level.title}</Link>
                  <span className="tl-levelrows__count">
                    {stats.completed} of {stats.total}
                  </span>
                </div>
                <Meter
                  value={stats.completed}
                  total={stats.total}
                  label={`${level.title}: ${stats.completed} of ${stats.total} words recorded`}
                />
              </li>
            );
          })}
        </ul>
      </section>

      <section className="tl-panel">
        <h2>The word-by-word view.</h2>
        {levels.map((level) => (
          <details className="tl-disclosure" key={level.id}>
            <summary>
              Level {level.number} · {level.title}
            </summary>
            <WordRows words={levelWords(level)} />
          </details>
        ))}
      </section>

      <Link className="tl-textlink" to="/progress">
        Manage session progress ↗
      </Link>
    </>
  );
}

function ProgressPage() {
  const { state, reset } = useProgress();
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState('');
  const overall = lessonStats(
    allLessons.flatMap((lesson) => lesson.words),
    state,
  );
  return (
    <>
      <PageHead
        kicker="Session control"
        title="A clean slate, on your terms."
        lede="Only the IDs of recorded and skipped words are kept in temporary page memory. No sentences and no names are stored by this demo."
      />
      <div className="tl-stats">
        <div>
          <strong>
            {overall.completed}
            <small> / {overall.total}</small>
          </strong>
          <span>words recorded</span>
        </div>
        <div>
          <strong>{overall.skipped}</strong>
          <span>words skipped</span>
        </div>
        <div>
          <strong>{overall.percent}%</strong>
          <span>of the course, not a score</span>
        </div>
      </div>
      <div className="tl-grid2">
        <section className="tl-panel">
          <h2>Your word states.</h2>
          <WordRows words={allLessons.flatMap((lesson) => lesson.words)} />
        </section>
        <section className="tl-panel">
          <h3>Nothing follows you home.</h3>
          <p>
            Progress stays while you move between pages. Refreshing or closing the page resets it. There
            is no account, database or local storage for lesson progress.
          </p>
          <p>
            Leaving a lesson resets its current word position, but the words you recorded stay recorded
            for the rest of the session.
          </p>
          {confirming ? (
            <div className="tl-confirm">
              <h4>Clear all session progress?</h4>
              <p>This cannot be undone. It clears every recorded and skipped word.</p>
              <div className="tl-actions">
                <Action
                  onClick={() => {
                    reset();
                    setConfirming(false);
                    setNotice('Session progress cleared.');
                  }}
                >
                  Yes, clear progress
                </Action>
                <Action onClick={() => setConfirming(false)} variant="outline">
                  Cancel
                </Action>
              </div>
            </div>
          ) : (
            <Action onClick={() => setConfirming(true)} variant="outline">
              Reset progress
            </Action>
          )}
          {notice ? <p className="tl-notice">{notice}</p> : null}
        </section>
      </div>
    </>
  );
}

function Help() {
  return (
    <>
      <PageHead
        kicker="The small print, in plain English"
        title="Honest from the first whistle."
        lede="What this early demo can do, what it cannot do, and where your practice goes."
      />
      <div className="tl-grid2">
        <section className="tl-panel">
          <h2>What works.</h2>
          <ul className="tl-bullets">
            <li>Three levels, six lessons and twenty-four football words.</li>
            <li>A definition, an example and a usage note for every word.</li>
            <li>Recording a non-empty sentence of up to 500 characters as a completed step.</li>
            <li>Completion and skipping kept as separate states.</li>
            <li>A dashboard by level, a lesson summary and an explicit reset.</li>
          </ul>
        </section>
        <section className="tl-panel">
          <h2>What's not here.</h2>
          <ul className="tl-bullets">
            <li>No grammar or spelling correction.</li>
            <li>No level test, placement test, certificate or learning-outcome claim.</li>
            <li>No audio, video, AI tutor or teacher tools.</li>
            <li>No account, subscription or payment.</li>
            <li>No permanent lesson-progress storage.</li>
          </ul>
        </section>
        <section className="tl-panel">
          <h2>What a level means.</h2>
          <p>
            A level is a stage of the course: which words belong together and in what order they make
            sense. It is not a test result, a CEFR grade or a claim about your English level.
          </p>
          <p>
            Nothing is locked. You can open level 3 on your first visit, and the dashboard counts words
            rather than levels.
          </p>
        </section>
        <section className="tl-panel">
          <h2>Your practice stays temporary.</h2>
          <p>
            Only word IDs are held in React state. Sentences are cleared after recording or changing
            words, and the lesson never sends them anywhere.
          </p>
          <p>
            This page is on a link anyone can open, and the host handles access. These lesson-memory
            statements are about the demo, not a promise about the hosting platform.
          </p>
        </section>
        <section className="tl-panel">
          <h2>Still a draft.</h2>
          <p>
            Definitions, examples and usage notes need a qualified teacher's review before real teaching.
            This is an introductory prototype, not a tested curriculum.
          </p>
          <Btn to="/progress" variant="outline" size="sm">
            Manage your session
          </Btn>
        </section>
      </div>
    </>
  );
}

function SourcePage() {
  return (
    <>
      <PageHead
        kicker="The code"
        title="Read it. Change it. Make it yours."
        lede="Two sets of files: the Vite project you can run on your own machine, and the code this site runs. Open a file to read it, then copy its exact text. The README is in Egyptian Arabic and explains the code in the order to read it."
      />
      <section className="tl-panel">
        <h2>The standalone Vite project</h2>
        <p>
          This is the project you run on your own machine with npm. The README covers the commands and
          the files.
        </p>
        <SourceList files={standalone} />
      </section>
      <section className="tl-panel">
        <h2>This preview's code</h2>
        <p>
          The code behind this public site. Read this one to see how the levels,
          lessons and words are stored.
        </p>
        <SourceList files={preview} />
      </section>
    </>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="tl-btn tl-btn--quiet tl-copy"
      onClick={() => {
        void navigator.clipboard.writeText(text).then(
          () => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          },
          () => setCopied(false),
        );
      }}
    >
      <span className="tl-btn__text">{copied ? 'Copied' : label}</span>
    </button>
  );
}

function SourceList({ files }: { files: SourceFile[] }) {
  return (
    <div className="tl-sources">
      {files.map((file) => (
        <details className="tl-source" key={file.name}>
          <summary>{file.name}</summary>
          <CopyButton text={file.text} label="Copy file" />
          <pre dir="ltr">{file.text}</pre>
        </details>
      ))}
    </div>
  );
}

function Missing() {
  return (
    <>
      <PageHead
        kicker="Out of play"
        title="That page isn't on the pitch."
        lede="This route is not part of the demo. There is no hidden lesson behind it."
      />
      <Btn to="/">Back to the start</Btn>
    </>
  );
}

/* ---------------------------------------------------------------- shell */

function Site({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="tl">
      <a className="tl-skip" href="#main">
        Skip to content
      </a>
      <header className="tl-header">
        <Link className="tl-brand" to="/">
          TOUCH<span>LINE</span>
          <sup>EN</sup>
        </Link>
        <button
          className="tl-menu"
          type="button"
          aria-expanded={open}
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? '✕' : '☰'}
        </button>
        <nav className={open ? 'tl-nav is-open' : 'tl-nav'} aria-label="Main navigation" onClick={() => setOpen(false)}>
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/levels">Levels</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/help">The small print</NavLink>
          <NavLink to="/source">Code</NavLink>
        </nav>
        <Link className="tl-header-cta" to="/learn/match-basics">
          Let's play <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <main className="tl-main" id="main">
        {children}
      </main>
      <footer className="tl-footer">
        <div>
          <strong>TOUCHLINE EN</strong>
          <p>English through the game you know.</p>
        </div>
        <div className="tl-footer__links">
          <Link to="/levels">Levels</Link>
          <Link to="/progress">Session controls</Link>
          <Link to="/help">Demo &amp; privacy</Link>
          <Link to="/source">Code &amp; guide</Link>
        </div>
        <p className="tl-footer__note">Draft learning demo. No grading. Progress resets on refresh.</p>
      </footer>
    </div>
  );
}

function Pages() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/levels" element={<LevelsPage />} />
      {levels.map((level) => (
        <Route key={level.id} path={`/levels/${level.id}`} element={<LevelPage level={level} />} />
      ))}
      {allLessons.map((lesson) => (
        <Route key={`learn-${lesson.id}`} path={`/learn/${lesson.id}`} element={<Practice lesson={lesson} />} />
      ))}
      {allLessons.map((lesson) => (
        <Route key={`summary-${lesson.id}`} path={`/summary/${lesson.id}`} element={<Summary lesson={lesson} />} />
      ))}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/progress" element={<ProgressPage />} />
      <Route path="/help" element={<Help />} />
      <Route path="/source" element={<SourcePage />} />
      <Route path="*" element={<Missing />} />
    </Routes>
  );
}

export function App() {
  return (
    <ProgressProvider>
      <Site>
        <Pages />
      </Site>
    </ProgressProvider>
  );
}
