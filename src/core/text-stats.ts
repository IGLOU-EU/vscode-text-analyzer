// The headline counts of a text. Everything here is derived from the text alone, so the caller
// decides beforehand what the text is: the whole document, the selection, with or without the
// front matter.

import { tokenizeWords } from './words';

export interface TextStats {
  readonly characters: number;
  readonly charactersNoSpaces: number;
  readonly words: number;
  readonly sentences: number;
  readonly paragraphs: number;
}

// A blank line ends a paragraph, and a line holding only spaces reads as blank.
const PARAGRAPH_BREAK = /\r?\n[ \t]*(?:\r?\n[ \t]*)+/;

const segmenters = new Map<string, Intl.Segmenter>();

function sentenceSegmenter(locale: string): Intl.Segmenter {
  let segmenter = segmenters.get(locale);
  if (segmenter === undefined) {
    segmenter = new Intl.Segmenter(locale, { granularity: 'sentence' });
    segmenters.set(locale, segmenter);
  }
  return segmenter;
}

export function analyzeText(text: string, locale: string): TextStats {
  const paragraphs = text.split(PARAGRAPH_BREAK).filter((p) => p.trim() !== '');
  let words = 0;
  for (const _token of tokenizeWords(text, locale)) words++;
  return {
    characters: countCharacters(text),
    charactersNoSpaces: countCharacters(text.replace(/\s/g, '')),
    words,
    sentences: paragraphs.reduce((total, p) => total + countSentences(p, locale), 0),
    paragraphs: paragraphs.length,
  };
}

// Code points, not UTF-16 units: an emoji is one character to whoever wrote it.
function countCharacters(text: string): number {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const unit = text.charCodeAt(i);
    const isHighSurrogate = unit >= 0xd800 && unit <= 0xdbff;
    if (isHighSurrogate && i + 1 < text.length) i++;
    count++;
  }
  return count;
}

// Within a paragraph, line breaks are folded to spaces first: prose is routinely hard-wrapped,
// and ICU ends a sentence at a line break, which would report one sentence per line.
function countSentences(paragraph: string, locale: string): number {
  const unwrapped = paragraph.replace(/[\r\n]/g, ' ');
  let count = 0;
  for (const sentence of sentenceSegmenter(locale).segment(unwrapped)) {
    if (sentence.segment.trim() !== '') count++;
  }
  return count;
}
