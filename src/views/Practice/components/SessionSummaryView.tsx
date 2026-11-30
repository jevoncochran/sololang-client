import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/useAuth';
import {
  ApiError,
  createPracticeSession,
  getVocabularyCounts,
  type SessionSummary,
  type VocabularyCounts,
  type WordChange,
} from '../../../services/api';
import { PROFICIENCY_BAND_STYLES } from '../../../utils/proficiency';
import { rememberSession } from '../practiceOptions';

function WordRow({ word }: { word: WordChange }) {
  const before = PROFICIENCY_BAND_STYLES[word.bandBefore];
  const after = PROFICIENCY_BAND_STYLES[word.bandAfter];
  return (
    <li className="flex items-center justify-between gap-3 py-2.5">
      <div className="min-w-0">
        <p dir="auto" className="truncate font-medium text-neutral-900">
          {word.targetTerm}
        </p>
        <p className="truncate text-sm text-neutral-500">{word.nativeTerm}</p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5 text-xs text-neutral-500">
        <span className={`h-2.5 w-2.5 rounded-full ${before.dot}`} />
        <span aria-hidden="true">→</span>
        <span className={`h-2.5 w-2.5 rounded-full ${after.dot}`} />
        <span className="sr-only">
          {before.label} to {after.label}
        </span>
      </div>
    </li>
  );
}

function WordGroup({ title, words }: { title: string; words: WordChange[] }) {
  if (words.length === 0) return null;
  return (
    <div className="mt-5">
      <h3 className="text-sm font-semibold text-neutral-900">
        {title} ({words.length})
      </h3>
      <ul className="mt-1 divide-y divide-neutral-100">
        {words.map((word) => (
          <WordRow key={word.vocabularyItemId} word={word} />
        ))}
      </ul>
    </div>
  );
}

/** The end of a session: how it went, and which words moved. */
export function SessionSummaryView({ summary }: { summary: SessionSummary }) {
  const { currentEnrollment } = useAuth();
  const navigate = useNavigate();
  const [counts, setCounts] = useState<VocabularyCounts | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const enrollmentId = currentEnrollment?.id;
  useEffect(() => {
    if (!enrollmentId) return;
    getVocabularyCounts({ languageEnrollmentId: enrollmentId })
      .then(setCounts)
      .catch(() => setCounts(null));
  }, [enrollmentId]);

  const weakCount = counts ? counts.red + counts.yellow : 0;

  const practiceWeakest = async () => {
    if (!currentEnrollment) return;
    setIsStarting(true);
    setError(null);
    try {
      const session = await createPracticeSession({
        languageEnrollmentId: currentEnrollment.id,
        requestType: 'YELLOW_AND_RED',
        questionCount: 10,
        direction: 'BOTH',
      });
      rememberSession(session.id);
      navigate(`/practice/session/${session.id}`);
    } catch (caught) {
      setError(
        caught instanceof ApiError ? caught.message : 'Something went wrong.',
      );
      setIsStarting(false);
    }
  };

  if (summary.answered === 0) {
    return (
      <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
        <p className="text-xl font-semibold text-neutral-900">
          No questions answered
        </p>
        <p className="mt-2 text-neutral-500">
          Nothing was scored, so none of your words changed.
        </p>
        <button
          type="button"
          onClick={() => navigate('/practice')}
          className="mt-6 min-h-12 rounded-xl bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark"
        >
          Back to practice
        </button>
      </div>
    );
  }

  const up = summary.words.filter((w) => w.moved === 'UP');
  const down = summary.words.filter((w) => w.moved === 'DOWN');
  const same = summary.words.filter((w) => w.moved === 'SAME');

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-sm font-medium tracking-wide text-neutral-400 uppercase">
        Session complete
      </p>
      <p className="mt-2 text-4xl font-bold text-neutral-900">
        {summary.correct}
        <span className="text-2xl font-semibold text-neutral-400">
          {' '}
          / {summary.answered} right
        </span>
      </p>

      <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
        {[
          { label: 'Almost', value: summary.nearMisses, dot: 'bg-yellow-500' },
          { label: 'Missed', value: summary.incorrect, dot: 'bg-red-500' },
          { label: 'Skipped', value: summary.skipped, dot: 'bg-neutral-400' },
        ].map((item) => (
          <div key={item.label} className="rounded-xl bg-neutral-50 px-2 py-3">
            <dt className="flex items-center justify-center gap-1.5 text-xs text-neutral-500">
              <span className={`h-2 w-2 rounded-full ${item.dot}`} />
              {item.label}
            </dt>
            <dd className="mt-1 text-xl font-semibold text-neutral-900">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>

      <WordGroup title="Moved up" words={up} />
      <WordGroup title="Moved down" words={down} />
      <WordGroup title="Stayed the same" words={same} />

      {error && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {weakCount > 0 && (
          <button
            type="button"
            onClick={practiceWeakest}
            disabled={isStarting}
            className="min-h-12 rounded-xl bg-brand px-6 py-3 font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
          >
            {isStarting ? 'Starting...' : 'Practice my weakest words'}
          </button>
        )}
        <button
          type="button"
          onClick={() => navigate('/practice')}
          className="min-h-12 rounded-xl border border-neutral-300 bg-white px-6 py-3 font-medium text-neutral-700 hover:bg-neutral-50"
        >
          Back to practice
        </button>
      </div>
    </div>
  );
}
