import type {
  BulkVocabularyItemInput,
  DuplicateOf,
  PartOfSpeech,
  PhotoImportItem,
} from '../services/api';
import { normalizeCategoryName } from './categoryName';
import { normalizeTermCase } from './termCase';

// One entry on the review screen: what the AI found, plus the learner's edits and choices.
export interface ReviewRow {
  // Whether this entry will be saved.
  included: boolean;
  targetTerm: string;
  nativeTerm: string;
  partOfSpeech: PartOfSpeech;
  transliteration: string;
  notes: string;
  exampleSentence: string;
  exampleTranslation: string;
  // A category name, or '' for none. A name that doesn't exist yet is created when saving.
  category: string;
  confidence: 'HIGH' | 'LOW';
  warnings: string[];
  duplicateOf: DuplicateOf | null;
}

// The codes of the two languages, which decide how a word is capitalized.
export interface ReviewLanguages {
  targetLanguageCode: string;
  nativeLanguageCode: string;
}

export function toReviewRow(
  item: PhotoImportItem,
  languages: ReviewLanguages,
): ReviewRow {
  return {
    // Words already in the bank start unticked: the learner has to ask for them ("Add anyway").
    included: item.duplicateOf === null,
    // Shown as they will be saved: lowercase for a word, a capital for an expression.
    targetTerm: normalizeTermCase(item.targetTerm, {
      languageCode: languages.targetLanguageCode,
      partOfSpeech: item.partOfSpeech,
    }),
    nativeTerm: normalizeTermCase(item.nativeTerm, {
      languageCode: languages.nativeLanguageCode,
      partOfSpeech: item.partOfSpeech,
    }),
    partOfSpeech: item.partOfSpeech,
    transliteration: item.transliteration,
    notes: item.notes ?? '',
    exampleSentence: item.exampleSentence,
    exampleTranslation: item.exampleTranslation,
    category: normalizeCategoryName(item.suggestedCategory?.name ?? ''),
    confidence: item.confidence,
    warnings: item.warnings,
    duplicateOf: item.duplicateOf,
  };
}

// Messages for the codes produced by the server's checks. Codes not listed here are not shown
// (for example the ones about a category suggestion, which the category field already reflects).
const WARNING_MESSAGES: Record<string, string> = {
  empty_term: 'A word or its meaning is missing.',
  target_term_not_arabic_script:
    "The word doesn't look like Arabic. The two columns may be swapped.",
  native_term_contains_arabic_script:
    'The meaning contains Arabic. The two columns may be swapped.',
  transliteration_empty: 'No pronunciation guide was made for this one.',
  transliteration_not_plain_ascii:
    'The pronunciation guide has unusual characters.',
  example_sentence_not_arabic_script: "The example sentence isn't in Arabic.",
  example_sentence_missing_target_term:
    'The example sentence may not use this exact form of the word.',
  example_translation_missing: 'The example sentence has no translation.',
  duplicate_in_photo: 'This word appears more than once on the page.',
};

export function describeWarnings(row: ReviewRow): string[] {
  const messages: string[] = [];
  if (row.confidence === 'LOW') {
    messages.push('Hard to read. Check it against your page.');
  }
  for (const code of row.warnings) {
    const message = WARNING_MESSAGES[code];
    if (message) {
      messages.push(message);
    }
  }
  return messages;
}

export function needsAttention(row: ReviewRow): boolean {
  return describeWarnings(row).length > 0;
}

// A ticked entry can only be saved with both a word and a meaning.
export function isRowValid(row: ReviewRow): boolean {
  return row.targetTerm.trim() !== '' && row.nativeTerm.trim() !== '';
}

function blankToUndefined(value: string): string | undefined {
  const trimmed = value.trim();
  return trimmed === '' ? undefined : trimmed;
}

export function toBulkItem(
  row: ReviewRow,
  promptVersion: string,
): BulkVocabularyItemInput {
  const category = row.category.trim();
  return {
    targetTerm: row.targetTerm.trim(),
    nativeTerm: row.nativeTerm.trim(),
    partOfSpeech: row.partOfSpeech,
    transliteration: blankToUndefined(row.transliteration),
    notes: blankToUndefined(row.notes),
    exampleSentence: blankToUndefined(row.exampleSentence),
    exampleTranslation: blankToUndefined(row.exampleTranslation),
    source: 'PHOTO',
    promptVersion,
    categoryNames: category ? [normalizeCategoryName(category)] : [],
  };
}

// Entries that will be added, grouped by their current category. Used for the quick-select
// buttons when changing categories in bulk.
export interface CategoryGroup {
  label: string;
  indices: number[];
}

export const NO_CATEGORY_LABEL = 'No category';

export function groupByCategory(rows: ReviewRow[]): CategoryGroup[] {
  const groups = new Map<string, CategoryGroup>();
  rows.forEach((row, index) => {
    if (!row.included) return;
    const name = row.category.trim();
    // Same name in different capitals is the same category.
    const key = name.toLowerCase();
    const group = groups.get(key) ?? {
      label: name || NO_CATEGORY_LABEL,
      indices: [],
    };
    group.indices.push(index);
    groups.set(key, group);
  });
  // "No category" goes last, since it isn't a category the learner chose.
  return [...groups.entries()]
    .sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : 0))
    .map(([, group]) => group);
}
