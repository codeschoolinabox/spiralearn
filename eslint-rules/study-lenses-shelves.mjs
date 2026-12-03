/**
 * study-lenses-shelves — the study-lenses package's shelf rule, **up-or-across**
 * (src/lib/study-lenses/README.md § Glossary; human rulings 2026-09-23), as
 * pure functions over import edges. The shelf test beside this file runs them
 * over every import in the package; the eslint zones in eslint.config.mjs
 * (Zone 2c) catch the same reaches between regions, and only those.
 *
 * A shelf is a `lib/` or `components/` directory, the shared machinery of the
 * directory that holds it. An importer takes from its own directory's shelves
 * and every enclosing directory's (up), or from a sibling's public surface
 * (across) — never from a sibling's shelf (down). Paths are package-relative
 * POSIX paths: `orchestrate/derive-study.ts`, never `src/lib/study-lenses/…`.
 *
 * @module study-lenses-shelves
 */

import ts from 'typescript';

/**
 * The shelf an import reaches down into, or `null` when the edge goes up or
 * across. A target inside nested shelves is checked at every one of them, and
 * the answer is the OUTERMOST shelf the importer cannot reach: the reach goes
 * down from there, and every shelf nested below it is out of reach as well.
 * Paths compare by whole segments, so `lenses/writeme-extra/` is not inside
 * `lenses/writeme/` and `library/` is not a shelf.
 *
 * @param {string} importer the importing file, package-relative
 * @param {string} target the imported path, package-relative, resolved
 * @returns {string | null} the violated shelf's path, e.g. `languages/js/lib`
 */
export function violatedShelf(importer, target) {
	const directory = importer.split('/').slice(0, -1);
	const segments = target.split('/').slice(0, -1);
	const at = segments.findIndex(
		(segment, index) =>
			SHELVES.has(segment) && !encloses(segments.slice(0, index), directory),
	);
	return at === -1 ? null : segments.slice(0, at + 1).join('/');
}

/**
 * Whether a down-reach is one of the dated exceptions `STUDY_LENSES_LIB_EXCEPTIONS`
 * lists: keyed by the target's region, then by the leaf on that region's own
 * top-level `lib/`, naming the importer regions permitted to consume it. The
 * exception covers the leaf, never a shelf nested inside it.
 *
 * @param {string} importer the importing file, package-relative
 * @param {string} target the imported path, package-relative, resolved
 * @param {readonly string[]} regions the package's regions
 * @param {Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>} exceptions
 * @returns {boolean}
 */
export function isExceptedEdge(importer, target, regions, exceptions) {
	const targetRegion = regionOf(target, regions);
	const importerRegion = regionOf(importer, regions);
	if (targetRegion === undefined || importerRegion === undefined) return false;
	const shelf = `${targetRegion}/lib/`;
	if (!target.startsWith(shelf)) return false;
	const [leaf, ...rest] = target.slice(shelf.length).split('/');
	const belowLeaf = rest.slice(0, -1).some((segment) => SHELVES.has(segment));
	return (
		!belowLeaf &&
		(exceptions[targetRegion]?.[leaf] ?? []).includes(importerRegion)
	);
}

/**
 * Whether a down-reach is the one edge a listed shelf-edge exception names
 * (`STUDY_LENSES_SHELF_EDGE_EXCEPTIONS`): the importer inside the listed
 * module directory — its files, its tests, its own nested shelves — and the
 * target exactly the listed file. Directories compare by whole segments, so
 * `embodiments/scm-x/` is not inside `embodiments/scm/`; the target compares
 * as written, so `types.js` beside a listed `scan.js` is not listed.
 *
 * @remarks No property tests: lookup table.
 *
 * @param {string} importer the importing file, package-relative
 * @param {string} target the imported path, package-relative, resolved
 * @param {{ readonly importer: string, readonly target: string }} listed
 * @returns {boolean}
 */
export function isListedEdge(importer, target, listed) {
	return importer.startsWith(`${listed.importer}/`) && target === listed.target;
}

/**
 * The relative module specifiers a source text imports or re-exports — static
 * imports, `export … from`, dynamic `import()` and `require()` — read as
 * syntax, so a string literal that merely looks like a path is not one.
 *
 * @param {string} sourceText
 * @returns {string[]}
 */
export function relativeSpecifiers(sourceText) {
	return ts
		.preProcessFile(sourceText, true, true)
		.importedFiles.map((file) => file.fileName)
		.filter(
			(specifier) => specifier.startsWith('./') || specifier.startsWith('../'),
		);
}

const SHELVES = new Set(['lib', 'components']);

/**
 * @param {readonly string[]} holder
 * @param {readonly string[]} directory
 * @returns {boolean}
 */
function encloses(holder, directory) {
	return holder.every((segment, index) => directory[index] === segment);
}

/**
 * @param {string} file
 * @param {readonly string[]} regions
 * @returns {string | undefined}
 */
function regionOf(file, regions) {
	return [...regions]
		.sort((a, b) => b.length - a.length)
		.find((region) => file.startsWith(`${region}/`));
}
