// Blog engines put a metadata header at the top of the source file. It is not prose and must not
// reach the counts. Skipping it shifts every position in the body, so the offset travels with it:
// highlight ranges are expressed against the whole document, never against the body.

/** Text to analyse, and where it starts in the original document. */
export interface StrippedText {
  body: string;
  offset: number;
}

// Jekyll, Eleventy and Hugo use ---, Hugo and Zola also accept +++. An opener only pairs with a
// closer of the same kind. The line carries nothing but the delimiter, trailing spaces aside.
const DELIMITERS = ['---', '+++'] as const;

export function stripFrontMatter(text: string): StrippedText {
  const delimiter = DELIMITERS.find((d) => isDelimiterLine(text, 0, d));
  if (delimiter === undefined) return { body: text, offset: 0 };

  let cursor = endOfLine(text, 0);
  while (cursor < text.length) {
    if (isDelimiterLine(text, cursor, delimiter)) {
      const offset = endOfLine(text, cursor);
      return { body: text.slice(offset), offset };
    }
    cursor = endOfLine(text, cursor);
  }
  // An unterminated block is not front matter: a lone `---` opens a Markdown thematic break.
  return { body: text, offset: 0 };
}

// True when the line starting at `start` holds exactly `delimiter`, trailing spaces aside.
function isDelimiterLine(text: string, start: number, delimiter: string): boolean {
  if (!text.startsWith(delimiter, start)) return false;
  for (let i = start + delimiter.length; i < text.length; i++) {
    const char = text[i];
    if (char === '\n') return true;
    if (char === '\r' && text[i + 1] === '\n') return true;
    if (char !== ' ' && char !== '\t') return false;
  }
  return true; // the delimiter closes the document
}

/** Index of the first character after the line starting at `start`, or the end of the text. */
function endOfLine(text: string, start: number): number {
  const newline = text.indexOf('\n', start);
  return newline === -1 ? text.length : newline + 1;
}
