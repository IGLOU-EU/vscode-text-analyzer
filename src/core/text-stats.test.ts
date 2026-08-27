import { describe, it, expect } from 'vitest';
import { analyzeText } from './text-stats';

describe('analyzeText', () => {
  it('counts everything at zero for an empty text', () => {
    expect(analyzeText('', 'fr')).toEqual({
      characters: 0,
      charactersNoSpaces: 0,
      words: 0,
      sentences: 0,
      paragraphs: 0,
    });
  });

  it('counts nothing but characters in whitespace', () => {
    const stats = analyzeText('  \n\n  \t', 'fr');
    expect(stats.characters).toBe(7);
    expect(stats.charactersNoSpaces).toBe(0);
    expect(stats.words).toBe(0);
    expect(stats.sentences).toBe(0);
    expect(stats.paragraphs).toBe(0);
  });

  it('counts the characters of a plain sentence', () => {
    const stats = analyzeText('Le chat dort.', 'fr');
    expect(stats.characters).toBe(13);
    expect(stats.charactersNoSpaces).toBe(11);
  });

  it('counts an accented letter once', () => {
    expect(analyzeText('été', 'fr').characters).toBe(3);
  });

  it('counts an astral character once, not as its two code units', () => {
    expect(analyzeText('a🙂b', 'fr').characters).toBe(3);
  });

  it('counts the words of a sentence', () => {
    expect(analyzeText('Le chat dort.', 'fr').words).toBe(3);
  });

  it('counts a sentence with no final punctuation', () => {
    expect(analyzeText('Une phrase sans point', 'fr').sentences).toBe(1);
  });

  it('counts one sentence per terminator', () => {
    expect(analyzeText('Oui ! Non ? Peut-être.', 'fr').sentences).toBe(3);
  });

  it('does not end a sentence at a wrapped line break', () => {
    // Prose is routinely hard-wrapped at 80 columns; ICU treats a line break as a sentence
    // terminator, which would report one sentence per line.
    expect(analyzeText('Une phrase assez longue\npour tenir sur deux lignes.', 'fr').sentences).toBe(1);
  });

  it('does not merge the sentences of two paragraphs', () => {
    expect(analyzeText('Sans ponctuation\n\nNi ici', 'fr').sentences).toBe(2);
  });

  it('counts a single paragraph', () => {
    expect(analyzeText('Une ligne\nUne autre', 'fr').paragraphs).toBe(1);
  });

  it('separates paragraphs on a blank line', () => {
    expect(analyzeText('Premier\n\nSecond', 'fr').paragraphs).toBe(2);
  });

  it('treats a run of blank lines as a single separator', () => {
    expect(analyzeText('Premier\n\n\n\nSecond', 'fr').paragraphs).toBe(2);
  });

  it('treats a line of spaces as a blank line', () => {
    expect(analyzeText('Premier\n   \nSecond', 'fr').paragraphs).toBe(2);
  });

  it('ignores the blank lines around the text', () => {
    expect(analyzeText('\n\nSeul\n\n', 'fr').paragraphs).toBe(1);
  });

  it('handles CRLF line endings', () => {
    const stats = analyzeText('Premier\r\n\r\nSecond', 'fr');
    expect(stats.paragraphs).toBe(2);
    expect(stats.words).toBe(2);
  });

  it('follows the locale for word boundaries', () => {
    expect(analyzeText("L'été", 'fr').words).toBe(1);
  });
});
