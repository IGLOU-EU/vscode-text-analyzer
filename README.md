# Text Analyzer

*This page is also available [in French](https://gitlab.com/iglou.eu/vscode-text-analyzer/-/blob/main/README.fr.md).*

A VSCode/VSCodium extension that counts and analyses prose while you
write it, built for fiction and blog articles rather than for code.

## Screenshot

![The statistics panel: a language picker and a settings shortcut, a summary card holding the word count above the character, sentence and paragraph counts, then the word-frequency list with its grammatical-word filter](https://gitlab.com/iglou.eu/vscode-text-analyzer/-/raw/main/media/screenshot.png)

## Why

Word counts sound trivial until you write in a language that is not
English. Where a word ends, where a sentence ends, whether `l'été` and
`été` are the same word: none of that is universal, and a count made by
splitting on spaces gets all of it wrong. This extension asks the
platform's own Unicode segmenter instead, so the numbers hold up in the
language you actually write in.

The other half is the word-frequency list. Repetition is invisible from
inside a draft, and a list sorted by usage makes a tic of language
obvious at a glance. Click a word and every occurrence lights up in the
text, so you can go and fix them.

## Principles

- **The language is resolved, never guessed.** It comes from your
  setting when you set one, from the editor language otherwise. The
  extension does not try to detect the language of your prose and get
  it wrong on a short paragraph.
- **The platform does the linguistics.** Word and sentence boundaries
  come from `Intl.Segmenter`, the same ICU rules the rest of your
  system uses. No dependency ships with this extension.
- **Nothing leaves your machine.** The text is read, counted, and
  forgotten. No file is written, no network call is made.
- **It reports, it never judges.** No readability score, no grade
  level, no suggestion to shorten your sentences.

## Features

- Status bar (bottom right): the word count of the current file, or of
  your selection. The tooltip holds the full detail.
- Statistics panel (activity bar): characters, characters without
  spaces, words, sentences and paragraphs, plus the word-frequency
  list.
- Click a word in the list to highlight every occurrence in the editor.
  Click it again to clear the highlight.
- A toggle hides grammatical words (`le`, `de`, `and`, `the`), which is
  what makes your own repetitions visible.
- Selecting text switches every count to the selection, labelled as
  such.
- A language picker at the top of the panel switches the analysis
  language for the current workspace, without a trip through the
  settings, and a shortcut next to it opens them when you do need them.
  Every ISO 639-1 language is listed, each named in itself.
- Blog front matter is skipped, so a post's metadata never inflates its
  word count.

## How counting works

Every definition below was a decision, and each one is visible in the
numbers, so they are worth stating.

**Words** come from the Unicode segmenter, with two departures. A
hyphenated compound counts as one word (`rendez-vous` is one, not two).
And in French an elision is folded onto the word it leans on, so
`l'été` and `été` share a single entry in the frequency list, while
`aujourd'hui`, `quelqu'un` and `presqu'île` stay whole. English
contractions are never split.

**Sentences** end at `.`, `?` and `!`, as ICU decides. Line breaks
inside a paragraph do not end a sentence, so prose hard-wrapped at 80
columns is not counted as one sentence per line. The known limit is
abbreviations: `M. Dupont` reads as the end of a sentence.

**Paragraphs** are blocks separated by a blank line. A line of spaces
counts as blank. In Markdown that means a heading, a list, or a quote
each count as one paragraph.

**Characters** are counted as code points, so an accented letter or an
emoji counts once.

**Markdown is counted as written.** Headings, emphasis markers, link
URLs and code blocks are all prose to the counter. Only the front
matter is skipped.

**The frequency list** is capped at the 500 most used words, and the
panel says so when there are more. Words used once say nothing about
repetition, which is what the list is for.

**Front matter** is the `---` (YAML) or `+++` (TOML) block at the very
top of a file. An unterminated block is left alone, because a lone
`---` on the first line of a Markdown file is a horizontal rule. A
selection is always counted exactly as selected, front matter included.

**Settings.** All of them live under the `textAnalyzer.` prefix, and
every one can be overridden per project from the **Workspace** tab of
the settings.

| Setting | Default | What it does |
|---|---|---|
| `locale` | (editor language) | Language the text is analysed in. It decides where words and sentences are cut, and which grammatical-word list the panel filter uses. The picker lists every ISO 639-1 language, and the panel's copy of it overrides the setting for the current workspace. A tag outside the list, such as the regional `en-GB`, still works written straight into `settings.json` |
| `statusBarLanguages` | markdown, plaintext | Language identifiers analysed continuously, with their word count in the status bar. Any other file is analysed only while the panel is open, so counting never costs anything where you are not writing |
| `skipFrontMatter` | on | Skip the metadata header of a blog post instead of counting it as prose |
| `fontSize` | 13 px | Base font size of the panel, which the rest of its text scales from. `0` follows the editor font size |

The grammatical-word filter ships with a French and an English list.
In any other language the toggle says so and filters nothing, rather
than filtering wrongly.

## Compatibility

Works on VSCode and VSCodium. No proprietary dependency, no network
calls, no runtime dependency at all. Targets `engines.vscode >= 1.93`.

## Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for conventions. AI assistants
must read [AGENTS.md](AGENTS.md) first.

```bash
npm install
npm run test:unit:watch   # TDD loop on the pure core
npm run check-types       # tsc --noEmit
npm run lint              # eslint
npm run compile           # type-check + bundle
npm run test:integration  # smoke tests in an Extension Host
```

## License

Public domain via the [Unlicense](LICENSE). The choice is ethical, not
a convenience: part of this code was produced with AI tools whose
training corpora harvested uncompensated human work. Dedicating the
output to the public domain returns it to the commons those corpora drew
from. Contributors are asked to make the same dedication, see
[PATENTS](PATENTS).
