/**
 * Single typedef home for the security trigger's bounded context (see
 * scripts/DOCS.md § Security trigger). The commit-message checker and the
 * governance checker import from here, one way — never redeclare.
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
 * @property {boolean} isBinary Git renders the file binary — its patch says
 *   `Binary files … differ` (for a type change, in either of its two
 *   sections), or, as the trigger's reading also asks, its numstat record is
 *   `-` and `-` — so its patch carries no lines.
 * @property {AddedLine[]} addedLines Empty for a deleted, binary, mode-only,
 *   empty or submodule file.
 *
 * @typedef {object} FrontmatterSides Both sides of a changed agent definition
 *   or skill, whole.
 * @property {string} path
 * @property {string | null} baseText The base side; `null` for an added file.
 * @property {string | null} changeText The changed side; `null` for a
 *   deleted file.
 *
 * @typedef {object} Change What a commit — staged, or already made — changes.
 * @property {DiffFile[]} files In listing order.
 * @property {FrontmatterSides[]} frontmatterSides One per changed agent
 *   definition or skill.
 *
 * @typedef {{ kind: 'staged' } | { kind: 'commit', sha: string }} ChangeSource
 *   The hook index (or the repository's index outside a hook) against HEAD,
 *   or one commit against its parent.
 *
 * @typedef {'path' | 'binary' | 'symlink' | 'submodule' | 'agent-or-skill-added' | 'frontmatter' | 'sink' | 'build' | 'coverage-directive'} ReasonKind
 *
 * @typedef {object} TriggerReason One thing that fires the commit's security
 *   pass.
 * @property {ReasonKind} kind
 * @property {string} path
 * @property {number | null} line The added line's number, for `sink`,
 *   `build` and `coverage-directive`; `null` otherwise.
 * @property {string} detail The list entry matched, as a glob; `rendered
 *   binary`; the symlink's target; the commit a submodule records; what was
 *   added; the frontmatter key
 *   changed or what kept the sides from being compared; the line's text, cut
 *   to 200 characters; or — for `coverage-directive` — that text and the
 *   criterion the pass judges it by.
 *
 * @typedef {object} TriggerResult
 * @property {TriggerReason[]} reasons The trigger fires when this is
 *   non-empty.
 * @property {string[]} governanceDocuments Every changed governance
 *   document, whether or not a reason fires: each owes checklist 6, run
 *   fresh, with its security item.
 */

export {};
