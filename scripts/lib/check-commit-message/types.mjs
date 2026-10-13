/**
 * Single typedef home for the commit-message checker's bounded context (see
 * scripts/DOCS.md § Commit-message checker). The hook-index reading's types
 * are the staged-format checker's, and the trigger result is the security
 * trigger's, each imported one way, never redeclared.
 *
 * @typedef {import('../check-staged-format/types.mjs').ChangedPath} ChangedPath
 * @typedef {import('../check-staged-format/types.mjs').Severity} Severity
 * @typedef {import('../security-trigger/types.mjs').TriggerResult} TriggerResult
 *
 * @typedef {object} CommitMessage The message file after cleaning: comment
 *   lines and the scissors section dropped.
 * @property {string} subject The first non-blank paragraph, its lines joined
 *   with single spaces.
 * @property {string[]} [subjectLines] The subject's paragraph, line by line,
 *   as written; empty when the message is. The Clean phase always sets it;
 *   a message built without it is read as having no line after the
 *   subject's first.
 * @property {string[]} body Every line after the subject's paragraph, leading
 *   and trailing blank lines dropped, blank lines between paragraphs kept.
 *
 * @typedef {object} GitState What git's merge and revert state say, read
 *   before any index is.
 * @property {boolean} isMerging `MERGE_HEAD` exists.
 * @property {string | null} revertTarget The full object name `REVERT_HEAD`
 *   points to; `null` when no revert is pending.
 *
 * @typedef {'merge' | 'revert'} Exemption
 *
 * @typedef {object} TestFileBlobs Both sides of one changed test file.
 * @property {string} path
 * @property {string | null} baseText The base-tree blob; `null` when the
 *   base tree does not hold the path.
 * @property {string | null} indexText The hook-index blob; `null` when the
 *   commit deletes the path.
 *
 * @typedef {'settings-line' | 'pin' | 'word-ceiling' | 'ruling-label' | 'review-line' | 'pass-line'} CheckName
 *
 * @typedef {object} Finding One thing a check reports — the governance
 *   checker's finding shape, with this checker's own check names.
 * @property {string} path The message file.
 * @property {null} line Always `null`.
 * @property {CheckName} check
 * @property {Severity} severity `error` for every check, but for the one
 *   `advisory` the ruling-label check reports when no ruling table is set.
 * @property {string} message What was found and its fix.
 *
 * @typedef {object} Report What the checker hands back to its entry.
 * @property {0 | 1} exitCode `1` when any finding is an `error`.
 * @property {Finding[]} findings Settings-line, pin, word-ceiling,
 *   ruling-label, review-line, pass-line order.
 * @property {string} text The findings as printed, each path and message
 *   escaped; empty when there are none.
 */

export {};
