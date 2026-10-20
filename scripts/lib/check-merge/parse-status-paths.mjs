/**
 * The Inspect phase's pure step (scripts/DOCS.md § Merge check): the
 * worktree's status into the paths the worktree holds uncommitted.
 *
 * - **Input** — the whole output of
 *   `git status --porcelain=v1 -z --untracked-files=all --ignore-submodules=none --no-renames`:
 *   records, each `XY`, a space and a path, each ended by a NUL. The entry asks
 *   with `--no-renames`, so a rename arrives as two records, a deletion and an
 *   addition; a record whose `X` or `Y` is `R` or `C` (a rename or copy, as
 *   git writes one without that flag) is still read: its path is followed by a
 *   second NUL-ended field, its source path.
 * - **Output** — every path the records name, in their order, each exactly as
 *   git wrote it (a path may hold spaces or a line feed), a path two records
 *   name named twice; a rename's or copy's source path follows its own path.
 *   Empty output gives no paths.
 * - **Throws** an `Error` naming what it met when the output is not records:
 *   it is not empty and does not end with a NUL, a record is shorter than `XY`,
 *   a space and one character, its third character is not a space, or a rename
 *   or copy record has no source field or an empty one. The entry fails closed
 *   on it.
 */

/**
 * @param {string} _output
 * @returns {string[]}
 */
export default function parseStatusPaths(_output) {
	throw new Error('parseStatusPaths: not implemented');
}
