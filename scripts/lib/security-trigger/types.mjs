/**
 * Single typedef home for the security trigger's bounded context (see
 * scripts/DOCS.md § Security trigger). The commit-message checker imports
 * from here, one way — never redeclare. `AddedLine` and `DiffFile` live in
 * the shared leaves' typedef home (lib/shared/types.mjs, scripts/DOCS.md
 * § Shared leaves), imported one way and named here so every reference to
 * this file still resolves.
 *
 * @typedef {import('../shared/types.mjs').AddedLine} AddedLine
 * @typedef {import('../shared/types.mjs').DiffFile} DiffFile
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
