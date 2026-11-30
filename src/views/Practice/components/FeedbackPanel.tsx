import type {
  AnswerResult,
  AnswerVerdict,
  NearMissReason,
} from '../../../services/api';
import { PROFICIENCY_BAND_STYLES } from '../../../utils/proficiency';

const VERDICT_STYLES: Record<
  AnswerVerdict,
  { title: string; className: string }
> = {
  CORRECT: { title: 'Correct', className: 'text-green-700' },
  NEAR_MISS: { title: 'Almost', className: 'text-yellow-700' },
  INCORRECT: { title: 'Not this time', className: 'text-red-700' },
  WRONG_SCRIPT: { title: 'Wrong script', className: 'text-red-700' },
  SKIPPED: { title: 'Skipped', className: 'text-neutral-600' },
};

// What to tell the learner about a near miss, so they know what to fix.
const NEAR_MISS_NOTES: Record<NearMissReason, string> = {
  MISSING_ACCENTS: 'Close: check the accents.',
  TYPO: 'Close: check the spelling.',
  MINOR_SPELLING: 'Close: a small spelling difference.',
};

/** What happened after an answer: the result, the answer in context, and the word's new color. */
export function FeedbackPanel({
  result,
  retryAdded,
  isLastQuestion,
  hideAnswer = false,
  yourAnswer,
  onNext,
}: {
  result: AnswerResult;
  // Whether a retry of this question was added later in the session.
  retryAdded: boolean;
  isLastQuestion: boolean;
  // When the right answer is already shown (highlighted among the options).
  hideAnswer?: boolean;
  // What the learner typed, for questions where they type. Empty means they gave up.
  yourAnswer?: string | null;
  onNext: () => void;
}) {
  const word = result.words[0];
  const verdict = VERDICT_STYLES[word.verdict];
  const before = PROFICIENCY_BAND_STYLES[word.bandBefore];
  const after = PROFICIENCY_BAND_STYLES[word.bandAfter];
  const { feedback } = result;

  return (
    <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
      <p className={`text-xl font-semibold ${verdict.className}`}>
        {verdict.title}
      </p>

      {word.nearMissReason && (
        <p className="mt-2 text-sm text-yellow-700">
          {NEAR_MISS_NOTES[word.nearMissReason]}
        </p>
      )}
      {yourAnswer !== undefined && word.verdict !== 'CORRECT' && (
        <p className="mt-3 text-sm text-neutral-600">
          {yourAnswer ? (
            <>
              You typed{' '}
              <span dir="auto" className="font-medium">
                {yourAnswer}
              </span>
              .
            </>
          ) : (
            "You said you didn't remember."
          )}
        </p>
      )}

      {!hideAnswer && (
        <>
          <p className="mt-4 text-xs font-medium tracking-wide text-neutral-400 uppercase">
            The answer
          </p>
          <p
            dir="auto"
            className="mt-1 text-2xl font-semibold text-neutral-900"
          >
            {feedback.correctAnswer}
          </p>
        </>
      )}

      {feedback.exampleSentence && (
        <div className="mt-4 text-sm text-neutral-600">
          <p dir="auto">{feedback.exampleSentence}</p>
          {feedback.exampleTranslation && (
            <p className="text-neutral-400">{feedback.exampleTranslation}</p>
          )}
        </div>
      )}

      <div className="mt-5 flex items-center gap-2 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
        {word.moved === 'SAME' ? (
          <>
            <span className={`h-2.5 w-2.5 rounded-full ${after.dot}`} />
            {word.verdict === 'SKIPPED'
              ? `Still ${after.label.toLowerCase()}, since you skipped it.`
              : `Still ${after.label.toLowerCase()}.`}
          </>
        ) : (
          <>
            <span className={`h-2.5 w-2.5 rounded-full ${before.dot}`} />
            {before.label}
            <span aria-hidden="true">{word.moved === 'UP' ? '↑' : '↓'}</span>
            <span className={`h-2.5 w-2.5 rounded-full ${after.dot}`} />
            <span className="font-medium">
              {word.moved === 'UP' ? 'Moved up to' : 'Moved down to'}{' '}
              {after.label.toLowerCase()}
            </span>
          </>
        )}
      </div>

      {retryAdded && (
        <p className="mt-3 text-sm text-neutral-500">
          You&rsquo;ll see this one again a little later.
        </p>
      )}

      <button
        type="button"
        onClick={onNext}
        autoFocus
        className="mt-6 min-h-14 w-full rounded-xl bg-brand px-5 py-3 text-base font-medium text-white transition-colors hover:bg-brand-dark"
      >
        {isLastQuestion ? 'See results' : 'Next'}
      </button>
    </div>
  );
}
