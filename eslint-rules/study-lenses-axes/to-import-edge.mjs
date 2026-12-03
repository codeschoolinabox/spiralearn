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
 * @param {string} _filename The importing file, absolute.
 * @param {string} _specifier The module specifier as written.
 * @param {string} _packageRoot The package's directory, absolute.
 * @returns {ImportEdge | null}
 */
export default function toImportEdge(_filename, _specifier, _packageRoot) {
	throw new Error('toImportEdge: not implemented');
}
