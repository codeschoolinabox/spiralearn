/**
 * Single typedef home for the prose lint's bounded context (see
 * scripts/DOCS.md § Prose lint) — never redeclare.
 *
 * @typedef {object} Sentence One sentence of a Markdown text.
 * @property {number} line The line, from 1, where it starts.
 * @property {string} text Its text: emphasis markers outside code spans, list
 *   and blockquote markers, and a link's brackets and target dropped, so
 *   `[text](target)` reads as `text`; code spans, backticks included, kept;
 *   whitespace runs made one space (scripts/README.md § Prose lint,
 *   "sentence").
 * @property {readonly string[]} words Its words, in order (scripts/README.md
 *   § Prose lint, "word"): a code span whole, backticks included.
 *
 * @typedef {'warn' | 'block'} Level Warn above 30 words; block above 45.
 *
 * @typedef {object} Finding An added sentence over 30 words.
 * @property {string} path The file, as given.
 * @property {number} line The line, from 1, where the sentence starts.
 * @property {number} words Its word count.
 * @property {Level} level
 * @property {string} opening Its first eight words, joined by one space.
 *
 * @typedef {object} LintSettings The lint's fixed numbers.
 * @property {number} warn A sentence over this many words warns.
 * @property {number} block A sentence over this many words blocks.
 * @property {number} openingWords How many words a finding quotes.
 *
 * @typedef {{ base: string, paths: string[] } | { refusal: string }} Invocation
 *   The arguments read: the base as given (`HEAD` when none) and the paths, or
 *   the refusal's text.
 */

export {};
