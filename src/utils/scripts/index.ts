import { arabicScript } from './arabic';
import type { ScriptSupport } from './types';

export type { ScriptSupport } from './types';

const SCRIPTS_BY_LANGUAGE: Record<string, ScriptSupport> = {
  ar: arabicScript,
};

// "ar-EG", "AR" and "ar_EG" are all "ar".
export function getScriptSupport(languageCode: string): ScriptSupport | null {
  const key = languageCode.trim().toLowerCase().split(/[-_]/)[0];
  return SCRIPTS_BY_LANGUAGE[key] ?? null;
}
