import { describe, it, expect } from 'vitest';
import { tokenizeWords, normalizeWord } from './words';

const tokens = (text: string, locale = 'fr', offset = 0) => [...tokenizeWords(text, locale, offset)];
const texts = (text: string, locale = 'fr') => tokens(text, locale).map((t) => t.text);

describe('tokenizeWords', () => {
  it('reports each word with its absolute position', () => {
    expect(tokens('Le chat')).toEqual([
      { text: 'Le', normalized: 'le', start: 0, end: 2 },
      { text: 'chat', normalized: 'chat', start: 3, end: 7 },
    ]);
  });

  it('shifts every position by the given offset', () => {
    expect(tokens('Le chat', 'fr', 10).map((t) => [t.start, t.end])).toEqual([
      [10, 12],
      [13, 17],
    ]);
  });

  it('finds no word in an empty text', () => {
    expect(tokens('')).toEqual([]);
  });

  it('finds no word in punctuation alone', () => {
    expect(tokens('... !? --- «»')).toEqual([]);
  });

  it('counts a number as a word', () => {
    expect(texts('il a 42 ans')).toEqual(['il', 'a', '42', 'ans']);
  });

  it('keeps a hyphenated compound as one word', () => {
    expect(tokens('peut-être')).toEqual([{ text: 'peut-être', normalized: 'peut-être', start: 0, end: 9 }]);
  });

  it('keeps a compound of three parts together', () => {
    expect(texts('un rez-de-chaussée')).toEqual(['un', 'rez-de-chaussée']);
  });

  it('does not join words across a spaced hyphen', () => {
    expect(texts('mot - mot')).toEqual(['mot', 'mot']);
  });

  it('does not join words across an em dash', () => {
    expect(texts('mot — mot')).toEqual(['mot', 'mot']);
  });

  it('does not join words across a double hyphen', () => {
    expect(texts('mot--mot')).toEqual(['mot', 'mot']);
  });

  it('drops a trailing hyphen from the word it follows', () => {
    expect(tokens('mot-')).toEqual([{ text: 'mot', normalized: 'mot', start: 0, end: 3 }]);
  });

  it('keeps the elided article inside the written word', () => {
    expect(tokens("L'été")).toEqual([{ text: "L'été", normalized: 'été', start: 0, end: 5 }]);
  });

  it('splits on line breaks', () => {
    expect(texts('un\ndeux\r\ntrois')).toEqual(['un', 'deux', 'trois']);
  });
});

describe('normalizeWord', () => {
  it('folds the case', () => {
    expect(normalizeWord('CHAT', 'fr')).toBe('chat');
  });

  it('keeps accents, which carry meaning in French', () => {
    expect(normalizeWord('Été', 'fr')).toBe('été');
  });

  it('treats a typographic apostrophe like a typed one', () => {
    expect(normalizeWord('c’est', 'fr')).toBe(normalizeWord("c'est", 'fr'));
  });

  it('detaches an elided article so it counts with the bare word', () => {
    expect(normalizeWord("L'été", 'fr')).toBe('été');
  });

  it('detaches a multi-letter elision', () => {
    expect(normalizeWord("jusqu'ici", 'fr')).toBe('ici');
  });

  it('detaches a chain of elisions', () => {
    expect(normalizeWord("j'l'ai", 'fr')).toBe('ai');
  });

  it('leaves a word whose prefix is not an elided form', () => {
    expect(normalizeWord("aujourd'hui", 'fr')).toBe("aujourd'hui");
  });

  it('leaves quelqu, which is not a standalone word', () => {
    expect(normalizeWord("quelqu'un", 'fr')).toBe("quelqu'un");
  });

  it('leaves presqu, which is not a standalone word', () => {
    expect(normalizeWord("presqu'île", 'fr')).toBe("presqu'île");
  });

  it('keeps a dangling elision, so the word never vanishes', () => {
    expect(normalizeWord("d'", 'fr')).toBe("d'");
  });

  it('leaves English contractions alone', () => {
    expect(normalizeWord("don't", 'en')).toBe("don't");
  });

  it('applies the elision rule to French only', () => {
    expect(normalizeWord("L'été", 'en')).toBe("l'été");
  });

  it('applies the elision rule to any French region', () => {
    expect(normalizeWord("L'été", 'fr-CA')).toBe('été');
  });

  it('returns an empty string for an empty word', () => {
    expect(normalizeWord('', 'fr')).toBe('');
  });
});
