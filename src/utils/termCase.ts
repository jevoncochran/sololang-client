import type { PartOfSpeech } from '../services/api';

/**
 * How a word or phrase is capitalized when it is saved. The server applies the same rule when a
 * word goes into the bank (normalizeTermCase in sololang-server); this copy is so the review
 * screen shows the form that will be saved. Keep the two in step.
 *
 *  - A phrase, or anything that ends like a sentence ("Fine.", "Where are you from?"), is an
 *    expression: a capital first letter, the rest as written (all-capitals is lowercased first).
 *  - Any other part of speech is a word and is lowercase, even with several words ("to eat").
 *  - With no part of speech, or "other", more than one word means an expression.
 *  - German capitalizes nouns: a single noun gets a capital, other single words are lowercase.
 *  - Writing without upper and lower case (Arabic, ...) is left alone.
 *
 * Never use this on a transliteration: in the Arabic scheme a capital letter is a heavy consonant.
 */
const NOUNS_ARE_CAPITALIZED = new Set(['de', 'lb']);

function languageKey(code: string): string {
  return code.trim().toLowerCase().split(/[-_]/)[0];
}

function lower(text: string, locale: string): string {
  try {
    return text.toLocaleLowerCase(locale || undefined);
  } catch {
    return text.toLowerCase();
  }
}

function upper(text: string, locale: string): string {
  try {
    return text.toLocaleUpperCase(locale || undefined);
  } catch {
    return text.toUpperCase();
  }
}

function capitalizeFirstLetter(text: string, locale: string): string {
  const match = /\p{L}/u.exec(text);
  if (!match) return text;
  const letter = match[0];
  const capital = upper(letter, locale);
  if (capital.length !== letter.length) return text;
  return (
    text.slice(0, match.index) +
    capital +
    text.slice(match.index + letter.length)
  );
}

// Ends like a sentence: . ! ? and their equivalents, with any closing quote or bracket after.
const SENTENCE_END = /[.!?…‽؟。！？]["')\]»”’]*$/u;

function isExpression(
  text: string,
  wordCount: number,
  partOfSpeech: PartOfSpeech | undefined,
): boolean {
  if (SENTENCE_END.test(text)) return true;
  if (partOfSpeech === 'PHRASE') return true;
  if (partOfSpeech === undefined || partOfSpeech === 'OTHER') {
    return wordCount > 1;
  }
  return false;
}

export function normalizeTermCase(
  text: string,
  options: { languageCode: string; partOfSpeech?: PartOfSpeech },
): string {
  const tidy = text.normalize('NFC').split(/\s+/).filter(Boolean).join(' ');
  const language = languageKey(options.languageCode);

  if (lower(tidy, language) === upper(tidy, language)) return tidy;

  const wordCount = tidy
    .split(' ')
    .filter((word) => /\p{L}/u.test(word)).length;
  const wasShouted = tidy === upper(tidy, language);

  if (isExpression(tidy, wordCount, options.partOfSpeech)) {
    return capitalizeFirstLetter(
      wasShouted ? lower(tidy, language) : tidy,
      language,
    );
  }

  if (NOUNS_ARE_CAPITALIZED.has(language) && options.partOfSpeech === 'NOUN') {
    if (wordCount <= 1) {
      return capitalizeFirstLetter(lower(tidy, language), language);
    }
    return wasShouted
      ? capitalizeFirstLetter(lower(tidy, language), language)
      : tidy;
  }

  return lower(tidy, language);
}
