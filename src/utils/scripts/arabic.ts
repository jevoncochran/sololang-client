import type { ScriptSupport } from './types';

// Code points are written as hex numbers: Arabic ranges are invisible and easy to break in a
// regular expression.
const cp = String.fromCodePoint;
const ARABIC_LETTERS = new RegExp(
  `[${cp(0x0621)}-${cp(0x064a)}${cp(0x066e)}-${cp(0x06d3)}]`,
  'u',
);

export const arabicScript: ScriptSupport = {
  name: 'Arabic script',
  isRtl: true,
  hasLetters: (text) => ARABIC_LETTERS.test(text),
  // The standard Arabic keyboard letters. Vowel marks are not included: they are ignored when
  // an answer is marked.
  keyboard: [
    ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج', 'د'],
    ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
    ['ئ', 'ء', 'ؤ', 'ر', 'ى', 'ة', 'و', 'ز', 'ظ', 'ذ'],
  ],
  extraKeys: ['أ', 'إ', 'آ'],
};
