// Adapter: paints every occurrence of the picked word in the editor. It borrows the theme colour
// of a search match, so a highlight looks like what the editor already does when you search.
import * as vscode from 'vscode';

export interface HighlightView {
  /** Replace the painted ranges. An empty list clears them without forgetting the editor. */
  show(editor: vscode.TextEditor, ranges: readonly vscode.Range[]): void;
  clear(): void;
  dispose(): void;
}

export function createHighlightView(): HighlightView {
  const decoration = vscode.window.createTextEditorDecorationType({
    backgroundColor: new vscode.ThemeColor('editor.findMatchHighlightBackground'),
    borderRadius: '2px',
    // Without this the highlight is invisible in the overview ruler on a long text, which is
    // exactly where seeing the spread of a repeated word is useful.
    overviewRulerColor: new vscode.ThemeColor('editorOverviewRuler.findMatchForeground'),
    overviewRulerLane: vscode.OverviewRulerLane.Center,
  });

  // The editor that currently carries the decoration, so switching files can wipe it.
  let painted: vscode.TextEditor | undefined;

  function clear(): void {
    painted?.setDecorations(decoration, []);
    painted = undefined;
  }

  return {
    show(editor, ranges) {
      if (painted !== undefined && painted !== editor) clear();
      editor.setDecorations(decoration, [...ranges]);
      painted = editor;
    },
    clear,
    dispose() {
      // Disposing the type removes the decorations from every editor holding them.
      decoration.dispose();
      painted = undefined;
    },
  };
}
