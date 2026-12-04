import { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import sourceFiles from './standalone-source.json';
import { fields, type Field } from './data/fields';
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
  rankFor,
  ranks,
  useProgress,
  validateSentence,
} from './state/progress';
import {
  DEMO_PASSWORD,
  DEMO_USERNAME,
  ThemeProvider,
  pickLine,
  readAuth,
  readHobby,
  themes,
  useTheme,
  writeAuth,
  type ThemeId,
} from './state/theme';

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
        <rect x="10" y="10" width="300" height="400" rx="24" />
        <circle cx="160" cy="210" r="120" />
        <circle cx="160" cy="210" r="72" />
        <circle cx="160" cy="210" r="3" />
        <line x1="10" y1="210" x2="40" y2="210" />
        <line x1="280" y1="210" x2="310" y2="210" />
        <line x1="160" y1="10" x2="160" y2="40" />
        <line x1="160" y1="380" x2="160" y2="410" />
      </svg>
      <span className="tl-board__tag">Your starting three</span>
      <span className="tl-orb tl-orb--one">read</span>
      <span className="tl-orb tl-orb--two">write</span>
      <span className="tl-orb tl-orb--three">record</span>
      <span className="tl-board__foot">Small steps. Real practice.</span>
    </div>
  );
}

function FieldArt() {
  return (
    <div className="tl-fields-art">
      <span className="tl-fields-art__tag">Six fields · one method</span>
      <ul className="tl-fields-art__list">
        {fields.map((field) => (
          <li key={field.id} className={cx(field.pack && 'is-live', field.nextUp && 'is-next')}>
            <span>{field.name.replace(' English', '')}</span>
            <em>{field.pack ? 'Live' : field.nextUp ? 'Next' : 'Planned'}</em>
          </li>
        ))}
      </ul>
      <span className="tl-fields-art__foot">Read a word. Write one sentence. Move on.</span>
    </div>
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
  const [chosenId, setChosenId] = useState<string | null>(null);
  useEffect(() => {
    setChosenId(readStore<string>(FIELD_KEY));
  }, []);
  const chosen = chosenId ? fields.find((field) => field.id === chosenId) : undefined;
  const overall = lessonStats(
    allLessons.flatMap((lesson) => lesson.words),
    state,
  );
  return (
    <>
      <section className="tl-hero">
        <div className="tl-hero__copy">
          <Eyebrow>English for your field · A1 to C1</Eyebrow>
          <h1>
            Your field.
            <br />
            <em>Your words.</em>
          </h1>
          <p className="tl-lede">
            Touchline teaches the English of the field you work or play in, from zero to C1, with a teacher for
            each field and a plan you can read before you commit. One pack is live today, the first thirty
            general A1 words come next, and the other fields are planned and taking names.
          </p>
          <div className="tl-actions">
            <Btn to="/fields">Choose your field</Btn>
            <Btn to="/levels" variant="outline">
              See the live pack
            </Btn>
          </div>
          <dl className="tl-facts">
            <div>
              <dt>Fields</dt>
              <dd>06</dd>
            </div>
            <div>
              <dt>Starting tracks</dt>
              <dd>02</dd>
            </div>
            <div>
              <dt>Words live</dt>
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
        <FieldArt />
      </section>

      {chosen ? (
        <div className="tl-resume">
          <p>
            You picked <strong>{chosen.name}</strong> last time.
          </p>
          <Link to={`/fields/${chosen.id}`}>Continue ↗</Link>
        </div>
      ) : null}

      <div className="tl-ticker" aria-hidden="true">
        <span>Read the word</span>
        <span>Write the sentence</span>
        <span>Keep moving</span>
        <span>Any field</span>
      </div>

      <section className="tl-section">
        <div className="tl-section__head">
          <div>
            <Eyebrow>The way in</Eyebrow>
            <h2>Four steps, field to plan.</h2>
          </div>
          <p>Choose a field, meet its instructors, read the plan, reserve a place. No card at any step.</p>
        </div>
        <ol className="tl-journey">
          <li>
            <span>01</span>
            <h3>Choose your field</h3>
            <p>Football, medicine, engineering, tech, tourism or general English.</p>
            <Link to="/fields">Open the fields ↗</Link>
          </li>
          <li>
            <span>02</span>
            <h3>Meet the instructors</h3>
            <p>Each field has its own teachers. The profiles you see now are demo placeholders.</p>
          </li>
          <li>
            <span>03</span>
            <h3>See the plan</h3>
            <p>Levels, lessons, words and weeks, with the outcome written out in plain words.</p>
          </li>
          <li>
            <span>04</span>
            <h3>Reserve a place</h3>
            <p>Your name and how to reach you. Nothing is charged and no card is asked for.</p>
          </li>
        </ol>
      </section>

      <section className="tl-section">
        <div className="tl-section__head">
          <div>
            <Eyebrow>The fields</Eyebrow>
            <h2>Six ways in. Pick the one you need.</h2>
          </div>
          <p>Every field has its own words, its own instructors and its own plan. None of them is a test.</p>
        </div>
        <div className="tl-fieldgrid">
          {fields.map((field) => (
            <FieldCard key={field.id} field={field} />
          ))}
        </div>
        <p className="tl-note">
          <Link to="/fields">Open the fields page for the full list and the two-question finder ↗</Link>
        </p>
      </section>

      <section className="tl-section">
        <div className="tl-section__head">
          <div>
            <Eyebrow>Live today</Eyebrow>
            <h2>The first pack, built end to end.</h2>
          </div>
          <p>Three levels, six lessons, twenty-four words. It is the shape every other field follows.</p>
        </div>
        <div className="tl-live">
          <PitchArt />
          <div className="tl-live__body">
            <p>
              Everyday words for one field, taught the same way every pack will be taught. Read a word, write one
              sentence, move on. Nothing is graded, and nothing is a test.
            </p>
            <ul className="tl-live__list">
              <li>Twenty-four words across six short sessions.</li>
              <li>Read a word, write one sentence, move on.</li>
              <li>No audio, no tutor, no grading. Progress stays on your device.</li>
            </ul>
            <div className="tl-actions">
              <Btn to="/levels">Open the pack</Btn>
            </div>
          </div>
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
            ['Read the word', 'A plain-English definition, an example from your field and a short usage note.'],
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
          test or AI tutor. Your progress is saved in this browser only, and the completion certificate is a demo, not an accredited qualification.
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
  const { theme } = useTheme();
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
      setError(`${pickLine(theme.wrong)} — ${problem}`);
      setNotice('');
      return;
    }
    setError('');
    setNotice(
      state.completedIds.includes(word.id)
        ? 'Already recorded in this session. The count has not changed.'
        : `${pickLine(theme.right)} — Recorded. This counts the word. It does not check your English.`,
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
        Recording the same word again does not add to the count. Progress is saved in this browser only.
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
        lede="Your progress across all three levels, saved in this browser only."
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

      <Link className="tl-textlink" to="/profile">
        See your profile and rank ↗
      </Link>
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
        lede="Only the IDs of recorded and skipped words are saved, in this browser. No sentences are stored. A name is saved only if you add one on your profile."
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
            Progress is saved in this browser's local storage, so it survives a refresh. It is not sent to any
            server and there is no account. Another device or browser starts empty.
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
            <li>No level test, placement test or learning-outcome claim. The completion certificate is a demo, not accredited and not CEFR-certified.</li>
            <li>No audio, video, AI tutor or teacher tools.</li>
            <li>No subscription or payment. The sign-in is a static demo account, not a real account.</li>
            <li>Progress is saved only in your own browser. There is no account and no server.</li>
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

function LoginPage() {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (user.trim().toLowerCase() === DEMO_USERNAME && pass === DEMO_PASSWORD) {
      writeAuth(true);
      navigate(readHobby() ? (from ?? '/') : '/hobby', { replace: true });
    } else {
      setError('Not those. This demo has one account: demo / touchline.');
    }
  }

  return (
    <section className="tl-auth">
      <div className="tl-auth__card">
        <Eyebrow>Demo sign-in</Eyebrow>
        <h1>One account, for the preview.</h1>
        <p className="tl-lede">
          This sign-in only opens the demo pages on this device. It is not a real account: nothing is
          checked anywhere else and nothing you type leaves the browser.
        </p>
        <form className="tl-form" onSubmit={submit}>
          <label>
            <span>Username</span>
            <input
              value={user}
              autoComplete="username"
              onChange={(event) => setUser(event.target.value)}
            />
          </label>
          <label>
            <span>Password</span>
            <input
              type="password"
              value={pass}
              autoComplete="current-password"
              onChange={(event) => setPass(event.target.value)}
            />
          </label>
          {error ? (
            <p className="tl-error" role="alert">
              {error}
            </p>
          ) : null}
          <button className="tl-btn tl-btn--primary" type="submit">
            <span className="tl-btn__text">Sign in</span>
            <span className="tl-btn__icon" aria-hidden="true">↗</span>
          </button>
        </form>
        <p className="tl-auth__demo">
          Demo account, visible here on purpose for the preview: <strong>demo</strong> /{' '}
          <strong>touchline</strong>
        </p>
      </div>
    </section>
  );
}

function HobbyPage() {
  const { theme, choose } = useTheme();
  const navigate = useNavigate();
  const options: ThemeId[] = ['football', 'cooking', 'music'];
  return (
    <>
      <PageHead
        kicker="Pick your field"
        title="Pick a field, get its look."
        lede="Each field has its own look, stage names and encouragement lines. Football has its full word pack today. Cooking and Music packs are next. You can change field any time."
      />
      <div className="tl-hobbygrid">
        {options.map((id) => {
          const option = themes[id];
          const current = theme.id === id;
          return (
            <button
              key={id}
              type="button"
              className={cx('tl-hobbycard', current && 'is-on')}
              onClick={() => {
                choose(id);
                navigate('/');
              }}
            >
              <span className="tl-hobbycard__swatches" aria-hidden="true">
                {option.swatches.map((color) => (
                  <i key={color} style={{ background: color }} />
                ))}
              </span>
              <strong>{option.name}</strong>
              <span>{option.blurb}</span>
              <em>
                {option.stageNames[0]} → {option.stageNames[3]}
              </em>
              {current ? <span className="tl-hobbycard__tag">Current</span> : null}
            </button>
          );
        })}
      </div>
      <p className="tl-note">
        Saved in this browser only. Only Football has its own word pack so far, the other fields use
        it until theirs are written.
      </p>
    </>
  );
}

function RequireAuth({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  if (!readAuth()) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

function RequireHobby({ children }: { children: React.ReactNode }) {
  if (!readHobby()) return <Navigate to="/hobby" replace />;
  return <>{children}</>;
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

/* ------------------------------------------------------------- fields flow */

function initialsOf(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .replace('.', '')
    .slice(0, 2)
    .toUpperCase();
}

function FieldCard({ field }: { field: Field }) {
  return (
    <Link className="tl-fieldcard" to={`/fields/${field.id}`}>
      <span className="tl-fieldcard__top">
        <span className="tl-fieldcard__name">{field.name}</span>
        {field.pack ? (
          <span className="tl-badge tl-badge--live">{field.pack}</span>
        ) : field.nextUp ? (
          <span className="tl-badge tl-badge--next">Starts next · A1</span>
        ) : (
          <span className="tl-badge">Plan ready</span>
        )}
      </span>
      <span className="tl-fieldcard__tag">{field.tagline}</span>
      <span className="tl-fieldcard__meta">
        {field.plan.levels} levels · {field.plan.lessons} lessons · {field.plan.words} words
      </span>
      <span className="tl-fieldcard__go" aria-hidden="true">↗</span>
    </Link>
  );
}

function FieldsPage() {
  return (
    <>
      <PageHead
        kicker="Step 1 of 4 · Choose your field"
        title="What do you need English for?"
        lede="Pick the field you work or play in. Every field has its own words, its own instructors and its own plan."
      />
      <StepRail current={1} />
      <section className="tl-section">
        <div className="tl-fieldgrid">
          {fields.map((field) => (
            <FieldCard key={field.id} field={field} />
          ))}
        </div>
        <p className="tl-note">
          Two tracks start first: Football English, which is built, and the first 30 general A1 words, coming
          next. The other four fields are planned and taking names.
        </p>
      </section>
      <section className="tl-section tl-section--finder">
        <FieldFinder />
      </section>
    </>
  );
}

function FieldPage({ field }: { field: Field }) {
  useEffect(() => {
    writeStore(FIELD_KEY, field.id);
  }, [field.id]);

  return (
    <>
      <PageHead kicker={`Your field · ${field.name}`} title={field.tagline} lede={field.blurb} />

      <StepRail current={2} fieldId={field.id} />

      <section className="tl-samples">
        <Eyebrow>Three words from this pack</Eyebrow>
        <ul className="tl-chips">
          {field.samples.map((word) => (
            <li key={word}>{word}</li>
          ))}
        </ul>
      </section>

      <section className="tl-section">
        <div className="tl-section__head">
          <div>
            <Eyebrow>Step 2 of 4 · Your instructors</Eyebrow>
            <h2>Who teaches {field.name}.</h2>
          </div>
          <p>Every field has its own instructors, and they teach the words of that field only.</p>
        </div>
        <div className="tl-grid2">
          {field.instructors.map((instructor) => (
            <article className="tl-instructor" key={instructor.id}>
              <div className="tl-instructor__top">
                <span className="tl-instructor__avatar" aria-hidden="true">
                  {initialsOf(instructor.name)}
                </span>
                <div className="tl-instructor__id">
                  <h3>{instructor.name}</h3>
                  <p className="tl-instructor__role">{instructor.role}</p>
                </div>
                <span className="tl-badge">Demo profile</span>
              </div>
              <p>{instructor.bio}</p>
              <ul className="tl-chips">
                {instructor.focus.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <p className="tl-note">
          These two are placeholder profiles for the demo. Before anyone pays, they are replaced with real
          teachers who have agreed to teach this field, with their own words on the page.
        </p>
      </section>

      <section className="tl-section" id="plan">
        <div className="tl-section__head">
          <div>
            <Eyebrow>Step 3 of 4 · Your plan</Eyebrow>
            <h2>
              {field.plan.levels} levels, about {field.plan.weeks} weeks.
            </h2>
          </div>
          <p>{field.plan.outcome}</p>
        </div>
        <dl className="tl-facts">
          <div>
            <dt>Levels</dt>
            <dd>{String(field.plan.levels).padStart(2, '0')}</dd>
          </div>
          <div>
            <dt>Lessons</dt>
            <dd>{String(field.plan.lessons).padStart(2, '0')}</dd>
          </div>
          <div>
            <dt>Words</dt>
            <dd>{field.plan.words}</dd>
          </div>
          <div>
            <dt>Weeks</dt>
            <dd>{field.plan.weeks}</dd>
          </div>
        </dl>
        <ol className="tl-steps">
          {field.plan.steps.map((step, index) => (
            <li key={step}>
              <span>{String(index + 1).padStart(2, '0')}</span>
              <p>{step}</p>
            </li>
          ))}
        </ol>
        <div className="tl-actions">
          {field.pack ? (
            <Btn to="/levels">Start level 1 now</Btn>
          ) : (
            <Btn to={`/subscribe/${field.id}`}>Reserve a place</Btn>
          )}
          <Btn to="/fields" variant="outline">
            Pick another field
          </Btn>
        </div>
      </section>

      <section className="tl-honest">
        <Eyebrow>Step 4 of 4 · Subscribe</Eyebrow>
        <h2>Reserve a place in {field.name}.</h2>
        <p>
          Nothing is charged on this page and no card is asked for. Reserving puts you on the list for this
          field, and you hear from us when the pack opens.
        </p>
        <Btn to={`/subscribe/${field.id}`}>Reserve my place ↗</Btn>
      </section>
    </>
  );
}

function SubscribePage({ field }: { field: Field }) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [start, setStart] = useState('From zero');
  const [done, setDone] = useState(false);

  useEffect(() => {
    const stored = readStore<StoredReservation>(RESERVE_KEY);
    if (stored && stored.field === field.id) {
      setName(stored.name);
      setContact(stored.contact);
      setStart(stored.start);
      setDone(true);
    }
  }, [field.id]);

  const ready = name.trim().length > 0 && contact.trim().length > 0;

  return (
    <>
      <PageHead
        kicker="Step 4 of 4 · Reserve a place"
        title={`Join ${field.name}`}
        lede="No payment and no card. Tell us who you are, and we come back to you when your field opens."
      />
      <StepRail current={4} fieldId={field.id} />
      {done ? (
        <section className="tl-section">
          <div className="tl-panel">
            <h2>You're on the list, {name.trim().split(' ')[0]}.</h2>
            <p>
              We saved your place in {field.name}, {startPhrase(start)}. Nothing was charged and nothing is
              subscribed.
            </p>
            <dl className="tl-summary">
              <div>
                <dt>Field</dt>
                <dd>{field.name}</dd>
              </div>
              <div>
                <dt>Name</dt>
                <dd>{name.trim()}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>{contact.trim()}</dd>
              </div>
            </dl>
            <p className="tl-note">
              This demo keeps the reservation in this browser only: nothing is sent anywhere, and opening the
              site on another device starts empty.
            </p>
            <div className="tl-actions">
              <Btn to="/fields" variant="outline">
                Back to the fields
              </Btn>
              <button className="tl-btn tl-btn--quiet" type="button" onClick={() => setDone(false)}>
                <span className="tl-btn__text">Edit my details</span>
              </button>
            </div>
          </div>
        </section>
      ) : (
        <section className="tl-section">
          <form
            className="tl-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (!ready) return;
              writeStore(RESERVE_KEY, {
                field: field.id,
                name: name.trim(),
                contact: contact.trim(),
                start,
              });
              setDone(true);
            }}
          >
            <label>
              Your name
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Seif"
                autoComplete="name"
              />
            </label>
            <label>
              Email or WhatsApp
              <input
                type="text"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
            </label>
            <label>
              Where are you starting?
              <select value={start} onChange={(event) => setStart(event.target.value)}>
                <option>From zero</option>
                <option>I know some words</option>
                <option>I can hold a conversation</option>
              </select>
            </label>
            <button className="tl-btn tl-btn--primary" type="submit" disabled={!ready}>
              <span className="tl-btn__text">Reserve my place</span>
              <span className="tl-btn__icon" aria-hidden="true">↗</span>
            </button>
            <p className="tl-note">
              No card, no charge, and nothing is sent to a server. The reservation stays in this browser so a
              refresh keeps it.
            </p>
          </form>
        </section>
      )}
    </>
  );
}

/* --------------------------------------------------- journey: rail, finder */

const FIELD_KEY = 'tl-field';
const RESERVE_KEY = 'tl-reserve';

type StoredReservation = { field: string; name: string; contact: string; start: string };

function readStore<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStore(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be blocked; the rest of the flow still works */
  }
}

function startPhrase(level: string) {
  if (level === 'From zero') return 'starting from zero';
  if (level === 'I know some words') return 'with some words already';
  if (level === 'I can hold a conversation') return 'able to hold a conversation';
  return level.toLowerCase();
}

function StepRail({ current, fieldId }: { current: number; fieldId?: string }) {
  const steps = [
    { n: 1, label: 'Field', to: '/fields' },
    { n: 2, label: 'Instructors', to: fieldId ? `/fields/${fieldId}` : '/fields' },
    { n: 3, label: 'Plan', to: fieldId ? `/fields/${fieldId}#plan` : '/fields' },
    { n: 4, label: 'Reserve', to: fieldId ? `/subscribe/${fieldId}` : '/fields' },
  ];
  return (
    <nav className="tl-rail" aria-label="Journey progress">
      {steps.map((step) => (
        <Link
          key={step.n}
          to={step.to}
          className={cx(
            'tl-rail__step',
            step.n === current && 'is-current',
            step.n < current && 'is-done',
          )}
          aria-current={step.n === current ? 'step' : undefined}
        >
          <span>{String(step.n).padStart(2, '0')}</span>
          {step.label}
        </Link>
      ))}
    </nav>
  );
}

const finderFields = [
  { label: 'On the pitch', field: 'football' },
  { label: 'With patients', field: 'medicine' },
  { label: 'On site, with drawings', field: 'engineering' },
  { label: 'In code, tickets, reviews', field: 'tech' },
  { label: 'With guests and visitors', field: 'tourism' },
  { label: 'Everyday life, no field yet', field: 'general' },
];

const finderLevels = ['From zero', 'I know some words', 'I can hold a conversation'];

function FieldFinder() {
  const [pickedField, setPickedField] = useState<string | null>(null);
  const [pickedLevel, setPickedLevel] = useState<string | null>(null);
  const field = pickedField ? fields.find((item) => item.id === pickedField) : undefined;

  return (
    <div className="tl-finder">
      <div className="tl-finder__head">
        <Eyebrow>Not sure? Two questions</Eyebrow>
        <h3>Find your start in ten seconds.</h3>
      </div>
      <div className="tl-finder__block">
        <p className="tl-finder__q">Where will you use English most?</p>
        <div className="tl-finder__opts">
          {finderFields.map((option) => (
            <button
              key={option.field}
              type="button"
              className={cx('tl-chipbtn', pickedField === option.field && 'is-on')}
              onClick={() => setPickedField(option.field)}
              aria-pressed={pickedField === option.field}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <div className="tl-finder__block">
        <p className="tl-finder__q">How much English do you have now?</p>
        <div className="tl-finder__opts">
          {finderLevels.map((level) => (
            <button
              key={level}
              type="button"
              className={cx('tl-chipbtn', pickedLevel === level && 'is-on')}
              onClick={() => setPickedLevel(level)}
              aria-pressed={pickedLevel === level}
            >
              {level}
            </button>
          ))}
        </div>
      </div>
      {field ? (
        <div className="tl-finder__result">
          <p className="tl-finder__lead">{field.name} is your start.</p>
          <p>
            {field.plan.levels} levels · about {field.plan.weeks} weeks · {field.plan.words} words
            {pickedLevel ? ` · ${startPhrase(pickedLevel)}` : ''}
          </p>
          <Btn to={`/fields/${field.id}`} size="sm">
            Open {field.name}
          </Btn>
        </div>
      ) : (
        <p className="tl-finder__hint">Pick one answer above and your field shows up here.</p>
      )}
    </div>
  );
}

/* ------------------------------------------------------- profile, rank, demo certificate */

const PROFILE_KEY = 'tl-profile';
type StoredProfile = { name: string };

function Certificate({ level, name }: { level: Level; name: string }) {
  return (
    <article className="tl-cert" aria-label={`Demo completion certificate, level ${level.number}`}>
      <p className="tl-cert__demo">DEMO · NOT ACCREDITED · NOT A QUALIFICATION</p>
      <p className="tl-cert__kicker">Touchline EN completion certificate</p>
      <h3>{name || 'Your name here'}</h3>
      <p>
        recorded every word of <strong>Level {level.number} · {level.title}</strong> in the Touchline demo course.
      </p>
      <p className="tl-cert__fine">
        Issued by Touchline EN as a learning demo. Not accredited, not CEFR-certified, not an exam result, and no
        certificate number or signature is issued.
      </p>
    </article>
  );
}

function ProfilePage() {
  const { state } = useProgress();
  const saved = readStore<StoredProfile>(PROFILE_KEY);
  const [name, setName] = useState(saved?.name ?? '');
  const [draft, setDraft] = useState(saved?.name ?? '');
  const [openCert, setOpenCert] = useState<string | null>(null);
  const overall = lessonStats(
    allLessons.flatMap((lesson) => lesson.words),
    state,
  );
  const { current, next, toNext } = rankFor(overall.completed);
  const { theme } = useTheme();
  const stageName = (rank: (typeof ranks)[number]) => theme.stageNames[ranks.indexOf(rank)] ?? rank.name;
  const fieldId = readStore<string>('tl-field');
  const field = fields.find((f) => f.id === fieldId);
  const cleanName = draft.trim().slice(0, 40);
  return (
    <>
      <PageHead
        kicker="Your profile"
        title="Your touchline."
        lede="A rank that grows as you record words, and a demo certificate for each finished level. Everything stays in this browser."
      />
      <section className="tl-panel tl-profile">
        <div className="tl-profile__badge" aria-hidden="true">
          {initialsOf(name || 'You')}
        </div>
        <div className="tl-profile__body">
          <p className="tl-eyebrow">Current rank</p>
          <h2>{stageName(current)}</h2>
          <p>{current.note}</p>
          {field ? <p className="tl-note">Chosen field: {field.name}</p> : null}
        </div>
      </section>
      <section className="tl-panel">
        <h2>Rank ladder.</h2>
        <Meter
          value={overall.completed}
          total={ranks[ranks.length - 1].min}
          label={`${overall.completed} of ${ranks[ranks.length - 1].min} words recorded`}
        />
        <p className="tl-note">
          {next
            ? `${toNext} more ${toNext === 1 ? 'word' : 'words'} recorded to reach ${stageName(next)}.`
            : 'Top rank reached. Every demo word is recorded.'}
        </p>
        <ol className="tl-ladder">
          {ranks.map((rank) => (
            <li key={rank.id} className={cx(rank.id === current.id && 'is-current', overall.completed >= rank.min && 'is-done')}>
              <strong>{stageName(rank)}</strong>
              <span>{rank.min === 0 ? 'Start' : `${rank.min} words`}</span>
            </li>
          ))}
        </ol>
        <p className="tl-note">
          Rank counts words recorded here. It is not a score for your English and it is not compared with other
          learners.
        </p>
      </section>
      <section className="tl-panel">
        <h2>Name on your profile.</h2>
        <form
          className="tl-form"
          onSubmit={(event) => {
            event.preventDefault();
            setName(cleanName);
            writeStore(PROFILE_KEY, { name: cleanName });
          }}
        >
          <label>
            <span>First name or nickname (optional)</span>
            <input value={draft} maxLength={40} onChange={(event) => setDraft(event.target.value)} />
          </label>
          <button className="tl-btn tl-btn--outline" type="submit">
            <span className="tl-btn__text">Save name</span>
          </button>
        </form>
        <p className="tl-note">Saved in this browser only. Nothing is sent anywhere.</p>
      </section>
      <section className="tl-panel">
        <h2>Demo completion certificates.</h2>
        <p className="tl-note">
          These show that you recorded every word in a level of this demo. They are not accredited, not
          CEFR-certified and not a test result.
        </p>
        <ul className="tl-certlist">
          {levels.map((level) => {
            const stats = lessonStats(levelWords(level), state);
            const done = stats.total > 0 && stats.completed === stats.total;
            return (
              <li key={level.id}>
                <div className="tl-levelrows__top">
                  <span className="tl-levelrows__num">{level.number}</span>
                  <span>{level.title}</span>
                  <span className="tl-levelrows__count">
                    {stats.completed} of {stats.total}
                  </span>
                </div>
                {done ? (
                  <>
                    <button
                      type="button"
                      className="tl-btn tl-btn--outline"
                      aria-expanded={openCert === level.id}
                      onClick={() => setOpenCert(openCert === level.id ? null : level.id)}
                    >
                      <span className="tl-btn__text">{openCert === level.id ? 'Hide certificate' : 'View demo certificate'}</span>
                    </button>
                    {openCert === level.id ? (
                      <>
                        <Certificate level={level} name={name} />
                        <button type="button" className="tl-btn tl-btn--primary" onClick={() => window.print()}>
                          <span className="tl-btn__text">Print or save as PDF</span>
                        </button>
                      </>
                    ) : null}
                  </>
                ) : (
                  <p className="tl-note">Locked. Record all {stats.total} words in this level to unlock it.</p>
                )}
              </li>
            );
          })}
        </ul>
      </section>
      <div className="tl-actions">
        <Btn to="/dashboard" variant="outline">
          Dashboard
        </Btn>
        <Btn to="/progress" variant="quiet">
          Session controls
        </Btn>
      </div>
    </>
  );
}

const DECOR: Record<string, string[]> = {
  football: [
    'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 8.5l3 2.2-1.1 3.5h-3.8L9 10.7z M12 8.5V3.2 M15 10.7l5-1.6 M13.9 14.2l3.2 4.4 M10.1 14.2l-3.2 4.4 M9 10.7l-5-1.6',
    'M4 14a5 5 0 1 0 10 0a5 5 0 0 0-10 0z M13 11h8v3h-6 M9 9V6h3',
    'M6 21V3 M6 4l12 4-12 4 M3 21h6',
    'M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 0 1-8 0z',
    'M8 4h8v5a4 4 0 0 1-8 0z M8 6H5a3 3 0 0 0 3 4 M16 6h3a3 3 0 0 1-3 4 M12 13v4 M8 20h8 M9 17h6',
    'M12 5a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 13V9 M10 2h4 M12 2v3',
    'M3 5h18v14H3z M12 5v14 M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z M3 9h3v6H3z M18 9h3v6h-3z',
    'M3 20V6h18v14 M8 6v14 M12 6v14 M16 6v14 M3 11h18 M3 15h18',
    'M12 3l5 16H7z M4 21h16 M9.5 12h5',
    'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z',
    'M4 4h6v7l9 3a2 2 0 0 1 1 3v2H4z M4 18h16 M7 15v3 M11 15v3 M15 15v3',
    'M4 4l6 6 M10 4l-6 6 M14 14a3 3 0 1 0 6 0a3 3 0 0 0-6 0z M6 18h6',
    'M8 3l4 7 4-7 M12 10a5 5 0 1 0 0 10a5 5 0 0 0 0-10z M12 13v4',
    'M3 10v4h4l8 4V6L7 10z M18 9a4 4 0 0 1 0 6',
    'M4 8h14l-3-3 M20 16H6l3 3',
    'M8 3h8l1 5-2 13H9L7 8z',
    'M3 5h18v12H3z M9 21h6 M12 17v4 M8 11l3 3 5-5',
    'M5 21V6h14v15 M5 10h14',
    'M3 5h18v10H3z M8 19h8 M12 15v4 M12 8v4 M8 9v2 M16 9v2',
    'M4 8h16v8H4z M9 8v8 M15 8v8',
  ],
  cooking: [
    'M4 10h16v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z M2 12h2 M20 12h2 M5 10a7 3 0 0 1 14 0 M12 6V4',
    'M7 20v-6a4 4 0 1 1 2-7.5a4 4 0 0 1 6 0a4 4 0 1 1 2 7.5v6z M7 17h10',
    'M12 21v-6 M12 15C6 15 6 3 12 3s6 12 0 12 M12 15C9 12 9 6 12 3 M12 15c3-3 3-9 0-12',
    'M16 5c3 0 4 3 3 7-1.5 5-6 8-12 9 3-3 5-5 6-9 .5-3 1.5-7 3-7z M16 5l1-2',
    'M12 3a3.5 5 0 1 0 0 10a3.5 5 0 0 0 0-10z M12 13v8',
    'M6 3v7a2 2 0 0 0 4 0V3 M8 10v11 M17 21V3c-3 2-3 8 0 9',
    'M12 3c4 0 7 6 7 11a7 7 0 0 1-14 0c0-5 3-11 7-11z',
    'M12 6a8 7 0 1 0 0 14a8 7 0 0 0 0-14z M12 6c-1-2-3-3-5-2 M12 6c1-2 3-3 5-2 M12 6V3',
    'M5 8h11v9a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z M16 10h2a2 2 0 0 1 0 5h-2 M8 4c0 1 1 1 1 2 M12 4c0 1 1 1 1 2',
    'M3 11h14a7 7 0 0 1-7 7h0a7 7 0 0 1-7-7z M17 11l5-2',
    'M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z M12 4v16 M4 12h16 M6.3 6.3l11.4 11.4 M17.7 6.3L6.3 17.7',
    'M6 12h12l-2 9H8z M5 12a4 4 0 0 1 3-4 4 4 0 0 1 8 0 4 4 0 0 1 3 4z M12 4V3',
    'M12 3c0 3-5 5-5 11a5 5 0 0 0 10 0c0-6-5-8-5-11z M12 10v8',
    'M3 21l12-12 M15 9l5-5c1 3 0 7-4 8z',
    'M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z M8 11v.01',
    'M3 18V9l18-4v13z M9 12v.01 M15 14v.01 M7 15v.01',
    'M5 11c0-4 3-6 7-6s7 2 7 6v8H5z M9 10l1 3 M13 10l1 3',
    'M8 8h8l1 12H7z M9 4h6v4H9z M11 6v.01 M13 6v.01',
    'M8 3h8v6l3 3v9H5v-9l3-3z',
    'M5 20h12 M6 20c-1-6 0-9 5-9s6 3 5 9 M11 11V8 M9 8h4 M16 13h3a2 2 0 0 1 0 4h-2',
  ],
  music: [
    'M9 18V5l11-2v13 M9 18a3 3 0 1 1-6 0a3 3 0 0 1 6 0z M20 16a3 3 0 1 1-6 0a3 3 0 0 1 6 0z',
    'M4 15v-3a8 8 0 0 1 16 0v3 M4 14h4v6H4z M16 14h4v6h-4z',
    'M13.5 10.5L21 3 M18.5 3H21v2.5 M15 14a5 5 0 1 1-10 0a5 5 0 0 1 10 0z M12 14a2 2 0 1 1-4 0a2 2 0 0 1 4 0z',
    'M3 6h18v12H3z M8 6v12 M12 6v12 M16 6v12 M6 6v6 M10 6v6 M14 6v6 M18 6v6',
    'M9 18V6l10-2v12 M9 10l10-2 M9 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0z M19 16a2.5 2.5 0 1 1-5 0a2.5 2.5 0 0 1 5 0z',
    'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z',
    'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z M6 11a6 6 0 0 0 12 0 M12 17v4 M9 21h6',
    'M4 9c0-2 4-3 8-3s8 1 8 3-4 3-8 3-8-1-8-3z M4 9v7c0 2 4 3 8 3s8-1 8-3V9 M3 3l7 6 M21 3l-7 6',
    'M8 21l2-17h4l2 17z M12 17L16 7 M7 21h10',
    'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M10 8.5l6 3.5-6 3.5z',
    'M6 3v18 M12 3v18 M18 3v18 M4 8h4 M10 15h4 M16 6h4',
    'M3 6h18v12H3z M7 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4z M17 10a2 2 0 1 0 0 4a2 2 0 0 0 0-4z M8 17l2-3h4l2 3',
    'M3 7h18 M3 10h18 M3 13h18 M3 16h18 M9.5 16V6 M9.5 16a1.5 1.5 0 1 0-3 0a1.5 1.5 0 0 0 3 0z',
    'M2 12h2l2-6 3 12 3-9 2 5 2-3h6',
    'M6 3h12v18H6z M12 7v.01 M12 11a4 4 0 1 0 0 8a4 4 0 0 0 0-8z',
    'M3 8h18v12H3z M7 8l12-5 M14 14a2.5 2.5 0 1 0 0 .01 M7 13h3 M7 16h3',
    'M3 10h11l7-4v12l-7-4H3z M6 14v3',
    'M8 3v8a4 4 0 0 0 8 0V3 M12 15v6',
    'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z M6 9.5v.01 M18 9.5v.01 M7 17v.01 M17 17v.01',
    'M8 3a3.5 4.5 0 1 0 0 9a3.5 4.5 0 0 0 0-9z M8 12l4 9',
  ],
};

/* x, y in percent of the whole page, rotation in degrees, size in px. */
/* Wallpaper: the field's icons tiled on an even brick grid (every other row shifted by half a cell). */
function ThemeDecor() {
  const { theme } = useTheme();
  const icons = DECOR[theme.id];
  const [box, setBox] = useState({ w: 1280, h: 800 });
  useEffect(() => {
    const read = () => setBox({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener('resize', read);
    return () => window.removeEventListener('resize', read);
  }, []);
  if (!icons) return null;
  const small = box.w <= 700;
  const size = small ? 28 : 38;
  const cell = small ? 74 : 104;
  const rowStep = cell * 0.86;
  const cols = Math.ceil(box.w / cell) + 1;
  const rows = Math.ceil(box.h / rowStep) + 1;
  const tiles = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = (r * 7 + c * 3) % icons.length;
      const shift = r % 2 ? cell / 2 : 0;
      tiles.push(
        <svg
          key={`${r}-${c}`}
          viewBox="0 0 24 24"
          style={{
            left: c * cell + shift - cell / 2 + (cell - size) / 2,
            top: r * rowStep + (cell - size) / 4,
            width: size,
            height: size,
            transform: `rotate(${(r + c) % 2 ? 8 : -8}deg)`,
          }}
        >
          <path d={icons[idx]} />
        </svg>,
      );
    }
  }
  return (
    <div className="tl-decor" aria-hidden="true">
      {tiles}
    </div>
  );
}

function Site({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const bare = useLocation().pathname === '/login';
  return (
    <div className="tl">
      <ThemeDecor />
      <a className="tl-skip" href="#main">
        Skip to content
      </a>
      <header className={cx('tl-header', bare && 'tl-header--bare')}>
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
          <NavLink to="/fields">Fields</NavLink>
          <NavLink to="/levels">Levels</NavLink>
          <NavLink to="/dashboard">Dashboard</NavLink>
          <NavLink to="/profile">Profile</NavLink>
          <NavLink to="/hobby">Theme</NavLink>
          <NavLink to="/help">The small print</NavLink>
          <NavLink to="/source">Code</NavLink>
        </nav>
        <Link className="tl-header-cta" to="/fields">
          Start here <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <main className="tl-main" id="main">
        {children}
      </main>
      <footer className="tl-footer">
        <div>
          <strong>TOUCHLINE EN</strong>
          <p>English for the field you work in.</p>
        </div>
        <div className="tl-footer__links">
          <Link to="/fields">Fields</Link>
          <Link to="/levels">Levels</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/hobby">Change theme</Link>
          <Link to="/progress">Session controls</Link>
          <Link to="/help">Demo &amp; privacy</Link>
          <Link to="/source">Code &amp; guide</Link>
          <button
            type="button"
            className="tl-footer__logout"
            onClick={() => {
              writeAuth(false);
              window.location.assign('/login');
            }}
          >
            Log out (demo)
          </button>
        </div>
        <p className="tl-footer__note">Draft learning demo. No grading. Certificates are demo only, not accredited. Progress stays in this browser.</p>
      </footer>
    </div>
  );
}

function Pages() {
  const guarded = (node: React.ReactNode) => (
    <RequireAuth>
      <RequireHobby>{node}</RequireHobby>
    </RequireAuth>
  );
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/hobby" element={<RequireAuth><HobbyPage /></RequireAuth>} />
      <Route path="/" element={guarded(<Home />)} />
      <Route path="/fields" element={guarded(<FieldsPage />)} />
      {fields.map((field) => (
        <Route
          key={`field-${field.id}`}
          path={`/fields/${field.id}`}
          element={guarded(<FieldPage field={field} />)}
        />
      ))}
      {fields.map((field) => (
        <Route
          key={`subscribe-${field.id}`}
          path={`/subscribe/${field.id}`}
          element={guarded(<SubscribePage field={field} />)}
        />
      ))}
      <Route path="/levels" element={guarded(<LevelsPage />)} />
      {levels.map((level) => (
        <Route
          key={level.id}
          path={`/levels/${level.id}`}
          element={guarded(<LevelPage level={level} />)}
        />
      ))}
      {allLessons.map((lesson) => (
        <Route
          key={`learn-${lesson.id}`}
          path={`/learn/${lesson.id}`}
          element={guarded(<Practice lesson={lesson} />)}
        />
      ))}
      {allLessons.map((lesson) => (
        <Route
          key={`summary-${lesson.id}`}
          path={`/summary/${lesson.id}`}
          element={guarded(<Summary lesson={lesson} />)}
        />
      ))}
      <Route path="/dashboard" element={guarded(<Dashboard />)} />
      <Route path="/profile" element={guarded(<ProfilePage />)} />
      <Route path="/progress" element={guarded(<ProgressPage />)} />
      <Route path="/help" element={guarded(<Help />)} />
      <Route path="/source" element={guarded(<SourcePage />)}/>
      <Route path="*" element={<Missing />} />
    </Routes>
  );
}

export function App() {
  return (
    <ProgressProvider>
      <ThemeProvider>
        <Site>
          <Pages />
        </Site>
      </ThemeProvider>
    </ProgressProvider>
  );
}
