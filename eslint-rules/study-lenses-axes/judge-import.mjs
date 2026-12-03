/**
 * The Judge phase (DOCS.md § Execution phases): whether the package's import
 * rules let an edge through. Pure, by path alone — no file is read.
 *
 * A **root** is a path's first folder, compared whole: `evaluators-extra` is
 * not `evaluators`, and `languages/js/evaluators/x.ts` is on `languages`. A
 * file at the package's top has the root `''`.
 *
 * Rules, in order; the first that applies decides:
 * 1. **Out of scope.** An importer or a target whose root ends in
 *    `-deprecated` (`evaluators-deprecated`, `orchestrate-deprecated`) is
 *    allowed: such a tree is not the package's own. A root that only contains
 *    the word (`deprecated-x`) is in scope.
 * 2. **Shelf.** Where `violatedShelf(importer, target)` names a shelf — a
 *    sibling's `lib/` or `components/`, reached down into, at any depth, from
 *    any root (README.md § Glossary, **up-or-across**) — the edge is refused
 *    with that shelf, unless `isExceptedEdge` lets it through on
 *    `regions` and `libExceptions`, or `isListedEdge` does on one of
 *    `listedEdges`. A target whose last segment is `lib` or `components` names
 *    that shelf itself — a directory specifier, which resolves to its index —
 *    and is judged as a file inside it.
 * 3. **An importer on an axis.** Refused by default: an importer on
 *    `evaluators` may take a target on `evaluators`, `contracts` or `lib`; an
 *    importer on `embodiments` may also take one on `embodiments`. Any other
 *    target root — `lenses`, `orchestrate`, `components`, `languages`, `''`,
 *    and `embodiments` from `evaluators` — is refused, naming both roots.
 * 4. **Into an axis from `languages`.** An importer on `languages` taking a
 *    target on `evaluators` or `embodiments` is refused, naming both roots.
 * 5. Anything else is allowed: the rule gives no verdict on it, and the
 *    remaining zones of the lint config hold it.
 *
 * Within the axes, nothing depends on a language's or a module's name: any
 * evaluator imports any evaluator, and any embodiment module, or a language
 * folder's shared directory, imports any of either, by public surface — the
 * shelf rule is what keeps a sibling's machinery private. The verdict is
 * frozen.
 *
 * @typedef {import('./types.mjs').ImportEdge} ImportEdge
 * @typedef {import('./types.mjs').Exceptions} Exceptions
 * @typedef {import('./types.mjs').Verdict} Verdict
 */

/**
 * @param {ImportEdge} _edge
 * @param {Exceptions} _exceptions
 * @returns {Verdict}
 */
export default function judgeImport(_edge, _exceptions) {
	throw new Error('judgeImport: not implemented');
}
