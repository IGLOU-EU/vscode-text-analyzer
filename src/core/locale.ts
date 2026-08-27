// Resolves which language the text is analysed in. Segmentation rules are language-dependent,
// so this answer is always explicit: a user override first, the editor language otherwise.
// Detecting the language from the content itself is deliberately out of scope.

const FALLBACK = 'en';

/** Pick the analysis locale, guaranteeing a tag `Intl` accepts. */
export function resolveLocale(override: string, editorLanguage: string): string {
  const candidate = override.trim();
  if (isUsable(candidate)) return candidate;
  const editor = editorLanguage.trim();
  if (isUsable(editor)) return editor;
  return FALLBACK;
}

/** The bare language subtag, lowercased, for looking up language-specific rules. */
export function baseLanguage(locale: string): string {
  return locale.split('-')[0].toLowerCase();
}

// Intl throws a RangeError on a malformed tag, which is the only reliable validity check.
function isUsable(tag: string): boolean {
  if (tag === '') return false;
  try {
    Intl.getCanonicalLocales(tag);
    return true;
  } catch {
    return false;
  }
}
