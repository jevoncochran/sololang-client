import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ApiError,
  finishPracticeSession,
  getPracticeSession,
  submitPracticeAnswer,
  type AnswerResult,
  type FlashcardRating,
  type PracticeSessionState,
  type QuestionView,
} from '../../services/api';
import { getLanguageDisplayName } from '../../utils/languageDisplayName';
import { FeedbackPanel } from './components/FeedbackPanel';
import { FlashcardQuestion } from './components/FlashcardQuestion';
import { MatchingQuestion } from './components/MatchingQuestion';
import { MultipleChoiceQuestion } from './components/MultipleChoiceQuestion';
import { SessionSummaryView } from './components/SessionSummaryView';
import { TypedAnswerQuestion } from './components/TypedAnswerQuestion';
import { rememberSession } from './practiceOptions';

/**
 * A practice session, full screen with no sidebar so there is nothing to distract from the
 * question (and it works the same on a phone).
 */
export function PracticeSessionView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [session, setSession] = useState<PracticeSessionState | null>(null);
  // The question on screen. While feedback is showing it is the one just answered.
  const [question, setQuestion] = useState<QuestionView | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [retryAdded, setRetryAdded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    getPracticeSession(id)
      .then((loaded) => {
        setSession(loaded);
        setQuestion(loaded.current);
      })
      .catch((caught) =>
        setLoadError(
          caught instanceof ApiError &&
            (caught.status === 404 || caught.status === 400)
            ? "We couldn't find that practice session."
            : 'Something went wrong loading the session.',
        ),
      );
  }, [id]);

  // Returns whether the answer was saved.
  const submit = async (
    input: Parameters<typeof submitPracticeAnswer>[1],
  ): Promise<boolean> => {
    if (!session) return false;
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const answered = await submitPracticeAnswer(session.id, input);
      setSession(answered.session);
      if (answered.session.status === 'COMPLETED') rememberSession(null);
      if (question && showsFeedback(question)) {
        setRetryAdded(answered.session.total > session.total);
        setResult(answered);
      } else {
        // The answer was already in front of the learner, so go straight to the next card.
        setQuestion(answered.session.current);
      }
      return true;
    } catch (caught) {
      setSubmitError(
        caught instanceof ApiError
          ? caught.message
          : 'Something went wrong. Please try again.',
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const next = () => {
    setResult(null);
    setQuestion(session?.current ?? null);
  };

  const endEarly = async () => {
    if (!session) return;
    if (!window.confirm('End this session? The answers you gave are kept.')) {
      return;
    }
    try {
      const finished = await finishPracticeSession(session.id);
      rememberSession(null);
      setResult(null);
      setQuestion(null);
      setSession(finished);
    } catch {
      setSubmitError("Couldn't end the session. Please try again.");
    }
  };

  if (loadError) {
    return (
      <Shell>
        <div className="rounded-3xl border border-neutral-200 bg-white p-8 text-center">
          <p className="text-neutral-700">{loadError}</p>
          <Link
            to="/practice"
            className="mt-4 inline-block font-medium text-brand hover:underline"
          >
            Back to practice
          </Link>
        </div>
      </Shell>
    );
  }
  if (!session) {
    return (
      <Shell>
        <p className="py-16 text-center text-neutral-500">Loading…</p>
      </Shell>
    );
  }

  const targetName = getLanguageDisplayName(session.targetLanguageCode);
  const nativeName = getLanguageDisplayName(session.nativeLanguageCode);
  const isFinished = session.status === 'COMPLETED';
  const showSummary = isFinished && !result && session.summary;

  return (
    <Shell
      header={
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label={isFinished ? 'Close' : 'End session'}
            onClick={isFinished ? () => navigate('/practice') : endEarly}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl text-neutral-500 hover:bg-neutral-200"
          >
            ✕
          </button>
          <div className="flex-1">
            <div
              className="h-2 overflow-hidden rounded-full bg-neutral-200"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={session.total}
              aria-valuenow={session.answered}
              aria-label="Session progress"
            >
              <div
                className="h-full rounded-full bg-brand transition-all"
                style={{
                  width: `${(session.answered / Math.max(1, session.total)) * 100}%`,
                }}
              />
            </div>
          </div>
          <span className="shrink-0 text-sm text-neutral-500">
            {session.answered} / {session.total}
          </span>
        </div>
      }
    >
      {showSummary ? (
        <SessionSummaryView summary={session.summary!} />
      ) : question?.type === 'MULTIPLE_CHOICE' ? (
        <MultipleChoiceQuestion
          key={question.exerciseId}
          question={question}
          targetName={targetName}
          nativeName={nativeName}
          result={result}
          retryAdded={retryAdded}
          isLastQuestion={isFinished}
          isSubmitting={isSubmitting}
          onChoose={(optionIndex) =>
            submit({ exerciseId: question.exerciseId, answer: { optionIndex } })
          }
          onNext={next}
        />
      ) : question?.type === 'MATCHING' ? (
        <MatchingQuestion
          key={question.exerciseId}
          question={question}
          targetName={targetName}
          nativeName={nativeName}
          result={result}
          isLastQuestion={isFinished}
          isSubmitting={isSubmitting}
          onCheck={(matches) =>
            submit({ exerciseId: question.exerciseId, answer: { matches } })
          }
          onNext={next}
        />
      ) : question?.type === 'TRANSLATION' ? (
        <TypedAnswerQuestion
          key={question.exerciseId}
          question={question}
          targetName={targetName}
          nativeName={nativeName}
          result={result}
          retryAdded={retryAdded}
          isLastQuestion={isFinished}
          isSubmitting={isSubmitting}
          onAnswer={(input) =>
            submit({ exerciseId: question.exerciseId, ...input })
          }
          onNext={next}
        />
      ) : result ? (
        <FeedbackPanel
          result={result}
          retryAdded={retryAdded}
          isLastQuestion={isFinished}
          onNext={next}
        />
      ) : question?.type === 'FLASHCARD' ? (
        <FlashcardQuestion
          key={question.exerciseId}
          question={question}
          targetName={targetName}
          nativeName={nativeName}
          isSubmitting={isSubmitting}
          onRate={async (rating: FlashcardRating) => {
            await submit({
              exerciseId: question.exerciseId,
              answer: { rating },
            });
          }}
        />
      ) : (
        <p className="py-16 text-center text-neutral-500">
          This kind of question isn&rsquo;t available yet.
        </p>
      )}

      {submitError && (
        <p role="alert" className="mt-4 text-center text-sm text-red-600">
          {submitError}
        </p>
      )}
    </Shell>
  );
}

// Whether a question is followed by a feedback screen. A flashcard isn't: the learner rated
// themselves with the answer already showing, so there is nothing more to tell them.
function showsFeedback(question: QuestionView): boolean {
  return question.type !== 'FLASHCARD';
}

function Shell({
  header,
  children,
}: {
  header?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="mx-auto w-full max-w-xl px-4 pt-4">
        {header ?? (
          <Link to="/practice" className="text-sm text-brand hover:underline">
            ← Practice
          </Link>
        )}
      </header>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-6">
        {children}
      </main>
    </div>
  );
}
