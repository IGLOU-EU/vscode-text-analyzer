import { describe, it, expect } from 'vitest';
import { stripFrontMatter } from './front-matter';

describe('stripFrontMatter', () => {
  it('drops a YAML block and reports where the body starts', () => {
    const text = '---\ntitle: Hello\n---\nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: 'The body.', offset: 21 });
  });

  it('drops a TOML block delimited by plus signs', () => {
    const text = '+++\ntitle = "Hello"\n+++\nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: 'The body.', offset: 24 });
  });

  it('handles CRLF line endings', () => {
    const text = '---\r\ntitle: Hello\r\n---\r\nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: 'The body.', offset: 24 });
  });

  it('drops an empty block', () => {
    const text = '---\n---\nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: 'The body.', offset: 8 });
  });

  it('leaves the text untouched when it does not open with a delimiter', () => {
    const text = 'A paragraph.\n---\nnot front matter\n---\n';
    expect(stripFrontMatter(text)).toEqual({ body: text, offset: 0 });
  });

  it('leaves the text untouched when the block is never closed', () => {
    const text = '---\ntitle: Hello\nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: text, offset: 0 });
  });

  it('does not pair a YAML opener with a TOML closer', () => {
    const text = '---\ntitle: Hello\n+++\nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: text, offset: 0 });
  });

  it('keeps a leading thematic break that is only followed by prose', () => {
    const text = '---\n\nJust a horizontal rule above.';
    expect(stripFrontMatter(text)).toEqual({ body: text, offset: 0 });
  });

  it('ignores trailing spaces on the delimiter lines', () => {
    const text = '---  \ntitle: Hello\n---  \nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: 'The body.', offset: 25 });
  });

  it('does not treat a longer rule as a delimiter', () => {
    const text = '----\ntitle: Hello\n----\nThe body.';
    expect(stripFrontMatter(text)).toEqual({ body: text, offset: 0 });
  });

  it('returns an empty body when the document is only front matter', () => {
    const text = '---\ntitle: Hello\n---';
    expect(stripFrontMatter(text)).toEqual({ body: '', offset: 20 });
  });

  it('handles an empty document', () => {
    expect(stripFrontMatter('')).toEqual({ body: '', offset: 0 });
  });
});
