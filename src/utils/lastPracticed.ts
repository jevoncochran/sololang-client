const WEEK_DAYS = 7;

// The calendar day a moment falls on, in the learner's own time zone.
function dayNumber(date: Date): number {
  return Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000,
  );
}

/**
 * When a word was last practiced, in words: "Never", "Today", "Yesterday", "3 days ago", and a
 * date for anything a week or more ago. Counted in calendar days, so something practiced at 11pm
 * is "Yesterday" the next morning, not "Today".
 */
export function formatLastPracticed(
  lastPracticedAt: string | null,
  now: Date = new Date(),
): string {
  if (!lastPracticedAt) return 'Never';
  const practiced = new Date(lastPracticedAt);
  if (Number.isNaN(practiced.getTime())) return 'Never';

  const daysAgo = dayNumber(now) - dayNumber(practiced);
  if (daysAgo <= 0) return 'Today'; // also covers a clock that is a little off
  if (daysAgo === 1) return 'Yesterday';
  if (daysAgo < WEEK_DAYS) return `${daysAgo} days ago`;

  return practiced.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    // The year only when it isn't this one.
    ...(practiced.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
  });
}

// The exact moment, for a tooltip.
export function describeLastPracticed(lastPracticedAt: string | null): string {
  if (!lastPracticedAt) return 'Not practiced yet';
  const practiced = new Date(lastPracticedAt);
  return Number.isNaN(practiced.getTime())
    ? 'Not practiced yet'
    : practiced.toLocaleString();
}
