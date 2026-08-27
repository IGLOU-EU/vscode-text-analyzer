// Grammatical words, the ones that top every frequency list and say nothing about a text. Hiding
// them is what makes repeated content words visible, so the panel offers it as a toggle.
//
// The lists hold NORMALISED forms (lowercase, elision already detached by normalizeWord), which
// is why "l'" and "d'" are absent: they never reach this point. Only French and English ship,
// because those are the languages the author writes in; any other language filters nothing rather
// than filtering wrongly.

import { baseLanguage } from './locale';

// Accents are meaningful and normalizeWord preserves them, so each word appears in its correct
// spelling only. "a"/"à" and "ou"/"où" are two words each, not two spellings of one.
const FRENCH = [
  'a', 'afin', 'ai', 'aie', 'ainsi', 'ait', 'alors', 'après', 'as', 'assez', 'au', 'aucun',
  'aucune', 'auquel', 'aura', 'aurai', 'auraient', 'aurais', 'aurait', 'auront', 'aussi', 'autant',
  'autre', 'autres', 'aux', 'auxquels', 'avaient', 'avais', 'avait', 'avant', 'avec', 'avez',
  'aviez', 'avions', 'avons', 'ayant', 'beaucoup', 'bien', 'car', 'ce', 'ceci', 'cela', 'celle',
  'celles', 'celui', 'cependant', 'ces', 'cet', 'cette', 'ceux', 'chaque', 'chez', 'comme',
  'comment', 'dans', 'de', 'dedans', 'dehors', 'déjà', 'depuis', 'des', 'dès', 'desquels',
  'dessous', 'dessus', 'doit', 'donc', 'dont', 'du', 'duquel', 'durant', 'elle', 'elles', 'en',
  'encore', 'entre', 'envers', 'es', 'est', 'et', 'étaient', 'étais', 'était', 'étant', 'etc',
  'été', 'êtes', 'être', 'eu', 'eux', 'furent', 'fut', 'hors', 'ici', 'il', 'ils', 'je', 'jusque',
  'la', 'laquelle', 'le', 'lequel', 'les', 'lesquels', 'leur', 'leurs', 'lors', 'lorsque', 'lui',
  'ma', 'mais', 'malgré', 'me', 'même', 'mêmes', 'mes', 'moi', 'moins', 'mon', 'ne', 'ni', 'non',
  'nos', 'notre', 'nous', 'on', 'ont', 'or', 'ou', 'où', 'par', 'parce', 'parmi', 'pas', 'pendant',
  'peu', 'peut', 'plus', 'plutôt', 'pour', 'pourquoi', 'près', 'puis', 'puisque', 'quand', 'quant',
  'que', 'quel', 'quelle', 'quelles', 'quels', 'qui', 'quoi', 'quoique', 'sa', 'sans', 'se',
  'selon', 'sera', 'seraient', 'serait', 'seront', 'ses', 'si', 'soi', 'soit', 'son', 'sont',
  'sous', 'suis', 'sur', 'ta', 'tandis', 'tant', 'te', 'tel', 'telle', 'tes', 'toi', 'ton',
  'toujours', 'tous', 'tout', 'toute', 'toutes', 'très', 'trop', 'tu', 'un', 'une', 'vers',
  'voici', 'voilà', 'vos', 'votre', 'vous', 'y', 'à', 'ça',
] as const;

const ENGLISH = [
  'a', 'about', 'above', 'after', 'again', 'against', 'all', 'am', 'an', 'and', 'any', 'are',
  "aren't", 'as', 'at', 'be', 'because', 'been', 'before', 'being', 'below', 'between', 'both',
  'but', 'by', "can't", 'cannot', 'could', "couldn't", 'did', "didn't", 'do', 'does', "doesn't",
  'doing', "don't", 'down', 'during', 'each', 'few', 'for', 'from', 'further', 'had', "hadn't",
  'has', "hasn't", 'have', "haven't", 'having', 'he', 'her', 'here', 'hers', 'herself', 'him',
  'himself', 'his', 'how', 'i', 'if', 'in', 'into', 'is', "isn't", 'it', "it's", 'its', 'itself',
  "let's", 'me', 'more', 'most', "mustn't", 'my', 'myself', 'no', 'nor', 'not', 'of', 'off', 'on',
  'once', 'only', 'or', 'other', 'ought', 'our', 'ours', 'ourselves', 'out', 'over', 'own', 'same',
  "shan't", 'she', 'should', "shouldn't", 'so', 'some', 'such', 'than', 'that', 'the', 'their',
  'theirs', 'them', 'themselves', 'then', 'there', 'these', 'they', 'this', 'those', 'through',
  'to', 'too', 'under', 'until', 'up', 'very', 'was', "wasn't", 'we', 'were', "weren't", 'what',
  'when', 'where', 'which', 'while', 'who', 'whom', 'why', 'with', "won't", 'would', "wouldn't",
  'you', 'your', 'yours', 'yourself', 'yourselves',
] as const;

const LISTS = new Map<string, ReadonlySet<string>>([
  ['fr', new Set<string>(FRENCH)],
  ['en', new Set<string>(ENGLISH)],
]);

/** Whether a list exists for this locale, so the UI can say the filter is unavailable. */
export function hasStopwordList(locale: string): boolean {
  return LISTS.has(baseLanguage(locale));
}

/** Whether `normalized` (as produced by normalizeWord) is a grammatical word of this locale. */
export function isStopword(normalized: string, locale: string): boolean {
  return LISTS.get(baseLanguage(locale))?.has(normalized) ?? false;
}
