// Turns text into words, using Intl.Segmenter so the boundaries follow the language rules ICU
// already knows. Two deliberate departures from raw ICU output, both about how a writer reads
// their own text: a hyphenated compound is one word, and a French elision counts with the word
// it leans on ("l'été" ranks under "été").

import { baseLanguage } from './locale';

/** One word, as written and as counted. Positions are absolute document offsets. */
export interface WordToken {
  readonly text: string;
  readonly normalized: string;
  readonly start: number;
  readonly end: number;
}

// A word-outil that elides in French. Restricted to forms that are standalone words once the
// apostrophe is removed, which is why "aujourd'", "quelqu'" and "presqu'" are absent: splitting
// them would leave "hui", "un" and "île" and lose the actual word.
const ELISIONS = ['l', 'd', 'j', 'm', 't', 's', 'n', 'c', 'qu', 'jusqu', 'lorsqu', 'puisqu', 'quoiqu'];

const APOSTROPHE = "'";
const TYPOGRAPHIC_APOSTROPHE = '’';

// Cached per locale: building a segmenter is expensive and analysis runs on every keystroke.
const segmenters = new Map<string, Intl.Segmenter>();

function wordSegmenter(locale: string): Intl.Segmenter {
  let segmenter = segmenters.get(locale);
  if (segmenter === undefined) {
    segmenter = new Intl.Segmenter(locale, { granularity: 'word' });
    segmenters.set(locale, segmenter);
  }
  return segmenter;
}

/**
 * Yield the words of `text`, positions shifted by `offset` so they address the whole document.
 * A generator: a novel holds hundreds of thousands of words and no caller needs them all at once.
 */
export function* tokenizeWords(text: string, locale: string, offset = 0): Generator<WordToken> {
  let start = -1; // start of the word being built, -1 when there is none
  let end = -1;
  let pendingHyphen = false;

  for (const segment of wordSegmenter(locale).segment(text)) {
    if (segment.isWordLike) {
      if (start === -1) start = segment.index;
      end = segment.index + segment.segment.length;
      pendingHyphen = false;
      continue;
    }
    // A single hyphen between two words joins them; hold it until the next segment decides.
    if (start !== -1 && !pendingHyphen && segment.segment === '-') {
      pendingHyphen = true;
      continue;
    }
    if (start !== -1) {
      yield token(text, start, end, locale, offset);
      start = -1;
    }
    pendingHyphen = false;
  }
  if (start !== -1) yield token(text, start, end, locale, offset);
}

function token(text: string, start: number, end: number, locale: string, offset: number): WordToken {
  const raw = text.slice(start, end);
  return { text: raw, normalized: normalizeWord(raw, locale), start: start + offset, end: end + offset };
}

/** Fold a word to the form it is counted and matched under. */
export function normalizeWord(word: string, locale: string): string {
  const folded = word.replaceAll(TYPOGRAPHIC_APOSTROPHE, APOSTROPHE).toLocaleLowerCase(locale);
  if (baseLanguage(locale) !== 'fr') return folded;
  return dropElisions(folded);
}

// "j'l'ai" is two elisions deep, so this repeats until the head is no longer an elided form.
function dropElisions(word: string): string {
  let result = word;
  for (;;) {
    const cut = result.indexOf(APOSTROPHE);
    // Nothing after the apostrophe means the elision IS the word: keep it rather than return "".
    if (cut === -1 || cut === result.length - 1) return result;
    if (!ELISIONS.includes(result.slice(0, cut))) return result;
    result = result.slice(cut + 1);
  }
}
