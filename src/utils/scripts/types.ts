/**
 * What the app knows about a language that is written in its own script and needs special help
 * with typing. To support another script (Cyrillic, Devanagari, ...), add a file next to
 * arabic.ts and register it in index.ts. A language with no entry uses the computer's own
 * keyboard and is not checked for its script.
 */
export interface ScriptSupport {
  // How to refer to the script in messages: "Arabic script".
  name: string;
  isRtl: boolean;
  // Whether the text contains any letters of this script.
  hasLetters: (text: string) => boolean;
  // Rows of keys for the on-screen keyboard, top row first.
  keyboard: string[][];
  // Extra keys under the letters (hamza forms and the like), if any.
  extraKeys?: string[];
}
