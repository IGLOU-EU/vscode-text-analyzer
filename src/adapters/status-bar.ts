// Adapter: the single status bar item. Created once, then mutated. It carries the one number a
// writer glances at (words), and keeps the rest of the counts in the tooltip so the bar stays
// readable while typing.
import * as vscode from 'vscode';
import type { TextStats } from '../core/text-stats';

export interface StatusView {
  show(stats: TextStats, locale: string, isSelection: boolean): void;
  hide(): void;
  dispose(): void;
}

export function createStatusView(): StatusView {
  const item = vscode.window.createStatusBarItem(
    'textAnalyzer.counts',
    vscode.StatusBarAlignment.Right,
    90,
  );
  item.name = vscode.l10n.t('Text Analyzer');
  item.command = 'textAnalyzer.openPanel';

  return {
    show(stats, locale, isSelection) {
      const number = new Intl.NumberFormat(locale);
      const words = number.format(stats.words);
      item.text = isSelection
        ? `$(book) ${vscode.l10n.t('{count} words (selection)', { count: words })}`
        : `$(book) ${vscode.l10n.t('{count} words', { count: words })}`;
      item.tooltip = new vscode.MarkdownString(
        [
          isSelection ? `**${vscode.l10n.t('Selection')}**` : `**${vscode.l10n.t('Document')}**`,
          '',
          `${vscode.l10n.t('Characters')}: ${number.format(stats.characters)}`,
          `${vscode.l10n.t('Characters without spaces')}: ${number.format(stats.charactersNoSpaces)}`,
          `${vscode.l10n.t('Words')}: ${words}`,
          `${vscode.l10n.t('Sentences')}: ${number.format(stats.sentences)}`,
          `${vscode.l10n.t('Paragraphs')}: ${number.format(stats.paragraphs)}`,
        ].join('\n\n'),
      );
      item.accessibilityInformation = {
        label: isSelection
          ? vscode.l10n.t('{count} words in the selection', { count: words })
          : vscode.l10n.t('{count} words in the document', { count: words }),
      };
      item.show();
    },
    hide() {
      item.hide();
    },
    dispose() {
      item.dispose();
    },
  };
}
