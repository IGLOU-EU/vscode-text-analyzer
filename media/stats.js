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
    // The toolbar is drawn in every state: the language picker and the settings shortcut stay
    // reachable even when there is nothing to count.
    const toolbar = `
      <div class="ta-toolbar">
        <label class="ta-visually-hidden" for="ta-language">${esc(s.language)}</label>
        <select id="ta-language" class="ta-select" title="${esc(s.language)}">
          <option value=""${payload.localeOverride ? '' : ' selected'}>${esc(
            fill(s.languageDefault, { locale: String(payload.defaultLocale || '').toUpperCase() }),
          )}</option>
          ${(payload.languages || [])
            .map(
              (/** @type {{tag: string, label: string}} */ language) =>
                `<option value="${esc(language.tag)}"${
                  language.tag === payload.localeOverride ? ' selected' : ''
                }>${esc(language.label)}</option>`,
            )
            .join('')}
        </select>
        <button type="button" id="ta-settings" class="ta-icon-button" title="${esc(s.openSettings)}">
          <i class="codicon codicon-settings-gear" aria-hidden="true"></i>
          <span class="ta-visually-hidden">${esc(s.openSettings)}</span>
        </button>
      </div>`;

    if (!payload.stats) {
      // The pilcrow is decoration, hidden from screen readers so only the sentence is announced.
      app.innerHTML = `${toolbar}<div class="ta-empty">
        <p class="ta-empty-glyph" aria-hidden="true">&para;</p>
        <p class="ta-empty-text">${esc(s.noEditor)}</p>
      </div>`;
      bind();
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
      ${toolbar}
      <section class="ta-summary">
        <h2 class="ta-scope${payload.isSelection ? ' ta-scope--selection' : ''}">
          <span class="ta-scope-label">${esc(payload.isSelection ? s.selection : s.document)}</span>
        </h2>
        <p class="ta-hero">
          <span class="ta-hero-value">${esc(number.format(stats.words))}</span>
          <span class="ta-hero-label">${esc(s.words)}</span>
        </p>
        <dl class="ta-stats">
          ${rows
            .map(
              ([label, value]) =>
                `<div class="ta-stat"><dt>${esc(label)}</dt><dd>${esc(number.format(Number(value)))}</dd></div>`,
            )
            .join('')}
        </dl>
      </section>
      <h2 class="ta-heading">${esc(s.wordList)}</h2>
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
          ? // The checkbox above stays: it is the way out when the stopword filter hid everything.
            `<p class="ta-none">${esc(s.noWords)}</p>`
          : `<p class="ta-caption">${esc(caption)}</p>
      <ul class="ta-words">
        ${payload.words
          .map((/** @type {{word: string, count: number}} */ entry) => {
            const selected = entry.word === payload.highlighted;
            // A toggle button: pressed means this word is the one lit up in the editor. The
            // pressed row's marker glyph comes from CSS, it is not part of the markup.
            return `<li><button type="button" class="ta-word" aria-pressed="${selected}"
              data-word="${esc(entry.word)}"
              title="${esc(selected ? s.clearHighlight : s.clickToHighlight)}"
            ><span class="ta-word-text">${esc(entry.word)}</span
            ><span class="ta-word-count">${esc(number.format(entry.count))}</span></button></li>`;
          })
          .join('')}
      </ul>`
      }`;

    bind();
  }

  // Listeners are re-attached after every render: the markup they hang on was just replaced.
  function bind() {
    const settings = document.getElementById('ta-settings');
    if (settings) {
      settings.addEventListener('click', () => vscode.postMessage({ type: 'openSettings' }));
    }
    const language = /** @type {HTMLSelectElement|null} */ (document.getElementById('ta-language'));
    if (language) {
      language.addEventListener('change', () => {
        vscode.postMessage({ type: 'setLocale', tag: language.value });
      });
    }
    const toggle = /** @type {HTMLInputElement|null} */ (document.getElementById('ta-hide-stopwords'));
    if (toggle) {
      toggle.addEventListener('change', () => {
        vscode.postMessage({ type: 'setHideStopwords', value: toggle.checked });
      });
    }
    for (const row of document.querySelectorAll('.ta-word')) {
      const word = row.getAttribute('data-word');
      // A button fires click on Enter and Space too, so there is no key handling to write.
      row.addEventListener('click', () => vscode.postMessage({ type: 'pickWord', word }));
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
