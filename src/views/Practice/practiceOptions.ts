import type { PracticeRequestType, VocabularyCounts } from '../../services/api';

// The ways to choose which words to practice, in the order they are shown. (Hand-picked
// sessions are started from the vocabulary list, not here.)
export interface PracticeChoice {
  key: string;
  requestType: PracticeRequestType;
  label: string;
  description: string;
  // An extra thing to pick once this choice is selected.
  needs?: 'category' | 'partOfSpeech';
}

export const PRACTICE_CHOICES: PracticeChoice[] = [
  {
    key: 'ALL',
    requestType: 'ALL',
    label: 'All my words',
    description: 'The words that most need practice come first.',
  },
  {
    key: 'YELLOW_AND_RED',
    requestType: 'YELLOW_AND_RED',
    label: "Words I'm still learning",
    description: 'Your red and yellow words.',
  },
  {
    key: 'RED',
    requestType: 'RED',
    label: 'Red words',
    description: 'The ones you know least.',
  },
  {
    key: 'YELLOW',
    requestType: 'YELLOW',
    label: 'Yellow words',
    description: 'Almost there.',
  },
  {
    key: 'GREEN',
    requestType: 'GREEN',
    label: 'Green words',
    description: 'Keep your best words fresh.',
  },
  {
    key: 'NOT_RECENTLY_REVIEWED',
    requestType: 'NOT_RECENTLY_REVIEWED',
    label: 'Not practiced lately',
    description: "Words you haven't practiced in a week.",
  },
  {
    key: 'RECENTLY_ADDED',
    requestType: 'RECENTLY_ADDED',
    label: 'Recently added',
    description: 'Words you added in the last week.',
  },
  {
    key: 'CATEGORY',
    requestType: 'CATEGORY',
    label: 'A category',
    description: 'Practice one topic.',
    needs: 'category',
  },
  {
    key: 'PART_OF_SPEECH',
    requestType: 'PART_OF_SPEECH',
    label: 'A part of speech',
    description: 'For example just verbs.',
    needs: 'partOfSpeech',
  },
];

export const SESSION_SIZES = [5, 10, 20] as const;

// How many words a choice has, when we know. null means "can't tell from the counts".
export function wordsAvailable(
  choice: PracticeChoice,
  counts: VocabularyCounts | null,
): number | null {
  if (!counts) return null;
  switch (choice.requestType) {
    case 'ALL':
      return counts.total;
    case 'RED':
      return counts.red;
    case 'YELLOW':
      return counts.yellow;
    case 'GREEN':
      return counts.green;
    case 'YELLOW_AND_RED':
      return counts.red + counts.yellow;
    default:
      return null;
  }
}

const LAST_SESSION_KEY = 'sololang.lastPracticeSessionId';

// So the learner can pick up a session they left. Everything here is best effort.
export function rememberSession(id: string | null) {
  try {
    if (id) localStorage.setItem(LAST_SESSION_KEY, id);
    else localStorage.removeItem(LAST_SESSION_KEY);
  } catch {
    // Storage can be unavailable; resuming just won't be offered.
  }
}

export function lastSessionId(): string | null {
  try {
    return localStorage.getItem(LAST_SESSION_KEY);
  } catch {
    return null;
  }
}
