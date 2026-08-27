// Smoke tests: they run inside a real Extension Host and prove the extension activates, wires its
// contributions, and survives the events it listens to. The counting itself is covered by the
// Vitest suites next to src/core, which need no editor.
import * as assert from 'node:assert';
import * as vscode from 'vscode';

const EXTENSION_ID = 'iglou-eu.text-analyzer';

// Long enough to outlast the 300 ms analysis debounce.
const settle = () => new Promise((resolve) => setTimeout(resolve, 600));

suite('Text Analyzer', () => {
  suiteTeardown(async () => {
    await vscode.commands.executeCommand('workbench.action.closeAllEditors');
  });

  test('activates', async () => {
    const extension = vscode.extensions.getExtension(EXTENSION_ID);
    assert.ok(extension, 'extension not found');
    await extension.activate();
    assert.strictEqual(extension.isActive, true);
  });

  test('registers its commands', async () => {
    const commands = await vscode.commands.getCommands(true);
    assert.ok(commands.includes('textAnalyzer.openPanel'));
    assert.ok(commands.includes('textAnalyzer.clearHighlight'));
  });

  test('contributes its settings with the documented defaults', () => {
    const config = vscode.workspace.getConfiguration('textAnalyzer');
    assert.deepStrictEqual(config.get('statusBarLanguages'), ['markdown', 'plaintext']);
    assert.strictEqual(config.get('skipFrontMatter'), true);
    assert.strictEqual(config.get('locale'), '');
  });

  test('analyses a markdown document without failing', async () => {
    const document = await vscode.workspace.openTextDocument({
      language: 'markdown',
      content: '---\ntitle: Essai\n---\n\nLe chat dort. Le chien aussi.\n',
    });
    await vscode.window.showTextDocument(document);
    await settle();
  });

  test('survives a selection, including an empty one', async () => {
    const editor = vscode.window.activeTextEditor;
    assert.ok(editor, 'no active editor');
    editor.selection = new vscode.Selection(4, 0, 4, 13);
    await settle();
    editor.selection = new vscode.Selection(4, 0, 4, 0);
    await settle();
  });

  test('clears the highlight on demand', async () => {
    await vscode.commands.executeCommand('textAnalyzer.clearHighlight');
    await settle();
  });

  test('analyses a file whose language is not counted in the status bar', async () => {
    const document = await vscode.workspace.openTextDocument({
      language: 'json',
      content: '{ "title": "Essai" }',
    });
    await vscode.window.showTextDocument(document);
    await settle();
  });
});
