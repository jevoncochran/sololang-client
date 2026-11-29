/**
 * Renders a language's display name using built-in locale data (matching the
 * Language model's design: codes are stored, not translated names).
 * Defaults to English since the rest of the UI isn't localized yet either.
 */
export function getLanguageDisplayName(code: string, locale = 'en') {
  try {
    return (
      new Intl.DisplayNames([locale], { type: 'language' }).of(code) ?? code
    );
  } catch {
    return code;
  }
}
