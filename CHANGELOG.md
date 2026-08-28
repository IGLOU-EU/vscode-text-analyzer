# Changelog

All notable changes to this project are documented here. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
the project uses [Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-08-28

First release. The counts, the word-frequency list and the panel are in
place. Markdown syntax itself is counted as prose.

### Added

- Status bar word count for Markdown and plain text, switching to the
  selection when there is one.
- Statistics panel in the activity bar: characters, characters without
  spaces, words, sentences, paragraphs, and the word-frequency list.
- Clicking a word in the list highlights every occurrence in the
  editor. Clicking it again clears the highlight.
- Toggle to hide grammatical words, with a French and an English list.
- Blog front matter (`---` YAML, `+++` TOML) skipped from the counts.
- Word and sentence segmentation through `Intl.Segmenter`, with
  hyphenated compounds kept whole and French elisions folded onto the
  word they lean on.
- Panel toolbar: a language picker that overrides the analysis language
  for the current workspace, and a shortcut to the settings.
- Settings: `locale` (a picker over every ISO 639-1 language),
  `statusBarLanguages`, `skipFrontMatter`, `fontSize`.
- French localisation of the interface and the settings.
