import path from 'node:path';

/**
 * The Locate phase (DOCS.md § Execution phases): an import, as the importing
 * file's path and the specifier it writes, becomes an edge between two package
 * paths — or nothing, where the rule has no verdict to give.
 *
 * Rules:
 * - Only a relative specifier — one starting `./` or `../` — names a file of
 *   the package; any other (`acorn`, `node:path`, `@utils/x`) gives `null`.
 * - Anything from the first `?` on is dropped (`./reference.md?raw` names
 *   `./reference.md`). The extension is kept as written: no file is read and
 *   nothing is resolved, so `./a.js` naming `a.ts` stays `a.js`, a missing
 *   file is judged by its path alone, and a directory specifier stays the
 *   directory.
 * - The target is the specifier joined to the importing file's directory and
 *   normalized, POSIX separators.
 * - Both paths are taken relative to `packageRoot`. Where either lies outside
 *   it — a segment of `..` left over, or the package's directory itself — the
 *   result is `null`: the edge is not between two files of the package.
 * - `filename` and `packageRoot` are absolute paths; a relative one throws a
 *   `TypeError` naming the parameter — the caller resolves the importing file
 *   against its working directory first.
 * - The edge returned is frozen.
 *
 * @typedef {import('./types.mjs').ImportEdge} ImportEdge
 */

/**
 * @param {string} filename The importing file, absolute.
 * @param {string} specifier The module specifier as written.
 * @param {string} packageRoot The package's directory, absolute.
 * @returns {ImportEdge | null}
 */
export default function toImportEdge(filename, specifier, packageRoot) {
	if (!path.posix.isAbsolute(filename)) {
		throw new TypeError(`toImportEdge: filename must be absolute: ${filename}`);
	}
	if (!path.posix.isAbsolute(packageRoot)) {
		throw new TypeError(
			`toImportEdge: packageRoot must be absolute: ${packageRoot}`,
		);
	}
	if (!specifier.startsWith('./') && !specifier.startsWith('../')) return null;

	const queryAt = specifier.indexOf('?');
	const bare = queryAt === -1 ? specifier : specifier.slice(0, queryAt);
	const targetAbsolute = path.posix.join(path.posix.dirname(filename), bare);

	const importer = path.posix.relative(packageRoot, filename);
	const target = path.posix.relative(packageRoot, targetAbsolute);
	if (isOutside(importer) || isOutside(target)) return null;
	return Object.freeze({ importer, target });
}

/** @param {string} relative A path relative to the package's directory. */
function isOutside(relative) {
	return relative === '' || relative === '..' || relative.startsWith('../');
}
