// Adapter: reads the textAnalyzer settings. The locale is resolved here, once, so the rest of
// the extension only ever sees a tag the segmenters accept.
import * as vscode from 'vscode';
import { resolveLocale } from '../core/locale';

export interface TextAnalyzerConfig {
  readonly locale: string; // resolved BCP-47 tag, never the raw override
  readonly defaultLocale: string; // what the locale would be with no panel override
  readonly statusBarLanguages: readonly string[];
  readonly skipFrontMatter: boolean;
  readonly fontSizePx: number; // panel base font size. 0 = follow the editor font size
}

/**
 * Read the settings for a document. The scope matters: `locale` and `skipFrontMatter` are
 * per-resource, so a blog folder can differ from a novel folder in the same window.
 *
 * `localeOverride` is the panel picker's answer. It wins over the setting so switching the
 * analysis language mid-session costs one click instead of a trip through the settings.
 */
export function readConfig(scope?: vscode.Uri, localeOverride = ''): TextAnalyzerConfig {
  const c = vscode.workspace.getConfiguration('textAnalyzer', scope);
  // Resolved without the override, so the panel can name the language it would fall back to.
  const defaultLocale = resolveLocale(c.get<string>('locale', ''), vscode.env.language);
  return {
    locale: localeOverride === '' ? defaultLocale : resolveLocale(localeOverride, defaultLocale),
    defaultLocale,
    statusBarLanguages: c.get<string[]>('statusBarLanguages', []),
    skipFrontMatter: c.get<boolean>('skipFrontMatter', true),
    fontSizePx: c.get<number>('fontSize', 13),
  };
}

export function onConfigChange(callback: () => void): vscode.Disposable {
  return vscode.workspace.onDidChangeConfiguration((e) => {
    if (!e.affectsConfiguration('textAnalyzer')) return; // early return
    callback();
  });
}
