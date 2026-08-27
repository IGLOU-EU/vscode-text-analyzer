import { describe, it, expect } from 'vitest';
import { ANALYSIS_LANGUAGE_TAGS, analysisLanguages } from './languages';
import { resolveLocale } from './locale';

describe('ANALYSIS_LANGUAGE_TAGS', () => {
  it('offers a tag Intl accepts for every entry', () => {
    // A typo such as "português" instead of "pt" would silently fall back to English at runtime.
    for (const tag of ANALYSIS_LANGUAGE_TAGS) {
      expect(resolveLocale(tag, 'zz-invalid')).toBe(tag);
    }
  });

  it('lists each language once', () => {
    expect(new Set(ANALYSIS_LANGUAGE_TAGS).size).toBe(ANALYSIS_LANGUAGE_TAGS.length);
  });

  it('reserves the empty tag for "default", so it is not a language', () => {
    expect(ANALYSIS_LANGUAGE_TAGS).not.toContain('');
  });

  it('covers the whole ISO 639-1 set, so no writer is left out', () => {
    expect(ANALYSIS_LANGUAGE_TAGS.length).toBe(184);
  });
});

describe('analysisLanguages', () => {
  it('names every language, leaving none as a bare code', () => {
    for (const { tag, label } of analysisLanguages('en')) {
      expect(label).not.toBe(tag);
      expect(label.trim()).not.toBe('');
    }
  });

  it('names the languages in the interface language', () => {
    const inFrench = analysisLanguages('fr').find((l) => l.tag === 'de');
    expect(inFrench?.label).toBe('Allemand');
  });

  it('capitalises a language that names itself in lower case', () => {
    expect(analysisLanguages('fr').find((l) => l.tag === 'fr')?.label).toBe('Français');
  });

  it('sorts the list for the interface language', () => {
    const labels = analysisLanguages('fr').map((l) => l.label);
    const collator = new Intl.Collator('fr');
    expect(labels).toEqual([...labels].sort((a, b) => collator.compare(a, b)));
  });

  it('keeps every tag when it renames them', () => {
    expect(analysisLanguages('en').map((l) => l.tag).sort()).toEqual([...ANALYSIS_LANGUAGE_TAGS].sort());
  });

  it('tells apart two languages ICU names alike', () => {
    // "ak" and "tw" are both Akan, and two identical rows are two rows nobody can choose between.
    const labels = analysisLanguages('en').map((l) => l.label);
    expect(new Set(labels).size).toBe(labels.length);
    expect(labels).toContain('Akan (ak)');
    expect(labels).toContain('Akan (tw)');
  });

  it('leaves an unambiguous label untouched by the disambiguation', () => {
    expect(analysisLanguages('en').find((l) => l.tag === 'fr')?.label).toBe('French');
  });
});
