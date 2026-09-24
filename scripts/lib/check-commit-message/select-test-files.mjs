/**
 * The Select test files phase (scripts/DOCS.md § Commit-message checker):
 * of the changed paths, those whose name ends `.test.ts` or
 * `.test.tsx`. Chosen by name from the listing, never by a git pathspec glob,
 * which a pathspec environment variable can make match nothing.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 */

/**
 * @param {ChangedPath[]} _changed
 * @returns {ChangedPath[]} The test files, in their given order, deleted ones
 *   included.
 */
export default function selectTestFiles(_changed) {
	throw new Error('selectTestFiles: not implemented');
}
