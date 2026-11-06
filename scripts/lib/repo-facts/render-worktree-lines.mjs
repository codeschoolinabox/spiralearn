/**
 * The oracle's two worktree lines as the values it prints, from its four git
 * calls as run (scripts/DOCS.md § Measured-facts oracle). Pure: it reads its
 * argument and changes nothing. It returns `WorktreeValues`, the printed
 * strings — not the condenser's `WorktreeLines`.
 *
 * The README's rule (scripts/README.md § Measured-facts oracle, **worktree
 * lines**): "Each prints `none` when empty; detached, the second prints that
 * HEAD is on no branch. A git exit other than 0 is a failure value under the
 * same label, never `none`." Exactly, in this order:
 *
 * 1. **Each line's calls, answered or not.** A call is answered where its
 *    `status` is `0`, and `head` where it is `0` or `1` (`1` → `headRef`
 *    `null`, detached); any other status, `null` included, is a call that
 *    failed. `worktrees` rests on `topLevel` and `list`; `mergedBranches` on
 *    `head`, `list` and `merged`.
 * 2. **The condenser, called once** (`lib/repo-facts/condense-worktrees.mjs`):
 *    `topLevel` is `topLevel`'s stdout up to its first `\n`, or `''` where it
 *    failed; `headRef` is `head`'s stdout up to its first `\n` where it exited
 *    `0`, and `null` where it exited `1` or failed; `worktreeList` and
 *    `mergedBranches` are `list`'s and `merged`'s stdout, or `''` where that
 *    call failed; both statuses are `0`. Its output is read only for a line
 *    whose calls all answered, so the condenser's own status-failure text is
 *    never printed: where `list` exits `128` with stderr `fatal: x`, both
 *    values are `FAILED TO RUN: git worktree list --porcelain -z exited 128:
 *    fatal: x`.
 * 3. **Escaping, before any join.** Each list item, and each failure's text,
 *    passes through `lib/shared/escape-text.mjs` before it is joined —
 *    `formatFacts` escapes nothing, and splits a value at a raw `\n` to print
 *    it as a block. A failed call's text is `<command> exited <n>: <line>`:
 *    `<command>` its command below, `<n>` its status as `String` writes it or
 *    `no status` where it is `null`, `<line>` its stderr up to the first `\n`,
 *    and `: <line>` left off where stderr is empty. The condenser's
 *    `{ failure }` — only the merged line's foreign line, at exit `0` — is
 *    escaped the same way.
 * 4. **The join**, for either value alike: a line with a failed call is
 *    `FAILED TO RUN: ` and then the texts of the calls it rests on that
 *    failed, in the order `topLevel`, `head`, `list`, `merged`, joined by
 *    `; `. Otherwise the condenser's value for it: a list → its items joined
 *    at `\n`, or `none` where it is empty; `'detached'` → `HEAD is on no
 *    branch`; `{ failure }` → its text, never after `FAILED TO RUN: `. The
 *    only raw control character a value holds is the `\n` between items.
 *
 * The commands: `topLevel` `git rev-parse --show-toplevel`; `head`
 * `git symbolic-ref -q HEAD`; `list` `git worktree list --porcelain -z`;
 * `merged` `git branch --merged HEAD --format=%(refname)`.
 *
 * @typedef {import('./types.mjs').WorktreeRuns} WorktreeRuns
 * @typedef {import('./types.mjs').WorktreeValues} WorktreeValues
 */

/**
 * @param {WorktreeRuns} _runs
 * @returns {WorktreeValues}
 */
export default function renderWorktreeLines(_runs) {
	throw new Error('renderWorktreeLines: not implemented');
}
