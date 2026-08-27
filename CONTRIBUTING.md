# Contributing to Text Analyzer

Thanks for the interest in the project. This is a VSCode/VSCodium
extension that counts and analyses prose while you write it: live
counts, a clickable word-frequency list, blog front matter skipped. The
goal is to keep it small, strictly typed, well tested, and fully
compatible with VSCodium (no proprietary dependency, no CDN).

> **🤖 Using an AI or an agentic tool?** Read [`AGENTS.md`](AGENTS.md)
> first. It contains the mandatory behaviour rules (full human review,
> no auto-commits, commit co-signing, English-only, architecture
> boundaries).

## Philosophy

- **KISS**: prefer the obvious to the clever. Three repeated lines beat
  a premature abstraction.
- **A writing tool, not a linter.** It reports, it never judges the
  prose and never rewrites it. The panel stays sober and readable while
  you are mid-sentence.
- **Let the platform do the linguistics.** Word and sentence boundaries
  differ by language, and `Intl.Segmenter` (ICU) already knows the
  rules. No hand-rolled splitting, no segmentation dependency.
- **Pure core, thin adapters.** Anything testable without a running
  VSCode (front matter detection, segmentation, counting, word
  normalisation, frequency ranking, stopwords) lives under
  [`src/core/`](src/core/) with **no `vscode` import** and is unit
  tested under Node with Vitest. The [`src/adapters/`](src/adapters/)
  layer only bridges the VSCode API to the core and never counts
  anything.
- **No runtime dependencies.** The extension relies on the `vscode` API
  and the Node standard library only. Everything else is a devDependency.
- **Strict TypeScript.** `strict`, `noUnusedLocals`,
  `noUnusedParameters`, `noImplicitReturns`,
  `noFallthroughCasesInSwitch`. No `any`. Prefer `unknown` + a type
  guard, or a discriminated union.

## Dev environment

```bash
git clone https://gitlab.com/iglou.eu/vscode-text-analyzer
cd vscode-text-analyzer
npm install
npm run check-types       # tsc --noEmit
npm run lint              # eslint
npm run test:unit         # Vitest on the pure core
npm run test:unit:watch   # TDD loop (red-green-refactor)
npm run compile           # type-check + esbuild bundle to dist/
npm run test:integration  # smoke tests inside a real Extension Host
```

Node ≥ 20.9 required. Press `F5` in VSCode/VSCodium to launch the
Extension Development Host and try the extension live.

## External documentation

Anything touching the VSCode API must be backed by the authoritative
docs, not training-data guesses. The API ships monthly and `since`
versions matter for VSCodium compatibility.

- [Extension manifest](https://code.visualstudio.com/api/references/extension-manifest)
  and [contribution points](https://code.visualstudio.com/api/references/contribution-points)
- [vscode API reference](https://code.visualstudio.com/api/references/vscode-api)
- [Webview guide](https://code.visualstudio.com/api/extension-guides/webview)
- [Status bar UX](https://code.visualstudio.com/api/ux-guidelines/status-bar)
- [Localisation (l10n)](https://github.com/microsoft/vscode-l10n)
- [Testing extensions](https://code.visualstudio.com/api/working-with-extensions/testing-extension)
- [`Intl.Segmenter`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter)

## Code conventions

### Language

All code and documentation must be in English. Only the localisation
files keep their target language as their value:
`package.nls.fr.json` and `l10n/bundle.l10n.fr.json`. Add a new string
to the English source first (`package.nls.json` or a `vscode.l10n.t`
literal), then propagate the translation.

### Style

- Files in `kebab-case.ts`. Named exports only, no `default export`, so
  `grep` stays useful.
- Types in `PascalCase`, functions/variables in `camelCase`, constants
  in `UPPER_SNAKE_CASE`.
- Early return over nested conditionals.
- One responsibility per file. If a module grows past ~250 lines,
  consider a split.
- Comments describe the **why**, not the **what**. File-header comments
  summarise the module's responsibility in one to three lines.

### Tests

- Every new pure function ships with a matching Vitest suite next to it
  (`src/core/<module>.test.ts`).
- A test proves a contract, so it covers the failure modes too: empty
  input, malformed input, boundaries, not only the case that works.
- Integration smoke tests (activation, commands, status bar, webview)
  go under `src/test/` and run through `@vscode/test-cli` against a real
  Extension Host.
- Test names in English, one scenario per test.
- The pure core must be deterministic: the locale is passed in, never
  read from the environment inside `src/core/`.

## Contribution cycle

1. Create a descriptive branch (`feat/sentence-count`,
   `fix/front-matter-crlf`).
2. Code following the conventions above, test-first for the core.
3. Run locally: `npm run check-types && npm run lint && npm run test:unit && npm run compile`.
   All must pass.
4. If you touch a VSCode API, cite the doc source in a comment.
5. If you want to change architecture (the three-layer split, the
   segmentation engine, the language resolution), **open an issue to
   discuss first**, no surprise merge requests.
6. Update the README and related docs in the same commit.
7. Open a merge request with a description focused on **why**.

## License

The project is released into the public domain via the
[Unlicense](LICENSE). The ethical position behind that choice is
spelled out in the file's preamble. By submitting a contribution you
accept the contributor terms in [PATENTS](PATENTS): your contribution is
dedicated to the public domain on the same terms, copyright and patent
claims included. The act of committing to this repository is the act of
acceptance of those terms.
