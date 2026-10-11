/**
 * Single typedef home for the shared leaves (see scripts/DOCS.md § Shared
 * leaves). The security trigger imports from here, one way — never redeclare.
 *
 * @typedef {object} AddedLine One line a change adds.
 * @property {number} line 1-based line number on the new side.
 * @property {string} text The line's text, without its `+` marker.
 *
 * @typedef {object} DiffFile One changed file, as the raw listing and the
 *   patch of the same git command give it.
 * @property {string} path Repo-relative path, from the raw listing, verbatim.
 * @property {'added' | 'modified' | 'deleted'} status
 * @property {string | null} newMode The changed side's mode, from the raw
 *   listing: `100644` or `100755` a regular file, `120000` a symlink,
 *   `160000` a submodule; `null` for a deleted file.
 * @property {string | null} newObject The changed side's object name, from
 *   the raw listing — for a submodule, the commit it records; `null` for a
 *   deleted file. All zeros for a working-tree side git has not hashed.
 * @property {boolean} isBinary Git renders the file binary: its patch says
 *   `Binary files … differ` (for a type change, in either of its two
 *   sections), so its patch carries no lines. The security trigger's reading
 *   also marks it where the file's numstat record is `-` and `-`, which alone
 *   catches a mode-only change to a binary file.
 * @property {AddedLine[]} addedLines Empty for a deleted, binary, mode-only,
 *   empty or submodule file.
 */

export {};
