/**
 * Part of the Run steps phase (scripts/DOCS.md § Merge check): the branch's
 * changed paths into the first tooling path among them, or `null` — whether the
 * merge steps run the tooling tests (scripts/README.md § Merge check).
 *
 * - **Input** — repository-relative paths as git names them, `/`-separated, in
 *   git's order; each non-empty (the entry drops the empty fields of git's
 *   NUL-ended output).
 * - **A tooling path** — one with no `/` (a top-level file, a dotfile
 *   included), or one whose first segment, the text before its first `/`,
 *   lowercased by `String.prototype.toLowerCase` (locale-independent), is
 *   exactly one of `scripts`, `.claude`, `eslint-rules`,
 *   `.github`, `.husky`, `vitest-stubs` or `patches`. Lowercased because a
 *   case-insensitive file system (macOS) makes `Scripts/` the same folder; a
 *   look-alike first segment (`scripts-old`, `.claude-x`) or a tooling name
 *   deeper down (`src/scripts/x`) is no tooling path.
 * - **Output** — the first input path that is a tooling path, exactly as given;
 *   `null` when none is (an empty input included).
 *
 * Pure: no git, no file system.
 */

/**
 * @param {readonly string[]} changedPaths The changed paths, in git's order.
 * @returns {string | null} The first tooling path, or `null` when there is none.
 */
export default function findToolingPath(changedPaths) {
	return changedPaths.find(isToolingPath) ?? null;
}

const TOOLING_ROOTS = new Set([
	'scripts',
	'.claude',
	'eslint-rules',
	'.github',
	'.husky',
	'vitest-stubs',
	'patches',
]);

/**
 * @param {string} changedPath
 * @returns {boolean}
 */
function isToolingPath(changedPath) {
	const slash = changedPath.indexOf('/');
	if (slash === -1) {
		return true;
	}
	return TOOLING_ROOTS.has(changedPath.slice(0, slash).toLowerCase());
}
