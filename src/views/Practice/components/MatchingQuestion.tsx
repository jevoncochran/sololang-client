import { useEffect, useRef, useState } from 'react';
import type {
  AnswerResult,
  MatchingContent,
  QuestionView,
} from '../../../services/api';
import { PROFICIENCY_BAND_STYLES } from '../../../utils/proficiency';

// Each connected pair gets its own color, so you can see at a glance what goes with what.
const PAIR_COLORS = [
  { box: 'border-sky-500 bg-sky-50 text-sky-900', badge: 'bg-sky-500' },
  {
    box: 'border-violet-500 bg-violet-50 text-violet-900',
    badge: 'bg-violet-500',
  },
  { box: 'border-amber-500 bg-amber-50 text-amber-900', badge: 'bg-amber-500' },
  { box: 'border-teal-500 bg-teal-50 text-teal-900', badge: 'bg-teal-500' },
] as const;

const letter = (index: number) => String.fromCharCode(97 + index); // a, b, c, d

/**
 * Matching: items on the left, their partners shuffled on the right. Tap one on each side to
 * connect them, tap a connected one to undo it, and press Check when everything is connected.
 * Keys: 1, 2, 3... pick an item on the left, a, b, c... one on the right. When everything is
 * connected the Check button takes the focus, so Enter checks.
 * Nothing is shown about what is right until you check, so the score means something.
 */
export function MatchingQuestion({
  question,
  targetName,
  nativeName,
  result,
  isLastQuestion,
  isSubmitting,
  onCheck,
  onNext,
}: {
  question: QuestionView;
  targetName: string;
  nativeName: string;
  // Set once the answers have been marked.
  result: AnswerResult | null;
  isLastQuestion: boolean;
  isSubmitting: boolean;
  // Resolves to whether the answers were saved, so a failed check can be tried again.
  onCheck: (matches: number[]) => Promise<boolean>;
  onNext: () => void;
}) {
  const content = question.content as MatchingContent;
  const count = content.left.length;

  // For each left item, the index of the right item it is connected to, or -1.
  const [matches, setMatches] = useState<number[]>(() => Array(count).fill(-1));
  const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
  const [selectedRight, setSelectedRight] = useState<number | null>(null);
  const [checked, setChecked] = useState<number[] | null>(null);
  const checkButton = useRef<HTMLButtonElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);

  const answered = result !== null;
  const allConnected = matches.every((match) => match >= 0);
  const connectedCount = matches.filter((match) => match >= 0).length;
  const leftName =
    content.direction === 'WORD_TO_MEANING' ? targetName : nativeName;
  const rightName =
    content.direction === 'WORD_TO_MEANING' ? nativeName : targetName;
  const locked = answered || isSubmitting;

  const connect = (left: number, right: number) => {
    setMatches((current) => current.map((m, i) => (i === left ? right : m)));
    setSelectedLeft(null);
    setSelectedRight(null);
  };

  const tapLeft = (index: number) => {
    if (locked) return;
    if (matches[index] >= 0) {
      // Tapping a connected item undoes the connection.
      setMatches((current) => current.map((m, i) => (i === index ? -1 : m)));
      return;
    }
    if (selectedRight !== null) connect(index, selectedRight);
    else setSelectedLeft(selectedLeft === index ? null : index);
  };

  const tapRight = (index: number) => {
    if (locked) return;
    const owner = matches.indexOf(index);
    if (owner >= 0) {
      setMatches((current) => current.map((m, i) => (i === owner ? -1 : m)));
      return;
    }
    if (selectedLeft !== null) connect(selectedLeft, index);
    else setSelectedRight(selectedRight === index ? null : index);
  };

  const check = async () => {
    if (!allConnected || locked) return;
    const sent = [...matches];
    setChecked(sent);
    const saved = await onCheck(sent);
    // If it couldn't be saved, let the learner try again.
    if (!saved) setChecked(null);
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      // Typing into a text box is not a shortcut. A focused button is fine: after tapping an
      // item that item has the focus, and the next key should still work.
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey)
        return;
      if (target?.closest?.('input, textarea, select')) return;
      if (locked) return;
      const digit = Number(event.key);
      if (Number.isInteger(digit) && digit >= 1 && digit <= count) {
        tapLeft(digit - 1);
      } else if (/^[a-z]$/.test(event.key)) {
        const index = event.key.charCodeAt(0) - 97;
        if (index < count) tapRight(index);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  // Once everything is connected, Enter should check, so the Check button takes the focus.
  useEffect(() => {
    if (allConnected && !locked) checkButton.current?.focus();
  }, [allConnected, locked]);

  // Once the answers are marked, Enter should go on, so the Next button takes the focus.
  useEffect(() => {
    if (answered) nextButton.current?.focus();
  }, [answered]);

  // After checking: each row shows what you chose, whether it was right, and the right partner.
  if (answered && checked) {
    const pairs = result.feedback.pairs ?? [];
    const rightCount = result.words.filter(
      (w) => w.verdict === 'CORRECT',
    ).length;
    return (
      <div className="rounded-3xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
        <p className="text-xl font-semibold text-neutral-900">
          {rightCount} of {count} right
        </p>
        <ul className="mt-4 space-y-2">
          {content.left.map((item, index) => {
            const word = result.words[index];
            const isRight = word.verdict === 'CORRECT';
            const band = PROFICIENCY_BAND_STYLES[word.bandAfter];
            return (
              <li
                key={index}
                className={`rounded-2xl border px-4 py-3 ${
                  isRight
                    ? 'border-green-500 bg-green-50'
                    : 'border-red-400 bg-red-50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span aria-hidden="true">{isRight ? '✓' : '✗'}</span>
                  <span className="sr-only">
                    {isRight ? 'Right' : 'Wrong'}:
                  </span>
                  <span dir="auto" className="font-medium text-neutral-900">
                    {item}
                  </span>
                  <span aria-hidden="true" className="text-neutral-400">
                    =
                  </span>
                  <span dir="auto" className="flex-1 text-neutral-900">
                    {pairs[index]?.right}
                  </span>
                  <span
                    className="flex shrink-0 items-center gap-1 text-xs text-neutral-500"
                    title={`${band.label} now`}
                  >
                    {word.moved === 'UP' && '↑'}
                    {word.moved === 'DOWN' && '↓'}
                    <span className={`h-2 w-2 rounded-full ${band.dot}`} />
                  </span>
                </div>
                {!isRight && (
                  <p className="mt-1 pl-6 text-sm text-red-700">
                    You matched it with{' '}
                    <span dir="auto" className="font-medium">
                      {checked[index] >= 0
                        ? content.right[checked[index]]
                        : 'nothing'}
                    </span>
                    .
                  </p>
                )}
              </li>
            );
          })}
        </ul>
        <button
          ref={nextButton}
          type="button"
          onClick={onNext}
          className="mt-5 min-h-14 w-full rounded-xl bg-brand px-5 py-3 text-base font-medium text-white transition-colors hover:bg-brand-dark"
        >
          {isLastQuestion ? 'See results' : 'Next'}
        </button>
      </div>
    );
  }

  const item = (side: 'left' | 'right', text: string, index: number) => {
    const owner = side === 'left' ? index : matches.indexOf(index);
    const partner = side === 'left' ? matches[index] : owner;
    const connected = side === 'left' ? partner >= 0 : owner >= 0;
    const picked =
      side === 'left' ? selectedLeft === index : selectedRight === index;
    const color = connected ? PAIR_COLORS[owner % PAIR_COLORS.length] : null;
    return (
      <button
        key={`${side}${index}`}
        type="button"
        disabled={locked}
        onClick={() => (side === 'left' ? tapLeft(index) : tapRight(index))}
        aria-pressed={connected || picked}
        className={`flex min-h-16 w-full items-center gap-2 rounded-2xl border px-3 py-2 text-left transition-colors disabled:opacity-70 ${
          color
            ? color.box
            : picked
              ? 'border-brand bg-brand/5 text-neutral-900 ring-1 ring-brand'
              : 'border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-50'
        }`}
      >
        <span
          aria-hidden="true"
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
            color
              ? `${color.badge} text-white`
              : 'border border-neutral-300 text-neutral-500'
          }`}
        >
          {side === 'left' ? index + 1 : letter(index)}
        </span>
        <span
          dir="auto"
          className="min-w-0 flex-1 text-base font-medium break-words"
        >
          {text}
        </span>
        {connected && (
          <span className="shrink-0 text-xs opacity-70">
            {side === 'left' ? `↔ ${letter(partner)}` : `↔ ${owner + 1}`}
          </span>
        )}
      </button>
    );
  };

  return (
    <div>
      <div className="rounded-3xl border border-neutral-200 bg-white p-5 text-center shadow-sm">
        <p className="text-lg font-semibold text-neutral-900">
          Match each {leftName} with its {rightName}
        </p>
        <p className="mt-1 text-sm text-neutral-400">
          Tap one on each side to connect them. Tap again to undo.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
            {leftName}
          </p>
          {content.left.map((text, index) => item('left', text, index))}
        </div>
        <div className="space-y-3">
          <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
            {rightName}
          </p>
          {content.right.map((text, index) => item('right', text, index))}
        </div>
      </div>

      <button
        ref={checkButton}
        type="button"
        onClick={() => void check()}
        disabled={!allConnected || locked}
        className="mt-5 min-h-14 w-full rounded-xl bg-brand px-5 py-3 text-base font-medium text-white transition-colors hover:bg-brand-dark disabled:opacity-50"
      >
        {allConnected ? 'Check' : `${connectedCount} of ${count} connected`}
      </button>
    </div>
  );
}
