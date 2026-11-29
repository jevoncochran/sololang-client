import Papa from 'papaparse';
import type { PartOfSpeech } from '../services/api';

export interface ParsedCsv {
  headers: string[];
  rows: Record<string, string>[];
}

export function parseCsvFile(file: File): Promise<ParsedCsv> {
  return new Promise((resolve, reject) => {
    Papa.parse<Record<string, string>>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        resolve({
          headers: results.meta.fields ?? [],
          rows: results.data,
        });
      },
      error: (error: Error) => reject(error),
    });
  });
}

export type ImportField =
  | 'targetTerm'
  | 'nativeTerm'
  | 'transliteration'
  | 'partOfSpeech'
  | 'categories'
  | 'notes'
  | 'exampleSentence'
  | 'exampleTranslation'
  | 'ignore';

export const IMPORT_FIELD_LABELS: Record<ImportField, string> = {
  targetTerm: 'Word or phrase',
  nativeTerm: 'Translation',
  transliteration: 'Transliteration',
  partOfSpeech: 'Part of speech',
  categories: 'Categories',
  notes: 'Notes',
  exampleSentence: 'Example sentence',
  exampleTranslation: 'Example translation',
  ignore: 'Ignore this column',
};

// Order matters: the first field with a matching keyword wins, so the example translation comes
// before the plain translation column (whose keyword "translation" also appears in its header).
const HEADER_ALIASES: Record<Exclude<ImportField, 'ignore'>, string[]> = {
  exampleTranslation: [
    'exampletranslation',
    'sentencetranslation',
    'examplemeaning',
    'translationofexample',
  ],
  targetTerm: [
    'term',
    'word',
    'wordorphrase',
    'phrase',
    'target',
    'targetword',
    'foreignword',
    'vocabulary',
    'vocab',
  ],
  nativeTerm: [
    'translation',
    'meaning',
    'definition',
    'english',
    'nativetranslation',
    'gloss',
  ],
  transliteration: [
    'transliteration',
    'pronunciation',
    'romanization',
    'romanisation',
    'phonetic',
  ],
  partOfSpeech: ['partofspeech', 'pos', 'wordtype', 'type'],
  categories: ['category', 'categories', 'tag', 'tags', 'topic', 'topics'],
  notes: ['notes', 'note', 'comment', 'comments'],
  exampleSentence: ['examplesentence', 'example', 'sentence', 'usage'],
};

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function guessFieldForHeader(header: string): ImportField {
  const normalized = normalizeHeader(header);
  for (const [field, aliases] of Object.entries(HEADER_ALIASES) as [
    Exclude<ImportField, 'ignore'>,
    string[],
  ][]) {
    if (aliases.some((alias) => normalized.includes(alias))) {
      return field;
    }
  }
  return 'ignore';
}

const PART_OF_SPEECH_ALIASES: Record<string, PartOfSpeech> = {
  n: 'NOUN',
  noun: 'NOUN',
  nouns: 'NOUN',
  v: 'VERB',
  verb: 'VERB',
  verbs: 'VERB',
  adj: 'ADJECTIVE',
  adjective: 'ADJECTIVE',
  adv: 'ADVERB',
  adverb: 'ADVERB',
  pron: 'PRONOUN',
  pronoun: 'PRONOUN',
  prep: 'PREPOSITION',
  preposition: 'PREPOSITION',
  conj: 'CONJUNCTION',
  conjunction: 'CONJUNCTION',
  phrase: 'PHRASE',
  phrases: 'PHRASE',
  other: 'OTHER',
};

export function normalizePartOfSpeech(raw: string | undefined): PartOfSpeech {
  if (!raw) return 'OTHER';
  return PART_OF_SPEECH_ALIASES[raw.trim().toLowerCase()] ?? 'OTHER';
}

export function splitCategories(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[,;]/)
    .map((value) => value.trim())
    .filter(Boolean);
}

export interface MappedVocabularyRow {
  targetTerm: string;
  nativeTerm: string;
  partOfSpeech: PartOfSpeech;
  transliteration?: string;
  notes?: string;
  exampleSentence?: string;
  exampleTranslation?: string;
  categoryNames: string[];
  isValid: boolean;
  validationError?: string;
}

export function mapRow(
  row: Record<string, string>,
  mapping: Record<string, ImportField>,
): MappedVocabularyRow {
  const valuesByField: Partial<Record<ImportField, string>> = {};
  for (const [header, field] of Object.entries(mapping)) {
    if (field === 'ignore') continue;
    const value = row[header]?.trim();
    if (value) {
      valuesByField[field] = value;
    }
  }

  const targetTerm = valuesByField.targetTerm ?? '';
  const nativeTerm = valuesByField.nativeTerm ?? '';
  const isValid = Boolean(targetTerm && nativeTerm);

  return {
    targetTerm,
    nativeTerm,
    partOfSpeech: normalizePartOfSpeech(valuesByField.partOfSpeech),
    transliteration: valuesByField.transliteration,
    notes: valuesByField.notes,
    exampleSentence: valuesByField.exampleSentence,
    exampleTranslation: valuesByField.exampleTranslation,
    categoryNames: splitCategories(valuesByField.categories),
    isValid,
    validationError: isValid ? undefined : 'Missing word/phrase or translation',
  };
}
