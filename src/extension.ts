// Composition root: wires the editor events to the pure core, and the core results to the two
// surfaces (status bar, panel). Nothing is counted here, and nothing about the VSCode API leaks
// into src/core.
import * as vscode from 'vscode';
import { analyzeText } from './core/text-stats';
import { rankWords } from './core/word-frequency';
import { tokenizeWords } from './core/words';
import { stripFrontMatter } from './core/front-matter';
import { hasStopwordList } from './core/stopwords';
import { analysisLanguages } from './core/languages';
import { readConfig, onConfigChange, type TextAnalyzerConfig } from './adapters/config';
import { createStatusView } from './adapters/status-bar';
import { createHighlightView } from './adapters/highlight';
import { StatsViewProvider, type StatsPayload, type StatsViewHost } from './adapters/stats-view';

// Typing must not pay for counting a novel on every keystroke.
const DEBOUNCE_MS = 300;
// The panel lists the most used words; the tail of hapaxes says nothing about repetition and
// would push tens of thousands of rows through postMessage and into the DOM.
const MAX_LISTED_WORDS = 500;

const HIDE_STOPWORDS_KEY = 'textAnalyzer.hideStopwords';
// Per workspace, not global: the language you write in belongs to the folder you write it in.
const LOCALE_OVERRIDE_KEY = 'textAnalyzer.localeOverride';

/** A piece of text to analyse, and where it starts in the document. */
interface Segment {
  readonly text: string;
  readonly offset: number;
}

interface Scope {
  readonly segments: readonly Segment[];
  readonly isSelection: boolean;
}

export function activate(context: vscode.ExtensionContext): void {
  const status = createStatusView();
  const highlight = createHighlightView();

  let hideStopwords = context.globalState.get<boolean>(HIDE_STOPWORDS_KEY, false);
  let localeOverride = context.workspaceState.get<string>(LOCALE_OVERRIDE_KEY, '');
  let highlighted: string | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const host: StatsViewHost = {
    pickWord(word) {
      // Clicking the highlighted word again clears it, so the list doubles as the off switch.
      highlighted = highlighted === word ? null : word;
      update();
    },
    setHideStopwords(value) {
      hideStopwords = value;
      void context.globalState.update(HIDE_STOPWORDS_KEY, value);
      update();
    },
    setLocaleOverride(tag) {
      localeOverride = tag;
      void context.workspaceState.update(LOCALE_OVERRIDE_KEY, tag);
      // The word list is keyed on the old language's normalisation, so it no longer matches.
      highlighted = null;
      update();
    },
    requestRefresh: () => update(),
  };

  const provider = new StatsViewProvider(context.extensionUri, host);

  function update(): void {
    const editor = vscode.window.activeTextEditor;
    const config = readConfig(editor?.document.uri, localeOverride);

    if (editor === undefined) {
      status.hide();
      highlight.clear();
      provider.post(emptyPayload(config, hideStopwords, localeOverride));
      return;
    }

    // Outside the writing languages, analysis is the price of an open panel and nothing else.
    const inStatusBar = config.statusBarLanguages.includes(editor.document.languageId);
    const counting = inStatusBar || provider.visible;
    if (!counting && highlighted === null) {
      status.hide();
      return;
    }

    // A highlight outlives the panel on purpose, so it must keep following the edits that move it.
    const scope = scopeOf(editor, config);
    paintHighlight(editor, scope, config);
    if (!counting) {
      status.hide();
      return;
    }

    const joined = scope.segments.map((s) => s.text).join('\n\n');
    const stats = analyzeText(joined, config.locale);

    if (inStatusBar) status.show(stats, config.locale, scope.isSelection);
    else status.hide();

    if (!provider.visible) return;
    const ranked = rankWords(joined, config.locale, { hideStopwords });
    provider.post({
      stats,
      words: ranked.slice(0, MAX_LISTED_WORDS),
      distinctWords: ranked.length,
      isSelection: scope.isSelection,
      hideStopwords,
      stopwordsAvailable: hasStopwordList(config.locale),
      highlighted,
      fontSizePx: config.fontSizePx,
      locale: config.locale,
      languages: analysisLanguages(vscode.env.language),
      localeOverride,
      defaultLocale: config.defaultLocale,
      strings: panelStrings(),
    });
  }

  function paintHighlight(editor: vscode.TextEditor, scope: Scope, config: TextAnalyzerConfig): void {
    if (highlighted === null) {
      highlight.clear();
      return;
    }
    const ranges: vscode.Range[] = [];
    for (const segment of scope.segments) {
      for (const token of tokenizeWords(segment.text, config.locale, segment.offset)) {
        if (token.normalized !== highlighted) continue;
        ranges.push(
          new vscode.Range(editor.document.positionAt(token.start), editor.document.positionAt(token.end)),
        );
      }
    }
    highlight.show(editor, ranges);
  }

  // Coalesce bursts: a keystroke, a drag over a selection, a paste all fire many events.
  function schedule(): void {
    if (timer !== undefined) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      update();
    }, DEBOUNCE_MS);
  }

  context.subscriptions.push(
    status,
    highlight,
    vscode.window.registerWebviewViewProvider(StatsViewProvider.viewType, provider),
    vscode.commands.registerCommand('textAnalyzer.openPanel', () => {
      // VSCode generates a focus command for every contributed view.
      void vscode.commands.executeCommand(`${StatsViewProvider.viewType}.focus`);
    }),
    vscode.commands.registerCommand('textAnalyzer.clearHighlight', () => {
      highlighted = null;
      update();
    }),
    // Switching files is rare and must feel immediate; the rest arrives in bursts.
    vscode.window.onDidChangeActiveTextEditor(() => update()),
    vscode.workspace.onDidChangeTextDocument((e) => {
      if (e.document === vscode.window.activeTextEditor?.document) schedule();
    }),
    vscode.window.onDidChangeTextEditorSelection((e) => {
      if (e.textEditor === vscode.window.activeTextEditor) schedule();
    }),
    onConfigChange(() => update()),
    new vscode.Disposable(() => {
      if (timer !== undefined) clearTimeout(timer);
    }),
  );

  update();
}

/** What to analyse: the selections when there are any, the document otherwise. */
function scopeOf(editor: vscode.TextEditor, config: TextAnalyzerConfig): Scope {
  const selections = editor.selections.filter((s) => !s.isEmpty);
  if (selections.length > 0) {
    // A selection is taken verbatim: the reader chose those characters, front matter included.
    return {
      segments: selections.map((s) => ({
        text: editor.document.getText(s),
        offset: editor.document.offsetAt(s.start),
      })),
      isSelection: true,
    };
  }
  const text = editor.document.getText();
  const { body, offset } = config.skipFrontMatter ? stripFrontMatter(text) : { body: text, offset: 0 };
  return { segments: [{ text: body, offset }], isSelection: false };
}

function emptyPayload(
  config: TextAnalyzerConfig,
  hideStopwords: boolean,
  localeOverride: string,
): StatsPayload {
  return {
    stats: null,
    words: [],
    distinctWords: 0,
    isSelection: false,
    hideStopwords,
    stopwordsAvailable: hasStopwordList(config.locale),
    highlighted: null,
    fontSizePx: config.fontSizePx,
    locale: config.locale,
    languages: analysisLanguages(vscode.env.language),
    localeOverride,
    defaultLocale: config.defaultLocale,
    strings: panelStrings(),
  };
}

// The webview draws text it never composes: every label is localised on this side.
function panelStrings(): Record<string, string> {
  return {
    document: vscode.l10n.t('Document'),
    selection: vscode.l10n.t('Selection'),
    characters: vscode.l10n.t('Characters'),
    charactersNoSpaces: vscode.l10n.t('Characters without spaces'),
    words: vscode.l10n.t('Words'),
    sentences: vscode.l10n.t('Sentences'),
    paragraphs: vscode.l10n.t('Paragraphs'),
    wordList: vscode.l10n.t('Word frequency'),
    hideStopwords: vscode.l10n.t('Hide grammatical words'),
    stopwordsUnavailable: vscode.l10n.t('No word list for this language'),
    listTruncated: vscode.l10n.t('Showing the top {shown} of {total} distinct words'),
    distinctWords: vscode.l10n.t('{total} distinct words'),
    noWords: vscode.l10n.t('No words to list'),
    noEditor: vscode.l10n.t('Open a text file to see its statistics'),
    clickToHighlight: vscode.l10n.t('Highlight every occurrence'),
    clearHighlight: vscode.l10n.t('Clear the highlight'),
    openSettings: vscode.l10n.t('Open settings'),
    language: vscode.l10n.t('Analysis language'),
    languageDefault: vscode.l10n.t('Default ({locale})'),
  };
}
