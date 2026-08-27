import { describe, it, expect } from 'vitest';
import { ANALYSIS_LANGUAGES } from './languages';
import { resolveLocale } from './locale';

describe('ANALYSIS_LANGUAGES', () => {
  it('offers a tag Intl accepts for every entry', () => {
    // A typo such as "português" instead of "pt" would silently fall back to English at runtime.
    for (const { tag } of ANALYSIS_LANGUAGES) {
      expect(resolveLocale(tag, 'zz-invalid')).toBe(tag);
    }
  });

  it('lists each language once', () => {
    const tags = ANALYSIS_LANGUAGES.map((l) => l.tag);
    expect(new Set(tags).size).toBe(tags.length);
  });

  it('labels every entry', () => {
    for (const { label } of ANALYSIS_LANGUAGES) {
      expect(label.trim()).not.toBe('');
    }
  });

  it('reserves the empty tag for "follow the setting", so it is not a language', () => {
    expect(ANALYSIS_LANGUAGES.some((l) => l.tag === '')).toBe(false);
  });
});
