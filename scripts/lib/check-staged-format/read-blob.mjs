/**
 * The Read phase — the other half of the hook-index reading both git-hook
 * checkers share (scripts/DOCS.md § Staged-format checker): one blob from the
 * object store by its object name, never from the working tree. Covered by
 * the integration tests in `scripts/tests/`.
 */

import { spawnSync } from 'node:child_process';

/**
 * @param {string} objectId
 * @returns {string} The blob's content, decoded as UTF-8.
 * @throws {Error} When git cannot read the object — the caller fails closed.
 */
export default function readBlob(objectId) {
	// WHY maxBuffer Infinity: spawnSync caps output at 1 MiB by default, and a
	// blob is read whole, whatever its size.
	const result = spawnSync('git', ['cat-file', 'blob', objectId], {
		encoding: 'utf8',
		maxBuffer: Infinity,
	});
	if (result.error) {
		throw new Error(`readBlob: git could not run: ${result.error.message}`);
	}
	if (result.status !== 0) {
		throw new Error(
			`readBlob: git cannot read ${objectId}: ${result.stderr.trim()}`,
		);
	}
	return result.stdout;
}
