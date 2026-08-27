//@ts-check
// Webview renderer for the Text Analyzer panel. It draws what the extension host sends and
// nothing else: no counting, no label composition, no access to the document. Every string
// arrives localised in payload.strings.
(function () {
  // acquireVsCodeApi is injected by the VS Code webview runtime, ONCE per document.
  // @ts-ignore
  const vscode = acquireVsCodeApi();
  const app = /** @type {HTMLElement} */ (document.getElementById('app'));

  /** @param {unknown} s @returns {string} */
  function esc(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /** @param {string} template @param {Record<string, string|number>} values */
  function fill(template, values) {
    return template.replace(/\{(\w+)\}/g, (_m, key) => String(values[key] ?? ''));
  }

  /** @param {any} payload */
  function render(payload) {
    // Apply the user's font-size setting (accessibility): the panel scales from it. 0 means defer
    // to the editor font size, so drop the override and let the stylesheet fall back.
    const fontSizePx = Number(payload.fontSizePx) || 0;
    document.body.style.fontSize = fontSizePx > 0 ? `${fontSizePx}px` : '';

    const s = payload.strings;
    if (!payload.stats) {
      app.innerHTML = `<p class="ta-empty">${esc(s.noEditor)}</p>`;
      return;
    }

    const number = new Intl.NumberFormat(payload.locale);
    const stats = payload.stats;
    const rows = [
      [s.characters, stats.characters],
      [s.charactersNoSpaces, stats.charactersNoSpaces],
      [s.sentences, stats.sentences],
      [s.paragraphs, stats.paragraphs],
    ];

    const listed = payload.words.length;
    const caption =
      listed < payload.distinctWords
        ? fill(s.listTruncated, { shown: number.format(listed), total: number.format(payload.distinctWords) })
        : fill(s.distinctWords, { total: number.format(payload.distinctWords) });

    app.innerHTML = `
      <h2>${esc(payload.isSelection ? s.selection : s.document)}</h2>
      <div class="ta-total">${esc(number.format(stats.words))}</div>
      <div class="ta-total-label">${esc(s.words)}</div>
      <dl class="ta-stats">
        ${rows
          .map(
            ([label, value]) =>
              `<div class="ta-row"><dt>${esc(label)}</dt><dd>${esc(number.format(Number(value)))}</dd></div>`,
          )
          .join('')}
      </dl>
      <h2>${esc(s.wordList)}</h2>
      <div class="ta-toggle">
        <input type="checkbox" id="ta-hide-stopwords"${payload.hideStopwords ? ' checked' : ''}${
          payload.stopwordsAvailable ? '' : ' disabled'
        } />
        <label for="ta-hide-stopwords">${esc(
          payload.stopwordsAvailable ? s.hideStopwords : s.stopwordsUnavailable,
        )}</label>
      </div>
      ${
        payload.words.length === 0
          ? `<p class="ta-empty">${esc(s.noWords)}</p>`
          : `<p class="ta-caption">${esc(caption)}</p>
      <ul class="ta-words" role="listbox">
        ${payload.words
          .map((/** @type {{word: string, count: number}} */ entry) => {
            const selected = entry.word === payload.highlighted;
            return `<li class="ta-word" role="option" tabindex="0" aria-selected="${selected}"
              data-word="${esc(entry.word)}"
              title="${esc(selected ? s.clearHighlight : s.clickToHighlight)}"
            ><span class="ta-word-text">${esc(entry.word)}</span
            ><span class="ta-word-count">${esc(number.format(entry.count))}</span></li>`;
          })
          .join('')}
      </ul>`
      }`;

    bind();
  }

  // Listeners are re-attached after every render: the markup they hang on was just replaced.
  function bind() {
    const toggle = /** @type {HTMLInputElement|null} */ (document.getElementById('ta-hide-stopwords'));
    if (toggle) {
      toggle.addEventListener('change', () => {
        vscode.postMessage({ type: 'setHideStopwords', value: toggle.checked });
      });
    }
    for (const row of document.querySelectorAll('.ta-word')) {
      const word = row.getAttribute('data-word');
      row.addEventListener('click', () => vscode.postMessage({ type: 'pickWord', word }));
      row.addEventListener('keydown', (event) => {
        const key = /** @type {KeyboardEvent} */ (event).key;
        if (key !== 'Enter' && key !== ' ') return;
        event.preventDefault(); // Space would scroll the panel instead of picking the word
        vscode.postMessage({ type: 'pickWord', word });
      });
    }
  }

  window.addEventListener('message', (event) => {
    const message = event.data;
    if (!message || message.type !== 'stats') return;
    // The panel redraws on every keystroke; without this the reader is thrown back to the top of
    // the word list as soon as they type.
    const scroll = window.scrollY;
    render(message.payload);
    window.scrollTo(0, scroll);
  });

  // Tell the extension host the webview is ready to receive data.
  vscode.postMessage({ type: 'ready' });
})();
