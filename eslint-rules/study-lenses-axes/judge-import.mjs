import {
	isExceptedEdge,
	isListedEdge,
	violatedShelf,
} from '../study-lenses-shelves.mjs';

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
 *    allowed: such a tree is not the package's own. A target that names such
 *    a tree's own folder — a directory specifier, `evaluators-deprecated` — is
 *    an import into it, allowed too. A root that only contains the word
 *    (`deprecated-x`) is in scope.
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

const EVALUATOR_ACCEPTS = new Set(['evaluators', 'contracts', 'lib']);
const EMBODIMENT_ACCEPTS = new Set([
	'embodiments',
	'evaluators',
	'contracts',
	'lib',
]);

/**
 * @param {ImportEdge} edge
 * @param {Exceptions} exceptions
 * @returns {Verdict}
 */
export default function judgeImport(edge, exceptions) {
	const { importer, target } = edge;
	const importerRoot = rootOf(importer);
	const file = asFile(target);
	const targetRoot = targetRootOf(file);

	if (isDeprecated(importerRoot) || isDeprecated(targetRoot)) {
		return Object.freeze({ allowed: true });
	}

	const shelf = violatedShelf(importer, file);
	if (shelf !== null && !isLetThrough(importer, file, exceptions)) {
		return Object.freeze({ allowed: false, reason: 'shelf', shelf });
	}

	const accepts = acceptedRoots(importerRoot, targetRoot);
	if (accepts === false) {
		return Object.freeze({
			allowed: false,
			reason: 'axis',
			importerRoot,
			targetRoot,
		});
	}
	return Object.freeze({ allowed: true });
}

/** @param {string} packagePath */
function rootOf(packagePath) {
	const segments = packagePath.split('/');
	return segments.length > 1 ? segments[0] : '';
}

// A one-segment target ending `-deprecated` names that tree's own folder (a
// directory specifier); any other one-segment target is a file at the top.
/** @param {string} target */
function targetRootOf(target) {
	return !target.includes('/') && isDeprecated(target)
		? target
		: rootOf(target);
}

/** @param {string} root */
function isDeprecated(root) {
	return root.endsWith('-deprecated');
}

// A directory specifier naming a shelf resolves to its index: judge it as a
// file inside the shelf.
/** @param {string} target */
function asFile(target) {
	const last = target.split('/').at(-1);
	return last === 'lib' || last === 'components' ? `${target}/index` : target;
}

/**
 * @param {string} importer
 * @param {string} target
 * @param {Exceptions} exceptions
 */
function isLetThrough(importer, target, exceptions) {
	return (
		isExceptedEdge(
			importer,
			target,
			exceptions.regions,
			exceptions.libExceptions,
		) ||
		exceptions.listedEdges.some((listed) =>
			isListedEdge(importer, target, listed),
		)
	);
}

// false where the axis rules refuse the pair; true where they allow or give
// no verdict.
/**
 * @param {string} importerRoot
 * @param {string} targetRoot
 */
function acceptedRoots(importerRoot, targetRoot) {
	if (importerRoot === 'evaluators') return EVALUATOR_ACCEPTS.has(targetRoot);
	if (importerRoot === 'embodiments') return EMBODIMENT_ACCEPTS.has(targetRoot);
	if (importerRoot === 'languages') {
		return targetRoot !== 'evaluators' && targetRoot !== 'embodiments';
	}
	return true;
}
