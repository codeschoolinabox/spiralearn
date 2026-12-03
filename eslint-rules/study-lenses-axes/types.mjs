/**
 * Single typedef home for the study-lenses axes rule (README.md § Glossary,
 * DOCS.md). Every file of the rule imports from here, one way — never
 * redeclare.
 *
 * @typedef {string} PackagePath A file's path inside the study-lenses package,
 *   POSIX separators, relative to the package's directory, with no leading
 *   `./` and no `..` segment: `evaluators/minimal/total/index.ts`.
 *
 * @typedef {object} ImportEdge One import between two files of the package.
 * @property {PackagePath} importer The importing file.
 * @property {PackagePath} target The imported file, as its specifier names
 *   it, its extension kept and any `?query` dropped:
 *   `evaluators/minimal/total/index.js` for a `.ts` file.
 *
 * @typedef {{ allowed: true }
 *   | { allowed: false, reason: 'shelf', shelf: PackagePath }
 *   | { allowed: false, reason: 'axis', importerRoot: string, targetRoot: string }} Verdict
 *   Whether the package's import rules let the edge through. A refusal for a
 *   shelf names the outermost shelf the importer cannot reach
 *   (`languages/js/lib`); a refusal for an axis names the two roots — each the
 *   path's first folder, or `''` for a file at the package's top.
 *
 * @typedef {object} ListedEdge A reach down into a shelf the boundary allows
 *   by name: the importing module's directory — its files and its tests — and
 *   the one file it may take.
 * @property {PackagePath} importer A directory.
 * @property {PackagePath} target A file.
 *
 * @typedef {object} Exceptions The reaches into a shelf the boundary allows.
 * @property {readonly string[]} regions The directories a dated exception
 *   names, as package paths (`orchestrate`, `languages/js`): an importer or
 *   target belongs to the longest one it sits in.
 * @property {Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>} libExceptions
 *   Keyed by the region that holds the shelf, then by a leaf of that region's
 *   own top-level `lib/`, naming the importer regions permitted to take it.
 * @property {readonly ListedEdge[]} listedEdges Exact edges into a shelf.
 *
 * @typedef {Exceptions & { packageRoot: string }} RuleOptions The rule's one
 *   option object: the exceptions, and the package's directory as an absolute
 *   path.
 */

export {};
