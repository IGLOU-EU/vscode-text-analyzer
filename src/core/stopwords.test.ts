import { describe, it, expect } from 'vitest';
import { isStopword, hasStopwordList } from './stopwords';

describe('hasStopwordList', () => {
  it('knows French', () => {
    expect(hasStopwordList('fr')).toBe(true);
  });

  it('knows English', () => {
    expect(hasStopwordList('en')).toBe(true);
  });

  it('accepts a regional variant', () => {
    expect(hasStopwordList('fr-CA')).toBe(true);
  });

  it('reports an unsupported language rather than pretending', () => {
    expect(hasStopwordList('de')).toBe(false);
  });

  it('reports an empty locale as unsupported', () => {
    expect(hasStopwordList('')).toBe(false);
  });
});

describe('isStopword', () => {
  it('recognises a French determiner', () => {
    expect(isStopword('le', 'fr')).toBe(true);
  });

  it('recognises a French preposition', () => {
    expect(isStopword('dans', 'fr')).toBe(true);
  });

  it('leaves a content word alone', () => {
    expect(isStopword('chat', 'fr')).toBe(false);
  });

  it('recognises an English article', () => {
    expect(isStopword('the', 'en')).toBe(true);
  });

  it('does not mix the lists across languages', () => {
    expect(isStopword('the', 'fr')).toBe(false);
    expect(isStopword('dans', 'en')).toBe(false);
  });

  it('holds the accented forms as they are normalised', () => {
    expect(isStopword('où', 'fr')).toBe(true);
    expect(isStopword('à', 'fr')).toBe(true);
  });

  it('filters nothing in an unsupported language', () => {
    expect(isStopword('der', 'de')).toBe(false);
  });

  it('rejects an empty word', () => {
    expect(isStopword('', 'fr')).toBe(false);
  });

  it('expects a normalised word, so an unfolded one does not match', () => {
    expect(isStopword('Le', 'fr')).toBe(false);
  });
});
