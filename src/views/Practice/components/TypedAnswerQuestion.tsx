import { useLayoutEffect, useRef, useState } from 'react';
import type {
  AnswerResult,
  QuestionView,
  TypedAnswerContent,
} from '../../../services/api';
import { getScriptSupport } from '../../../utils/scripts';
import { FeedbackPanel } from './FeedbackPanel';
import { ScreenKeyboard } from './ScreenKeyboard';

type GiveUp = 'DONT_REMEMBER';

// Computers (a mouse or trackpad) show the on-screen keyboard to start with; phones have their
// own keyboards, so there it is only there if asked for.
function hasFinePointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(pointer: fine)').matches === true
  );
}

/**
 * A typed answer: see the word or its meaning, type the other. Enter checks the answer. When the
 * language has its own script, the text box runs the right way (right to left for Arabic), an
 * answer in the wrong script is stopped before it is sent, and an on-screen keyboard is there
 * for computers that don't have that keyboard installed.
 */
export function TypedAnswerQuestion({
  question,
  targetName,
  nativeName,
  result,
  retryAdded,
  isLastQuestion,
  isSubmitting,
  onAnswer,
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
  onAnswer: (
    input: { answer: { text: string } } | { giveUp: GiveUp },
  ) => Promise<boolean>;
  onNext: () => void;
}) {
  const content = question.content as TypedAnswerContent;
  const script = getScriptSupport(content.answerLanguageCode);
  const inputRef = useRef<HTMLInputElement>(null);
  // Where the caret goes once the text box has its new text, after a key from the on-screen
  // keyboard.
  const pendingCaret = useRef<number | null>(null);

  const [text, setText] = useState('');
  const [problem, setProblem] = useState<string | null>(null);
  const [showKeyboard, setShowKeyboard] = useState(hasFinePointer);
  // What was sent, to show back to the learner afterwards.
  const [sent, setSent] = useState<string | null>(null);

  const answered = result !== null;
  const promptName =
    content.direction === 'WORD_TO_MEANING' ? targetName : nativeName;
  const answerName =
    content.direction === 'WORD_TO_MEANING' ? nativeName : targetName;
  const verdict = result?.words[0].verdict;

  const submit = async () => {
    const answer = text.trim();
    if (!answer || answered || isSubmitting) return;
    // A word in the wrong script is stopped here, with no penalty: the learner just types it
    // again. (The server marks it wrong if one ever arrives.)
    if (script && /\p{L}/u.test(answer) && !script.hasLetters(answer)) {
      setProblem(`Please answer in ${script.name}.`);
      return;
    }
    setProblem(null);
    setSent(answer);
    const saved = await onAnswer({ answer: { text: answer } });
    if (!saved) setSent(null);
  };

  const giveUp = async () => {
    if (answered || isSubmitting) return;
    setProblem(null);
    setSent('');
    const saved = await onAnswer({ giveUp: 'DONT_REMEMBER' });
    if (!saved) setSent(null);
  };

  // Put the key at the caret in the text box (replacing any selection), and keep typing there.
  const edit = (replacement: string, deleteBackwards = false) => {
    const input = inputRef.current;
    const start = input?.selectionStart ?? text.length;
    const end = input?.selectionEnd ?? text.length;
    const from =
      deleteBackwards && start === end ? Math.max(0, start - 1) : start;
    setText(text.slice(0, from) + replacement + text.slice(end));
    setProblem(null);
    pendingCaret.current = from + replacement.length;
  };

  // Setting the text moves the caret to the end, so put it back where the key was typed. Done as
  // soon as the page has the new text, so the next key lands in the right place even if it comes
  // straight away.
  useLayoutEffect(() => {
    const caret = pendingCaret.current;
    if (caret === null) return;
    pendingCaret.current = null;
    inputRef.current?.focus();
    inputRef.current?.setSelectionRange(caret, caret);
  });

  const borderClass = answered
    ? verdict === 'CORRECT'
      ? 'border-green-500 bg-green-50'
      : verdict === 'NEAR_MISS'
        ? 'border-yellow-400 bg-yellow-50'
        : 'border-red-400 bg-red-50'
    : problem
      ? 'border-red-400'
      : 'border-neutral-300';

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
          Type the {answerName}
          {content.requiredScript
            ? ` answer, in ${content.requiredScript}.`
            : ' answer.'}
        </p>
      </div>

      <form
        className="mt-4"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <label className="sr-only" htmlFor="typed-answer">
          Your answer in {answerName}
        </label>
        <input
          id="typed-answer"
          ref={inputRef}
          type="text"
          value={text}
          readOnly={answered}
          onChange={(event) => {
            setText(event.target.value);
            setProblem(null);
          }}
          // The text box reads the way the language does.
          dir={script?.isRtl ? 'rtl' : 'auto'}
          lang={content.answerLanguageCode}
          autoFocus
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={problem !== null}
          aria-describedby={problem ? 'typed-answer-problem' : undefined}
          className={`w-full rounded-2xl border px-4 py-3.5 text-2xl text-neutral-900 focus:border-brand focus:ring-2 focus:ring-brand focus:outline-none ${borderClass}`}
        />
        {problem && (
          <p
            id="typed-answer-problem"
            role="alert"
            className="mt-2 text-sm text-red-600"
          >
            {problem}
          </p>
        )}

        {!answered && (
          <>
            {script && showKeyboard && (
              <ScreenKeyboard
                script={script}
                disabled={isSubmitting}
                onKey={(key) => edit(key)}
                onBackspace={() => edit('', true)}
              />
            )}

            <button
              type="submit"
              disabled={isSubmitting || !text.trim()}
              className="mt-4 min-h-14 w-full rounded-xl bg-brand px-5 py-3 text-base font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-50"
            >
              Check
            </button>
            <div className="mt-3 flex items-center justify-between text-sm">
              <button
                type="button"
                onClick={() => void giveUp()}
                disabled={isSubmitting}
                className="font-medium text-neutral-500 hover:text-neutral-800 disabled:opacity-50"
              >
                I don&rsquo;t remember
              </button>
              {script && (
                <button
                  type="button"
                  onClick={() => setShowKeyboard((shown) => !shown)}
                  aria-pressed={showKeyboard}
                  className="font-medium text-brand hover:underline"
                >
                  {showKeyboard ? 'Hide keyboard' : 'Show keyboard'}
                </button>
              )}
            </div>
          </>
        )}
      </form>

      {result && (
        <div className="mt-4">
          <FeedbackPanel
            result={result}
            retryAdded={retryAdded}
            isLastQuestion={isLastQuestion}
            yourAnswer={sent ?? ''}
            onNext={onNext}
          />
        </div>
      )}
    </div>
  );
}
