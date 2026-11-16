/**
 * Single typedef home for the provenance check's bounded context (see
 * scripts/DOCS.md § Provenance check). The merge check imports from here, one
 * way — never redeclare.
 *
 * @typedef {'dated-ruling' | 'measured-tag' | 'stale-status'} FlagKind What a
 *   flagged line holds: a ruling with its date, a sourced-claim tag, or a word
 *   that says a thing is not there yet.
 *
 * @typedef {object} Flag One line of an in-scope file that holds a task
 *   reference the check knows.
 * @property {string} path The file, repository-relative, `/`-separated.
 * @property {number} line Its line number, from 1.
 * @property {FlagKind} kind
 * @property {string} text The matched text, exactly as the line holds it.
 */

export {};
