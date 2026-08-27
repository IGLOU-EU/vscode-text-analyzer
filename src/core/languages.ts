// The languages offered for analysis, in the panel picker and in the locale setting. Labels are
// endonyms (each language named in itself), which is the convention for a language picker and
// which spares translating a list that reads the same in every interface language.
//
// Segmentation works far beyond this list, so the setting stays a plain tag anyone can widen.
// These are the ones the picker offers, kept short on purpose.

export interface AnalysisLanguage {
  readonly tag: string;
  readonly label: string;
}

export const ANALYSIS_LANGUAGES: readonly AnalysisLanguage[] = [
  { tag: 'de', label: 'Deutsch' },
  { tag: 'en', label: 'English' },
  { tag: 'es', label: 'Español' },
  { tag: 'fr', label: 'Français' },
  { tag: 'it', label: 'Italiano' },
  { tag: 'nl', label: 'Nederlands' },
  { tag: 'pt', label: 'Português' },
];
