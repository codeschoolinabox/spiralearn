/**
 * Typedef home for a cleaned commit message, which the push coverage check
 * reads (see scripts/DOCS.md § Push coverage check).
 *
 * @typedef {object} CommitMessage A commit's raw message after cleaning:
 *   comment lines and the scissors section dropped.
 * @property {string} subject The first non-blank paragraph, its lines joined
 *   with single spaces.
 * @property {string[]} [subjectLines] The subject's paragraph, line by line,
 *   as written; empty when the message is. Cleaning always sets it; the push
 *   coverage check reads its first line as the subject, the empty string
 *   when it is absent.
 * @property {string[]} body Every line after the subject's paragraph, leading
 *   and trailing blank lines dropped, blank lines between paragraphs kept.
 */

export {};
