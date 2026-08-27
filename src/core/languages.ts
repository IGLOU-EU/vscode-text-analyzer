// The languages the pickers offer. Every ISO 639-1 code is listed, because a writer whose language
// is missing from the list has no way in, and segmentation works for all of them: ICU applies the
// Unicode rules to any valid tag. The setting still accepts a tag typed by hand, so a regional
// variant or a three-letter code is never out of reach either.
//
// Names are not stored. They come from Intl.DisplayNames at runtime, in the interface language,
// which keeps the list translated without a single string to maintain.

export interface AnalysisLanguage {
  readonly tag: string;
  readonly label: string;
}

export const ANALYSIS_LANGUAGE_TAGS: readonly string[] = [
  'aa', 'ab', 'ae', 'af', 'ak', 'am', 'an', 'ar', 'as', 'av', 'ay', 'az',
  'ba', 'be', 'bg', 'bh', 'bi', 'bm', 'bn', 'bo', 'br', 'bs', 'ca', 'ce',
  'ch', 'co', 'cr', 'cs', 'cu', 'cv', 'cy', 'da', 'de', 'dv', 'dz', 'ee',
  'el', 'en', 'eo', 'es', 'et', 'eu', 'fa', 'ff', 'fi', 'fj', 'fo', 'fr',
  'fy', 'ga', 'gd', 'gl', 'gn', 'gu', 'gv', 'ha', 'he', 'hi', 'ho', 'hr',
  'ht', 'hu', 'hy', 'hz', 'ia', 'id', 'ie', 'ig', 'ii', 'ik', 'io', 'is',
  'it', 'iu', 'ja', 'jv', 'ka', 'kg', 'ki', 'kj', 'kk', 'kl', 'km', 'kn',
  'ko', 'kr', 'ks', 'ku', 'kv', 'kw', 'ky', 'la', 'lb', 'lg', 'li', 'ln',
  'lo', 'lt', 'lu', 'lv', 'mg', 'mh', 'mi', 'mk', 'ml', 'mn', 'mr', 'ms',
  'mt', 'my', 'na', 'nb', 'nd', 'ne', 'ng', 'nl', 'nn', 'no', 'nr', 'nv',
  'ny', 'oc', 'oj', 'om', 'or', 'os', 'pa', 'pi', 'pl', 'ps', 'pt', 'qu',
  'rm', 'rn', 'ro', 'ru', 'rw', 'sa', 'sc', 'sd', 'se', 'sg', 'si', 'sk',
  'sl', 'sm', 'sn', 'so', 'sq', 'sr', 'ss', 'st', 'su', 'sv', 'sw', 'ta',
  'te', 'tg', 'th', 'ti', 'tk', 'tl', 'tn', 'to', 'tr', 'ts', 'tt', 'tw',
  'ty', 'ug', 'uk', 'ur', 'uz', 've', 'vi', 'vo', 'wa', 'wo', 'xh', 'yi',
  'yo', 'za', 'zh', 'zu',
];

/**
 * The picker entries, named in `displayLocale` and sorted for that same language, so the reader
 * scans one alphabet instead of a mix of scripts.
 */
export function analysisLanguages(displayLocale: string): AnalysisLanguage[] {
  const names = new Intl.DisplayNames([displayLocale], { type: 'language' });
  const entries = ANALYSIS_LANGUAGE_TAGS.map((tag) => ({
    tag,
    label: capitalize(names.of(tag) ?? tag, displayLocale),
  }));
  const collator = new Intl.Collator(displayLocale);
  return disambiguate(entries).sort((a, b) => collator.compare(a.label, b.label));
}

// ICU names some distinct languages alike, "ak" and "tw" both being Akan. Two identical rows in a
// picker are two rows nobody can choose between, so the tag settles it.
function disambiguate(entries: readonly AnalysisLanguage[]): AnalysisLanguage[] {
  const counts = new Map<string, number>();
  for (const { label } of entries) counts.set(label, (counts.get(label) ?? 0) + 1);
  return entries.map((entry) =>
    (counts.get(entry.label) ?? 0) > 1 ? { ...entry, label: `${entry.label} (${entry.tag})` } : entry,
  );
}

// Several languages name themselves in lower case, French among them, which reads as a typo in a
// list. Scripts without letter case are unaffected.
function capitalize(label: string, locale: string): string {
  return label === '' ? label : label.charAt(0).toLocaleUpperCase(locale) + label.slice(1);
}
