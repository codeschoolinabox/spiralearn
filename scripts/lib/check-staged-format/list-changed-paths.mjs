/**
 * The List phase's git half — one half of the hook-index reading both
 * git-hook checkers share (scripts/DOCS.md § Staged-format checker). It asks
 * git, read-only, for the hook index's changed paths against the base tree:
 * HEAD's tree, or the empty tree on a branch with no commit yet. It reads the
 * index git named in `GIT_INDEX_FILE`, or the repository's own outside a
 * hook, and never refreshes it. Covered by the integration tests in
 * `scripts/tests/`, not by the pure-layer tests.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 */

/**
 * @returns {ChangedPath[]} In listing order.
 * @throws {Error} When git cannot list — the caller fails closed.
 */
export default function listChangedPaths() {
	throw new Error('listChangedPaths: not implemented');
}
