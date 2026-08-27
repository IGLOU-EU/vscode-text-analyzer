// Adapter: the activity-bar panel. The webview is a pure renderer: the extension host counts,
// formats and localises everything, then pushes it by postMessage. Without retainContextWhenHidden
// we only post to a visible view and re-push on visibility change.
import * as vscode from 'vscode';
import type { TextStats } from '../core/text-stats';
import type { WordCount } from '../core/word-frequency';
import type { AnalysisLanguage } from '../core/languages';

/** Everything the panel draws. Built by the host, consumed as-is by the webview. */
export interface StatsPayload {
  /** Null when no text editor is active: the panel shows its empty state. */
  stats: TextStats | null;
  words: WordCount[]; // capped, see distinctWords for the real total
  distinctWords: number;
  isSelection: boolean;
  hideStopwords: boolean;
  stopwordsAvailable: boolean;
  highlighted: string | null;
  fontSizePx: number;
  locale: string; // drives number formatting inside the webview
  languages: readonly AnalysisLanguage[]; // what the picker offers
  localeOverride: string; // picker selection, empty means "use the default"
  defaultLocale: string; // named in the picker's default entry, so it is never a blind choice
  strings: Record<string, string>;
}

/** What the panel asks of its host. The host pushes back through `post`. */
export interface StatsViewHost {
  /** Highlight every occurrence of a word, or clear the highlight when given null. */
  pickWord(word: string | null): void;
  setHideStopwords(value: boolean): void;
  /** Override the analysis language, or fall back to the setting when given an empty tag. */
  setLocaleOverride(tag: string): void;
  /** The panel became visible or reloaded and has nothing to draw: analyse and post. */
  requestRefresh(): void;
}

type InboundMessage =
  | { type: 'ready' | 'openSettings' }
  | { type: 'pickWord'; word: string | null }
  | { type: 'setHideStopwords'; value: boolean }
  | { type: 'setLocale'; tag: string };

export class StatsViewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'textAnalyzer.statsView'; // must match contributes.views id

  private view: vscode.WebviewView | undefined;

  constructor(
    private readonly extensionUri: vscode.Uri,
    private readonly host: StatsViewHost,
  ) {}

  get visible(): boolean {
    return this.view?.visible ?? false;
  }

  resolveWebviewView(view: vscode.WebviewView): void {
    this.view = view;
    const media = vscode.Uri.joinPath(this.extensionUri, 'media');
    view.webview.options = { enableScripts: true, localResourceRoots: [media] };
    view.webview.html = this.html(view.webview);

    const sub = view.webview.onDidReceiveMessage((msg: InboundMessage) => {
      if (msg.type === 'ready') {
        this.host.requestRefresh();
        return;
      }
      if (msg.type === 'pickWord') {
        this.host.pickWord(msg.word);
        return;
      }
      if (msg.type === 'setHideStopwords') {
        this.host.setHideStopwords(msg.value);
        return;
      }
      if (msg.type === 'setLocale') {
        this.host.setLocaleOverride(msg.tag);
        return;
      }
      if (msg.type === 'openSettings') {
        void vscode.commands.executeCommand('workbench.action.openSettings', 'textAnalyzer');
      }
    });
    view.onDidChangeVisibility(() => {
      if (view.visible) this.host.requestRefresh();
    });
    view.onDidDispose(() => {
      sub.dispose();
      this.view = undefined;
    });
  }

  /** Draw fresh numbers. No-op unless the view exists and is visible. */
  post(payload: StatsPayload): void {
    const view = this.view;
    if (!view || !view.visible) return;
    void view.webview.postMessage({ type: 'stats', payload });
  }

  private html(webview: vscode.Webview): string {
    const nonce = getNonce();
    const media = vscode.Uri.joinPath(this.extensionUri, 'media');
    // Bust any webview-side cache of the assets: a stale stats.js/css can otherwise survive a
    // window reload, serving an old build. The nonce is fresh on every html build.
    const scriptUri = webview.asWebviewUri(vscode.Uri.joinPath(media, 'stats.js')).with({ query: `v=${nonce}` });
    const styleUri = webview.asWebviewUri(vscode.Uri.joinPath(media, 'stats.css')).with({ query: `v=${nonce}` });
    // Codicon font (vendored from @vscode/codicons) so the toolbar icon is the editor's own.
    const codiconUri = webview.asWebviewUri(vscode.Uri.joinPath(media, 'codicon.css'));
    const csp = [
      `default-src 'none'`,
      `img-src ${webview.cspSource}`,
      `style-src ${webview.cspSource}`,
      `script-src 'nonce-${nonce}'`,
      `font-src ${webview.cspSource}`,
    ].join('; ');
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta http-equiv="Content-Security-Policy" content="${csp}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <link href="${codiconUri}" rel="stylesheet" />
  <link href="${styleUri}" rel="stylesheet" />
  <title>${vscode.l10n.t('Statistics')}</title>
</head>
<body>
  <div id="app"></div>
  <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }
}

function getNonce(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let text = '';
  for (let i = 0; i < 32; i++) text += chars.charAt(Math.floor(Math.random() * chars.length));
  return text;
}
