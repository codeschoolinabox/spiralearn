/**
 * The Select test files phase (scripts/DOCS.md § Commit-message checker):
 * of the changed paths, those whose name ends `.test.ts` or
 * `.test.tsx`. Chosen by name from the listing, never by a git pathspec glob,
 * which a pathspec environment variable can make match nothing.
 *
 * @typedef {import('./types.mjs').ChangedPath} ChangedPath
 */

/**
 * @param {ChangedPath[]} changed
 * @returns {ChangedPath[]} The test files, in their given order, deleted ones
 *   included.
 */
export default function selectTestFiles(changed) {
	return changed.filter(isTestFile);
}

const TEST_FILE_ENDINGS = ['.test.ts', '.test.tsx'];

/**
 * @param {ChangedPath} changedPath
 * @returns {boolean}
 */
function isTestFile({ path }) {
	return TEST_FILE_ENDINGS.some((ending) => path.endsWith(ending));
}
