/**
 * Single typedef home for the staged-format checker's bounded context (see
 * scripts/DOCS.md § Staged-format checker), and for the hook-index reading
 * both git-hook checkers share: this module owns that reading, so the
 * commit-message checker imports `ChangedPath` from here, and `Severity`, which
 * both git-hook checkers share so they report in one vocabulary — never
 * redeclares them.
 *
 * @typedef {object} ListedSide One side of a changed path, as git's listing
 *   writes it.
 * @property {string} mode Git's octal mode: `100644` and `100755` are regular
 *   files, `120000` a symlink, `160000` a submodule.
 * @property {string} objectId The object name the side records.
 *
 * @typedef {object} ChangedPath A path whose hook-index entry differs from
 *   the base tree. A renamed file is two changed paths: the old one with no
 *   index side, the new one with no base side.
 * @property {string} path Repo-relative path, verbatim — spaces, newlines and
 *   non-ASCII kept.
 * @property {ListedSide | null} base The base-tree side; `null` for a path the
 *   base tree does not hold.
 * @property {ListedSide | null} index The hook-index side; `null` for a
 *   deleted path. A changed path with an index side is a commit path.
 *
 * @typedef {'formatted' | 'unformatted' | 'unparseable'} FormatOutcome
 *   `unparseable` is never read as formatted.
 *
 * @typedef {object} PathOutcome The format outcome of one checked path.
 * @property {string} path
 * @property {FormatOutcome} outcome
 * @property {string | null} detail Prettier's first error line, for an
 *   `unparseable` blob only; `null` otherwise.
 *
 * @typedef {'error' | 'advisory'} Severity `error` sets exit 1; `advisory` is
 *   printed and never affects the exit code.
 *
 * @typedef {object} Finding One thing the commit-blob check reports — the
 *   governance checker's finding shape, with this checker's own check name.
 * @property {string} path The checked path.
 * @property {null} line Always `null`: the check judges a blob whole.
 * @property {'commit-blob'} check
 * @property {Severity} severity Always `error` here.
 * @property {string} message What was found and its fix.
 *
 * @typedef {object} Report What a checker hands back to its entry.
 * @property {0 | 1} exitCode `1` when any finding is an `error`.
 * @property {Finding[]} findings In the order the paths were listed.
 * @property {string} text The findings as printed; empty when there are none.
 */

export {};
