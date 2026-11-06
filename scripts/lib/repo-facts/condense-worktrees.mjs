/**
 * The oracle's worktree lines, condensed (scripts/DOCS.md § Measured-facts
 * oracle): the agent worktrees under `.worktrees/` with their branches, and
 * the local branches merged into HEAD's branch that no worktree holds. Pure:
 * it reads its argument and changes nothing.
 *
 * The README's rule (scripts/README.md § Measured-facts oracle, **worktree
 * lines**): "each worktree registered under this checkout's `.worktrees/` …
 * with its branch, one git marks prunable included (its folder gone) …; and
 * each local branch merged into HEAD's branch, HEAD's own branch and any
 * branch a worktree has checked out left out … A git exit other than 0 is a
 * failure value under the same label, never `none`." Exactly:
 *
 * **The listing.** `worktreeList` is git's `-z` form, split at NUL only, and
 * no attribute is trimmed, so a `\n` or `\r` stays part of its attribute — a
 * path holding a line break, a `locked` reason, which `-z` leaves unquoted,
 * or a `prunable` one. An attribute starting `worktree ` opens a record, its
 * path the rest of that attribute; each later attribute up to the next such one
 * belongs to that record; attributes before the first are ignored. A record's
 * branch is the rest of its first attribute starting `branch `, or none; it is
 * prunable where one of its attributes is exactly `prunable` or starts
 * `prunable `. Every other attribute (`HEAD <sha>`, `bare`, `locked`, the
 * empty one git writes after each record) is ignored.
 *
 * **`worktrees`.** `worktreeListStatus` other than `0` →
 * `{ failure: 'git worktree list --porcelain -z exited <n>' }`. Otherwise each
 * record whose path starts with the prefix — `topLevel`, less one trailing
 * `/` where it ends in one, then `/.worktrees/` — and is longer than it, in
 * the listing's order, as one string: its path with that `topLevel` part and
 * the `/` after it removed (so it starts `.worktrees/`); then ` on <branch>`,
 * `<branch>` less a leading `refs/heads/` and any other ref in full, or
 * ` detached` where the record has no branch; then ` (prunable)` where it is
 * prunable. `[]` where none is kept; the formatter prints it as `none`.
 *
 * **`mergedBranches`**, the first that applies:
 *
 * 1. Either status other than `0` → `{ failure }`, naming each that failed, in
 *    this order, joined by `; `: `git worktree list --porcelain -z exited <n>`,
 *    `git branch --merged HEAD --format=%(refname) exited <n>`.
 * 2. `headRef` is `null` → `'detached'`, before any line is read: git's own
 *    `(HEAD detached at <sha>)` line, which it prints first whenever HEAD is
 *    detached, is never a foreign line.
 * 3. `mergedBranches` split at `\n`, no line trimmed, empty lines skipped: a
 *    line that does not start `refs/heads/`, or is only that →
 *    `{ failure: 'git branch --merged HEAD --format=%(refname) printed <line>, not a local branch' }`
 *    for the first such line, `<line>` as given (no false zero).
 * 4. Otherwise each line, in its order, that is neither `headRef` nor any
 *    record's branch — a prunable record and one outside `.worktrees/`
 *    included — as its name less `refs/heads/`. `[]` where none is left.
 *
 * `<n>` is the status as `String` writes it. The caller escapes every line it
 * prints.
 *
 * @typedef {import('./types.mjs').WorktreeFactsInput} WorktreeFactsInput
 * @typedef {import('./types.mjs').WorktreeLines} WorktreeLines
 */

/**
 * @param {WorktreeFactsInput} _input
 * @returns {WorktreeLines}
 */
export default function condenseWorktrees(_input) {
	throw new Error('condenseWorktrees: not implemented');
}
