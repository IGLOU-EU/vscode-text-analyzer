// The word list the panel shows: every word of the text with how often it appears, most used
// first. It is the working end of the tool, the one that makes a tic of language visible.

import { tokenizeWords } from './words';
import { isStopword } from './stopwords';

export interface WordCount {
  readonly word: string;
  readonly count: number;
}

export interface RankOptions {
  readonly hideStopwords: boolean;
}

export function rankWords(text: string, locale: string, options: RankOptions): WordCount[] {
  const counts = new Map<string, number>();
  for (const token of tokenizeWords(text, locale)) {
    if (options.hideStopwords && isStopword(token.normalized, locale)) continue;
    counts.set(token.normalized, (counts.get(token.normalized) ?? 0) + 1);
  }

  // Alphabetical order breaks ties so the list never reshuffles between two identical texts.
  // The collator is what puts "écran" between "abri" and "zèbre" rather than after them.
  const collator = new Intl.Collator(locale);
  return [...counts]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || collator.compare(a.word, b.word));
}
