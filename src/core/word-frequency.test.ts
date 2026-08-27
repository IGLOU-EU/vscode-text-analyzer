import { describe, it, expect } from 'vitest';
import { rankWords } from './word-frequency';

const rank = (text: string, locale = 'fr', hideStopwords = false) =>
  rankWords(text, locale, { hideStopwords });

describe('rankWords', () => {
  it('returns nothing for an empty text', () => {
    expect(rank('')).toEqual([]);
  });

  it('returns nothing for a text without words', () => {
    expect(rank('... !?')).toEqual([]);
  });

  it('counts each word once', () => {
    expect(rank('chat chien')).toEqual([
      { word: 'chat', count: 1 },
      { word: 'chien', count: 1 },
    ]);
  });

  it('ranks the most used word first', () => {
    expect(rank('chien chat chat')).toEqual([
      { word: 'chat', count: 2 },
      { word: 'chien', count: 1 },
    ]);
  });

  it('groups the spellings of one word', () => {
    expect(rank('Chat chat CHAT')).toEqual([{ word: 'chat', count: 3 }]);
  });

  it('groups a word with its elided form', () => {
    expect(rank("L'été, cet été")).toContainEqual({ word: 'été', count: 2 });
  });

  it('breaks a tie alphabetically', () => {
    expect(rank('bravo alpha').map((w) => w.word)).toEqual(['alpha', 'bravo']);
  });

  it('sorts accented words where the language expects them', () => {
    expect(rank('zèbre écran abri').map((w) => w.word)).toEqual(['abri', 'écran', 'zèbre']);
  });

  it('keeps grammatical words by default', () => {
    expect(rank('le chat').map((w) => w.word)).toEqual(['chat', 'le']);
  });

  it('drops grammatical words when asked to', () => {
    expect(rank('le chat de la voisine', 'fr', true).map((w) => w.word)).toEqual([
      'chat',
      'voisine',
    ]);
  });

  it('drops the elided form of a grammatical word too', () => {
    // "l'" is detached, so the entry that would remain is the content word itself.
    expect(rank("l'ombre et le vent", 'fr', true).map((w) => w.word)).toEqual(['ombre', 'vent']);
  });

  it('filters with the list of the given language', () => {
    expect(rank('the cat', 'en', true).map((w) => w.word)).toEqual(['cat']);
  });

  it('filters nothing in a language with no list', () => {
    expect(rank('der Hund', 'de', true).map((w) => w.word)).toEqual(['der', 'hund']);
  });

  it('returns an empty list when every word is filtered out', () => {
    expect(rank('le la les', 'fr', true)).toEqual([]);
  });

  it('counts a hyphenated compound as one entry', () => {
    expect(rank('rendez-vous')).toEqual([{ word: 'rendez-vous', count: 1 }]);
  });
});
