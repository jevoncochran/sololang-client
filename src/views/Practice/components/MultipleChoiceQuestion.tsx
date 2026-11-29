import { useEffect, useState } from 'react';
import type {
  AnswerResult,
  MultipleChoiceContent,
  QuestionView,
} from '../../../services/api';
import { FeedbackPanel } from './FeedbackPanel';

/**
 * Multiple choice: one prompt and a few options. Tapping an option answers straight away; the
 * right option turns green (and a wrong choice red) in place, with the result underneath.
 * The number keys 1 to 4 choose an option.
 */
export function MultipleChoiceQuestion({
  question,
  targetName,
  nativeName,
  result,
  retryAdded,
  isLastQuestion,
  isSubmitting,
  onChoose,
  onNext,
}: {
  question: QuestionView;
  targetName: string;
  nativeName: string;
  // Set once the answer has been marked.
  result: AnswerResult | null;
  retryAdded: boolean;
  isLastQuestion: boolean;
  isSubmitting: boolean;
  // Resolves to whether the answer was saved, so a failed one can be tried again.
  onChoose: (optionIndex: number) => Promise<boolean>;
  onNext: () => void;
}) {
  const content = question.content as MultipleChoiceContent;
  const [chosen, setChosen] = useState<number | null>(null);

  const answered = result !== null;
  const correctIndex = result
    ? content.options.indexOf(result.feedback.correctAnswer)
    : -1;
  const promptName =
    content.direction === 'WORD_TO_MEANING' ? targetName : nativeName;
  const answerName =
    content.direction === 'WORD_TO_MEANING' ? nativeName : targetName;

  const choose = async (index: number) => {
    if (answered || isSubmitting || chosen !== null) return;
    setChosen(index);
    const saved = await onChoose(index);
    // If it couldn't be saved, let the learner choose again.
    if (!saved) setChosen(null);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.repeat || target?.closest?.('input, textarea, select')) return;
      const number = Number(event.key);
      if (
        Number.isInteger(number) &&
        number >= 1 &&
        number <= content.options.length
      ) {
        void choose(number - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div>
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 text-center shadow-sm sm:p-8">
        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          {promptName}
        </p>
        <p
          dir="auto"
          className="mt-3 text-3xl font-semibold break-words text-neutral-900 sm:text-4xl"
        >
          {content.prompt}
        </p>
        <p className="mt-4 text-sm text-neutral-400">
          Choose the {answerName} answer.
        </p>
      </div>

      <ul className="mt-4 space-y-3">
        {content.options.map((option, index) => {
          const isRight = answered && index === correctIndex;
          const isWrongChoice =
            answered && index === chosen && index !== correctIndex;
          const state = isRight
            ? 'border-green-500 bg-green-50 text-green-900'
            : isWrongChoice
              ? 'border-red-400 bg-red-50 text-red-900'
              : answered
                ? 'border-neutral-200 bg-white text-neutral-400'
                : chosen === index
                  ? 'border-brand bg-brand/5 text-neutral-900'
                  : 'border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50';
          return (
            <li key={index}>
              <button
                type="button"
                disabled={answered || isSubmitting || chosen !== null}
                onClick={() => void choose(index)}
                className={`flex min-h-14 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${state}`}
              >
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs font-semibold opacity-70"
                >
                  {isRight ? '✓' : isWrongChoice ? '✗' : index + 1}
                </span>
                <span
                  dir="auto"
                  className="flex-1 text-lg font-medium break-words"
                >
                  {option}
                </span>
                {isRight && <span className="sr-only">Correct answer</span>}
                {isWrongChoice && (
                  <span className="sr-only">Your answer, wrong</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      {result && (
        <div className="mt-4">
          <FeedbackPanel
            result={result}
            retryAdded={retryAdded}
            isLastQuestion={isLastQuestion}
            hideAnswer
            onNext={onNext}
          />
        </div>
      )}
    </div>
  );
}
