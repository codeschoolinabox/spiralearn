/**
 * The provenance check's Select phase (scripts/DOCS.md § Provenance check):
 * whether a path is one the check reads — the files DEV.md § No task references
 * in module docs or code binds. Pure: it reads its argument and changes
 * nothing.
 *
 * A path — repository-relative, `/`-separated, as git names it — is in scope
 * exactly when every one of these holds, each compared case for case:
 *
 * 1. It is `README.md` at the top level; or its first segment is one of
 *    `src`, `scripts`, `eslint-rules`, or its first two are `.claude/hooks`.
 * 2. Outside the top level's `README.md`, its last segment is code — it ends
 *    in `.ts`, `.tsx`, `.js`, `.jsx`, `.mjs`, `.cjs` or `.py` — or a module
 *    document: `README.md`, `DOCS.md`, `notional-machine.md`,
 *    `machine-twin.md`, `data-model.md`, or any `.md` file with a segment
 *    `ux` above it.
 * 3. No segment contains `deprecated`.
 * 4. It is not under `scripts/lib/check-provenance/`, and its last segment
 *    does not start with `check-provenance` under `scripts/tests/`: those
 *    files quote the patterns they find.
 *
 * Anything else — the empty string included — is out of scope; nothing
 * throws.
 */

const CODE_EXTENSIONS = /\.(?:ts|tsx|js|jsx|mjs|cjs|py)$/;
const MODULE_DOCUMENTS = new Set([
	'README.md',
	'DOCS.md',
	'notional-machine.md',
	'machine-twin.md',
	'data-model.md',
]);

/**
 * @param {string} path
 * @returns {boolean}
 */
export default function isInScope(path) {
	if (path === 'README.md') return true;
	const segments = path.split('/');
	const last = segments[segments.length - 1];
	return (
		hasRoot(segments) &&
		isCodeOrModuleDocument(segments, last) &&
		!segments.some(isDeprecated) &&
		!isTheCheckItself(path, segments, last)
	);
}

/** @param {string[]} segments */
function hasRoot(segments) {
	const [first, second] = segments;
	return (
		first === 'src' ||
		first === 'scripts' ||
		first === 'eslint-rules' ||
		(first === '.claude' && second === 'hooks')
	);
}

/**
 * @param {string[]} segments
 * @param {string} last
 */
function isCodeOrModuleDocument(segments, last) {
	if (CODE_EXTENSIONS.test(last) || MODULE_DOCUMENTS.has(last)) return true;
	return last.endsWith('.md') && segments.slice(0, -1).includes('ux');
}

/** @param {string} segment */
function isDeprecated(segment) {
	return segment.includes('deprecated');
}

/**
 * @param {string} path
 * @param {string[]} segments
 * @param {string} last
 */
function isTheCheckItself(path, segments, last) {
	if (path.startsWith('scripts/lib/check-provenance/')) return true;
	return (
		segments.length === 3 &&
		segments[0] === 'scripts' &&
		segments[1] === 'tests' &&
		last.startsWith('check-provenance')
	);
}
