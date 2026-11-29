import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  finishPracticeSession,
  type PracticeSessionState,
} from '../../../services/api';
import { rememberSession } from '../practiceOptions';

// Offered when the learner left a session part-way through.
export function ContinueSession({
  session,
  onDismissed,
}: {
  session: PracticeSessionState;
  onDismissed: () => void;
}) {
  const [isEnding, setIsEnding] = useState(false);

  const end = async () => {
    setIsEnding(true);
    try {
      await finishPracticeSession(session.id);
    } catch {
      // If it can't be ended now, it will be offered again next time.
    }
    rememberSession(null);
    onDismissed();
  };

  return (
    <div className="rounded-2xl border border-brand/30 bg-brand/5 p-5">
      <p className="font-semibold text-neutral-900">
        You have a practice session in progress
      </p>
      <p className="mt-1 text-sm text-neutral-600">
        {session.answered} of {session.total} questions answered.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          to={`/practice/session/${session.id}`}
          className="rounded-md bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          Continue
        </Link>
        <button
          type="button"
          onClick={end}
          disabled={isEnding}
          className="rounded-md border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 disabled:opacity-60"
        >
          {isEnding ? 'Ending...' : 'End it'}
        </button>
      </div>
    </div>
  );
}
