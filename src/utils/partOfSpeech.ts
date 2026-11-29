import type { PartOfSpeech } from '../services/api';

export const PARTS_OF_SPEECH: PartOfSpeech[] = [
  'NOUN',
  'VERB',
  'ADJECTIVE',
  'ADVERB',
  'PRONOUN',
  'PREPOSITION',
  'CONJUNCTION',
  'PHRASE',
  'OTHER',
];

export function formatPartOfSpeech(pos: PartOfSpeech) {
  return pos.charAt(0) + pos.slice(1).toLowerCase();
}
