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
 * @param {TestFileBlobs[]} testFiles
 * @returns {number} Above zero when the commit removes more markers than it
 *   adds; zero or below otherwise.
 */
export default function countPinMarkers(testFiles) {
	return testFiles.map(countRemovedMarkers).reduce((sum, n) => sum + n, 0);
}

const PIN_MARKER = '// PINNED(';

/**
 * @param {TestFileBlobs} testFile
 * @returns {number} The file's base-side marker lines minus its index-side
 *   ones.
 */
function countRemovedMarkers({ baseText, indexText }) {
	return countMarkerLines(baseText) - countMarkerLines(indexText);
}

/**
 * @param {string | null} blobText `null` when the side does not exist.
 * @returns {number}
 */
function countMarkerLines(blobText) {
	if (blobText === null) return 0;
	return blobText.split('\n').filter((line) => line.includes(PIN_MARKER))
		.length;
}
