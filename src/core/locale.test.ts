import { describe, it, expect } from 'vitest';
import { resolveLocale, baseLanguage } from './locale';

describe('resolveLocale', () => {
  it('prefers the explicit override over the editor language', () => {
    expect(resolveLocale('fr', 'en')).toBe('fr');
  });

  it('falls back to the editor language when no override is set', () => {
    expect(resolveLocale('', 'de')).toBe('de');
  });

  it('ignores an override made of whitespace', () => {
    expect(resolveLocale('   ', 'en-GB')).toBe('en-GB');
  });

  it('trims a padded override', () => {
    expect(resolveLocale('  fr-CA  ', 'en')).toBe('fr-CA');
  });

  it('rejects a malformed override and uses the editor language instead', () => {
    expect(resolveLocale('not a locale!', 'fr')).toBe('fr');
  });

  it('falls back to English when both the override and the editor language are unusable', () => {
    expect(resolveLocale('!!', '@@')).toBe('en');
  });

  it('falls back to English when the editor language is empty', () => {
    expect(resolveLocale('', '')).toBe('en');
  });
});

describe('baseLanguage', () => {
  it('keeps a bare language tag as is', () => {
    expect(baseLanguage('fr')).toBe('fr');
  });

  it('drops the region subtag', () => {
    expect(baseLanguage('fr-CA')).toBe('fr');
  });

  it('lowercases the tag so it can be compared', () => {
    expect(baseLanguage('EN-GB')).toBe('en');
  });

  it('returns an empty string for an empty tag', () => {
    expect(baseLanguage('')).toBe('');
  });
});
