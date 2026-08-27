import { describe, it, expect } from 'vitest';
import { ANALYSIS_LANGUAGES } from './languages';
import { resolveLocale } from './locale';

describe('ANALYSIS_LANGUAGES', () => {
  it('covers the whole ISO 639-1 set, so no writer is left out', () => {
    expect(ANALYSIS_LANGUAGES.length).toBe(184);
  });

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

  it('names every language instead of echoing its code', () => {
    // The bundled ICU cannot name a quarter of these, and would hand back the tag itself. Compared
    // case-insensitively, since a capitalised "Ss" is still the code and not a name.
    for (const { tag, label } of ANALYSIS_LANGUAGES) {
      expect(label.toLowerCase()).not.toBe(tag);
      expect(label.trim()).not.toBe('');
    }
  });

  it('gives every entry a label of its own, so no two rows look alike', () => {
    const labels = ANALYSIS_LANGUAGES.map((l) => l.label);
    expect(new Set(labels).size).toBe(labels.length);
  });

  it('tells apart two languages ICU names alike', () => {
    const labels = ANALYSIS_LANGUAGES.map((l) => l.label);
    expect(labels).toContain('Akan (ak)');
    expect(labels).toContain('Akan (tw)');
  });

  it('names a language in itself rather than in English', () => {
    expect(ANALYSIS_LANGUAGES.find((l) => l.tag === 'fr')?.label).toBe('Français');
    expect(ANALYSIS_LANGUAGES.find((l) => l.tag === 'de')?.label).toBe('Deutsch');
  });

  it('leaves alone the scripts where sentence case does not exist', () => {
    // Capitalising Georgian yields a Mtavruli letter, which reads as a typo to a Georgian speaker.
    expect(ANALYSIS_LANGUAGES.find((l) => l.tag === 'ka')?.label).toBe('ქართული');
    expect(ANALYSIS_LANGUAGES.find((l) => l.tag === 'ar')?.label).toBe('العربية');
  });

  it('reserves the empty tag for "default", so it is not a language', () => {
    expect(ANALYSIS_LANGUAGES.some((l) => l.tag === '')).toBe(false);
  });
});
