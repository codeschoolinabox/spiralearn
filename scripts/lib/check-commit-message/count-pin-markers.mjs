/**
 * The Count phase (scripts/DOCS.md § Commit-message checker): the pin count.
 * Per changed test file, the lines carrying the pin marker in its base-tree
 * blob minus those in its hook-index blob, a missing side counting zero;
 * summed over the commit. Taken from whole blobs, never from diff output, so
 * no diff setting can reshape it. Per file this equals the removed marker
 * lines minus the added ones; a moved or reworded pin counts zero.
 *
 * @typedef {import('./types.mjs').TestFileBlobs} TestFileBlobs
 */

/**
 * @param {TestFileBlobs[]} _testFiles
 * @returns {number} Above zero when the commit removes more markers than it
 *   adds; zero or below otherwise.
 */
export default function countPinMarkers(_testFiles) {
	throw new Error('countPinMarkers: not implemented');
}
