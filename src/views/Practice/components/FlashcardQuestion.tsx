import { useEffect, useRef, useState } from 'react';
import type {
  FlashcardContent,
  FlashcardRating,
  QuestionView,
} from '../../../services/api';

// Shown left to right: worst to best, with the number key that picks each.
const RATING_BUTTONS: {
  rating: FlashcardRating;
  label: string;
  key: string;
  className: string;
}[] = [
  {
    rating: "DIDN'T_KNOW",
    label: "Didn't know",
    key: '1',
    className: 'border-red-300 text-red-700 hover:bg-red-50',
  },
  {
    rating: 'ALMOST',
    label: 'Almost',
    key: '2',
    className: 'border-yellow-400 text-yellow-700 hover:bg-yellow-50',
  },
  {
    rating: 'KNEW_IT',
    label: 'Knew it',
    key: '3',
    className: 'border-green-400 text-green-700 hover:bg-green-50',
  },
];

// Swiping right says "knew it", swiping left says "didn't know".
const SWIPE_RATINGS = { right: 'KNEW_IT', left: "DIDN'T_KNOW" } as const;
// How far the card has to be dragged, in pixels, to count as a swipe.
const SWIPE_DISTANCE = 90;
// Less movement than this is a tap, not a drag.
const TAP_DISTANCE = 8;
// How long the card takes to fly off the screen.
const FLY_OFF_MS = 180;

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
  );
}

/**
 * A flashcard: you see one side, flip it, and say how well you knew it. Swipe the card right if
 * you knew it and left if you didn't (or use the arrow keys); "Almost" is a button. Tapping the
 * card, Space, or Enter flips it. Space then 1, 2 or 3 also rates it.
 *
 * Rating a card goes straight to the next one: the answer was already on the card.
 */
export function FlashcardQuestion({
  question,
  targetName,
  nativeName,
  isSubmitting,
  onRate,
}: {
  question: QuestionView;
  targetName: string;
  nativeName: string;
  isSubmitting: boolean;
  // Resolves once the rating has been saved (or has failed), so the card can come back if it
  // couldn't be saved.
  onRate: (rating: FlashcardRating) => Promise<void>;
}) {
  const card = question.content as FlashcardContent;
  const [revealed, setRevealed] = useState(false);
  // How far the card is dragged sideways, and whether a finger is on it.
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  // Set once the card is on its way off the screen.
  const [flyingOff, setFlyingOff] = useState<'left' | 'right' | null>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  // The drag distance as of the latest move. Read on release instead of the state above, which
  // can lag behind when the finger moves and lifts quickly.
  const dragDistance = useRef(0);

  const frontName =
    card.direction === 'WORD_TO_MEANING' ? targetName : nativeName;
  const backName =
    card.direction === 'WORD_TO_MEANING' ? nativeName : targetName;

  const busy = isSubmitting || flyingOff !== null;

  const rate = async (
    rating: FlashcardRating,
    direction?: 'left' | 'right',
  ) => {
    if (busy) return;
    setRevealed(true);
    if (direction) {
      setFlyingOff(direction);
      if (!prefersReducedMotion()) {
        await new Promise((resolve) => setTimeout(resolve, FLY_OFF_MS));
      }
    }
    try {
      await onRate(rating);
    } finally {
      // After a successful rating this card is replaced; if saving failed, it comes back.
      setFlyingOff(null);
      setDragX(0);
    }
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.repeat || target?.closest('input, textarea, select')) return;
      if (event.key === 'ArrowRight') {
        void rate(SWIPE_RATINGS.right, 'right');
      } else if (event.key === 'ArrowLeft') {
        void rate(SWIPE_RATINGS.left, 'left');
      } else if (!revealed) {
        if (event.key === ' ' || event.key === 'Enter') {
          event.preventDefault();
          setRevealed(true);
        }
      } else {
        const match = RATING_BUTTONS.find((button) => button.key === event.key);
        if (match) void rate(match.rating);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (busy) return;
    dragStart.current = { x: event.clientX, y: event.clientY };
    dragDistance.current = 0;
    setIsDragging(true);
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Not every pointer can be captured; the drag still works while it stays over the card.
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStart.current) return;
    dragDistance.current = event.clientX - dragStart.current.x;
    setDragX(dragDistance.current);
  };

  const onPointerUp = () => {
    if (!dragStart.current) return;
    const distance = dragDistance.current;
    dragStart.current = null;
    setIsDragging(false);

    if (Math.abs(distance) >= SWIPE_DISTANCE) {
      const direction = distance > 0 ? 'right' : 'left';
      void rate(SWIPE_RATINGS[direction], direction);
    } else {
      setDragX(0);
      if (Math.abs(distance) < TAP_DISTANCE) setRevealed(true);
    }
  };

  const onPointerCancel = () => {
    dragStart.current = null;
    setIsDragging(false);
    setDragX(0);
  };

  // Where the card is drawn: following the finger, flying off, or at rest.
  const offset =
    flyingOff === 'right'
      ? window.innerWidth
      : flyingOff === 'left'
        ? -window.innerWidth
        : dragX;
  const lean = Math.max(-1, Math.min(1, dragX / SWIPE_DISTANCE));
  const showsRight = offset > 0;
  const hintStrength = Math.min(1, Math.abs(offset) / SWIPE_DISTANCE);

  return (
    <div>
      <div
        role="group"
        aria-label="Flashcard"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        style={{
          transform: `translateX(${offset}px) rotate(${offset / 25}deg)`,
          transition: isDragging
            ? 'none'
            : `transform ${FLY_OFF_MS}ms ease-out`,
          touchAction: 'pan-y',
        }}
        className={`relative cursor-grab rounded-3xl border bg-white p-6 text-center shadow-sm select-none sm:p-10 ${
          lean > 0.3
            ? 'border-green-400'
            : lean < -0.3
              ? 'border-red-400'
              : 'border-neutral-200'
        }`}
      >
        {offset !== 0 && (
          <span
            aria-hidden="true"
            style={{ opacity: hintStrength }}
            className={`pointer-events-none absolute top-4 rounded-md border-2 px-2 py-0.5 text-sm font-bold uppercase ${
              showsRight
                ? 'left-4 -rotate-12 border-green-500 text-green-600'
                : 'right-4 rotate-12 border-red-500 text-red-600'
            }`}
          >
            {showsRight ? 'Knew it' : "Didn't know"}
          </span>
        )}

        <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
          {frontName}
        </p>
        <p
          dir="auto"
          className="mt-3 text-3xl font-semibold break-words text-neutral-900 sm:text-4xl"
        >
          {card.front}
        </p>

        {revealed ? (
          <div className="mt-6 border-t border-neutral-200 pt-6">
            <p className="text-xs font-medium tracking-wide text-neutral-400 uppercase">
              {backName}
            </p>
            <p
              dir="auto"
              className="mt-3 text-3xl font-semibold break-words text-brand sm:text-4xl"
            >
              {card.back}
            </p>
            {card.transliteration && (
              <p className="mt-2 text-neutral-500 italic">
                {card.transliteration}
              </p>
            )}
            {card.exampleSentence && (
              <div className="mt-5 text-sm text-neutral-600">
                <p dir="auto">{card.exampleSentence}</p>
                {card.exampleTranslation && (
                  <p className="text-neutral-400">{card.exampleTranslation}</p>
                )}
              </div>
            )}
          </div>
        ) : (
          <p className="mt-8 text-sm text-neutral-400">
            Think of the answer, then tap the card.
          </p>
        )}
      </div>

      <p className="mt-4 flex justify-between text-xs text-neutral-400">
        <span>← Swipe left if you didn&rsquo;t know it</span>
        <span>Swipe right if you did →</span>
      </p>

      {revealed ? (
        <div className="mt-4">
          <div className="grid grid-cols-3 gap-3">
            {RATING_BUTTONS.map((button) => (
              <button
                key={button.rating}
                type="button"
                disabled={busy}
                onClick={() =>
                  void rate(
                    button.rating,
                    button.rating === 'KNEW_IT'
                      ? 'right'
                      : button.rating === "DIDN'T_KNOW"
                        ? 'left'
                        : undefined,
                  )
                }
                className={`min-h-14 rounded-xl border bg-white px-2 py-3 text-sm font-semibold transition-colors disabled:opacity-60 ${button.className}`}
              >
                {button.label}
                <span className="ml-1 hidden text-xs font-normal opacity-60 sm:inline">
                  ({button.key})
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setRevealed(true)}
          className="mt-4 min-h-14 w-full rounded-xl bg-brand px-5 py-3 text-base font-medium text-white transition-colors hover:bg-brand-dark"
        >
          Flip card
        </button>
      )}
    </div>
  );
}
