import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/useAuth';
import {
  getPracticeSession,
  getVocabularyCounts,
  type PracticeSessionState,
  type VocabularyCounts,
} from '../../services/api';
import { BandCounts } from './components/BandCounts';
import { ContinueSession } from './components/ContinueSession';
import { StartPracticeForm } from './components/StartPracticeForm';
import { lastSessionId, rememberSession } from './practiceOptions';

export function PracticeView() {
  const { currentEnrollment } = useAuth();
  const [counts, setCounts] = useState<VocabularyCounts | null>(null);
  const [unfinished, setUnfinished] = useState<PracticeSessionState | null>(
    null,
  );

  const enrollmentId = currentEnrollment?.id;
  useEffect(() => {
    if (!enrollmentId) return;
    getVocabularyCounts({ languageEnrollmentId: enrollmentId })
      .then(setCounts)
      .catch(() => setCounts(null));
  }, [enrollmentId]);

  // A session the learner left part-way through, if there is one.
  useEffect(() => {
    const id = lastSessionId();
    if (!id) return;
    getPracticeSession(id)
      .then((session) => {
        if (session.status === 'IN_PROGRESS') {
          setUnfinished(session);
        } else {
          rememberSession(null);
        }
      })
      .catch(() => rememberSession(null));
  }, []);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold text-neutral-900">Practice</h1>
      <p className="mt-1 text-neutral-500">
        Quick sessions on your own words. Every answer moves a word along its
        color.
      </p>

      <div className="mt-6">
        <BandCounts counts={counts} />
      </div>

      {unfinished && (
        <div className="mt-6">
          <ContinueSession
            session={unfinished}
            onDismissed={() => setUnfinished(null)}
          />
        </div>
      )}

      <div className="mt-6">
        {counts !== null && counts.total === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-6 text-center">
            <p className="font-semibold text-neutral-900">
              You have no words to practice yet
            </p>
            <p className="mt-1 text-sm text-neutral-500">
              Add some words, then come back.
            </p>
            <Link
              to="/vocabulary/add"
              className="mt-4 inline-block rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-dark"
            >
              Add words
            </Link>
          </div>
        ) : (
          <StartPracticeForm counts={counts} />
        )}
      </div>
    </div>
  );
}
