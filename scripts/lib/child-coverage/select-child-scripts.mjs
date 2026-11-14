import { fileURLToPath } from 'node:url';

/**
 * The Read phase's filter (scripts/DOCS.md § Child-process coverage): the child
 * scripts of the parsed child dumps.
 *
 * - **Kept** — a script entry whose `url` starts with `file:///` (a file on
 *   disk, no host — `file://localhost/…` included among the dropped), which
 *   `fileURLToPath` turns into a path, whose path holds no `node_modules`
 *   segment, and for which `isIncluded(path)` is true.
 * - **Dropped** — every other entry: node's own `node:` scripts, an empty or
 *   other-scheme `url`, a `file://` URL with a host, a `file:///` URL that
 *   `fileURLToPath` refuses (an encoded `/`, a malformed `%` escape), a
 *   dependency's file, and a path the run's include and exclude refuse.
 *   `isIncluded` is called only for a `file:///` URL `fileURLToPath` accepts,
 *   outside `node_modules`.
 * - **Order and repeats** — dumps in the order given, each dump's entries in
 *   its own order; the same file in many dumps is kept once per dump, since
 *   each child's counts add up.
 * - **Output** — a frozen array of frozen deep copies of the kept entries; the
 *   dumps given are never written or frozen, at any depth.
 * - **Never throws** on a dump of the `ProcessCoverage` shape.
 *
 * @param {readonly import('./types.mjs').ProcessCoverage[]} dumps
 * @param {(path: string) => boolean} isIncluded Whether the run's include and
 *   exclude admit a file path.
 * @returns {readonly import('./types.mjs').ScriptCoverage[]}
 */
export default function selectChildScripts(dumps, isIncluded) {
	const kept = dumps
		.flatMap(readResult)
		.filter((entry) => isKept(entry.url, isIncluded))
		.map(copyFrozen);
	return Object.freeze(kept);
}

/** @param {import('./types.mjs').ProcessCoverage} dump */
function readResult(dump) {
	return dump.result;
}

/**
 * @param {string} url
 * @param {(path: string) => boolean} isIncluded
 */
function isKept(url, isIncluded) {
	if (!url.startsWith('file:///')) return false;
	const path = toPath(url);
	if (path === undefined) return false;
	if (path.split('/').includes('node_modules')) return false;
	return isIncluded(path);
}

/** @param {string} url */
function toPath(url) {
	try {
		return fileURLToPath(url);
	} catch {
		return undefined;
	}
}

/**
 * A deep copy, frozen at every depth.
 *
 * @param {import('./types.mjs').ScriptCoverage} script
 * @returns {import('./types.mjs').ScriptCoverage}
 */
function copyFrozen(script) {
	return Object.freeze({
		scriptId: script.scriptId,
		url: script.url,
		functions: freezeList(script.functions.map(copyFunction)),
	});
}

/** @param {import('./types.mjs').FunctionCoverage} fn */
function copyFunction(fn) {
	return Object.freeze({
		functionName: fn.functionName,
		ranges: freezeList(fn.ranges.map(copyRange)),
		isBlockCoverage: fn.isBlockCoverage,
	});
}

/** @param {import('./types.mjs').CoverageRange} range */
function copyRange(range) {
	return Object.freeze({
		startOffset: range.startOffset,
		endOffset: range.endOffset,
		count: range.count,
	});
}

/**
 * Freezes a list the typedefs declare mutable: the types describe the dump as
 * parsed, and the frozen copy keeps their shape.
 *
 * @template T
 * @param {T[]} list
 * @returns {T[]}
 */
function freezeList(list) {
	return /** @type {T[]} */ (Object.freeze(list));
}
