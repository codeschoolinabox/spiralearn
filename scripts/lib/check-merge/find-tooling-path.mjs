/**
 * Part of the Run steps phase (scripts/DOCS.md § Merge check): the branch's
 * changed paths into the first tooling path among them, or `null` — whether the
 * merge steps run the tooling tests (scripts/README.md § Merge check).
 */

/**
 * @param {readonly string[]} changedPaths The changed paths, in git's order.
 * @returns {string | null} The first tooling path, or `null` when there is none.
 */
export default function findToolingPath(changedPaths) {
	throw new Error(`findToolingPath: not implemented (${changedPaths.length})`);
}
