import type { SexpPath } from '../skimming/types.js';

import isDefinition from './is-definition.js';
import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Rewrite a checked body's leading internal definitions into one `letrec*`
 * form by R7RS § 5.3.2's equivalence, desugaring each procedure definition
 * itself — or return the body unchanged when any of its definitions is
 * malformed or headed by an unknown keyword; every node it introduces carries
 * `from` — the written form that owns the body — and the rule `scan-out`.
 *
 * @remarks
 * **Equivalence** (R7RS § 5.3.2):
 * `body = (define var1 init1) … expr1 expr2 …` →
 * `[(letrec* ((var1 init1) …) expr1 expr2 …)]` — the body becomes one form.
 * A procedure definition becomes its binding desugared by § 5.3.1, as
 * `rewriteDefineProcedure` would: `(define (f x) b …)` gives the binding
 * `(f (lambda (x) b …))`, `(define (f . r) b …)` gives `(f (lambda r b …))`.
 * So `[(define y 2) (define (g z) z) (g y)]` gives
 * `[(letrec* ((y 2) (g (lambda (z) z))) (g y))]`.
 *
 * **When it changes nothing** — it returns the given array itself, unchanged:
 * - the body's first form is not a definition (there is nothing to scan);
 * - any definition in the body is headed by `define-syntax`,
 *   `define-record-type` or `define-values`;
 * - any `define` in the body fails `isDefinition`;
 * - the body holds no expression — outside `isBody`'s contract, and no
 *   `letrec*` can be built without one.
 * The definitions are the body's leading branches headed `define`,
 * `define-syntax`, `define-record-type` or `define-values` (the body is
 * already checked by `isBody`, so none follows an expression).
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each variable,
 * init, procedure name, formal, `.` and `rest` leaf, procedure body form and
 * expression is placed exactly as `itemsOf` gave it; a definition's own
 * `define` leaf is dropped. The rule introduces the `letrec*` branch, its
 * binding list, each binding, each `lambda` branch and formals branch, and
 * the leaves `letrec*` and `lambda`, each made with `mintBranch` / `mintLeaf`
 * and carrying `{ from, rule: 'scan-out' }`, `from` the parameter — the input
 * path of the written form that owns the body. The result is a new frozen
 * array of one piece. No fresh name is bound.
 *
 * **Termination**: the result holds no internal definition of the body; the
 * `letrec*` it introduces steps down to `let`.
 *
 * The body array and its pieces are never frozen or mutated.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isDefinition`.
 *
 * Properties: for any body of k ≥ 1 well-formed variable definitions and m ≥ 1
 * expressions, the result is one `letrec*` branch of m + 2 items whose binding
 * list has k bindings; for any body whose first form is an expression, the
 * result is the given array.
 */
export default function scanOutDefines(
	body: readonly Piece[],
	from: SexpPath,
): readonly Piece[] {
	const itemLists = body.map((form) => definitionItems(form));
	const count = itemLists.findIndex((items) => items.length === 0);
	// -1: every form is a definition, so there is no expression to scan toward.
	if (count <= 0 || !body.slice(0, count).every((form) => isDefinition(form))) {
		return body;
	}
	const origin: Origin = { from, rule: 'scan-out' };
	const bindings = mintBranch(
		itemLists.slice(0, count).map((items) => toBinding(items)),
		origin,
	);
	const expressions = body.slice(count);
	return Object.freeze([
		mintBranch([mintLeaf('letrec*', origin), bindings, ...expressions], origin),
	]);

	function toBinding(items: readonly Piece[]): Piece {
		const [, target, ...rest] = items;
		const targetItems = itemsOf(target);
		if (targetItems === null) {
			return mintBranch([target, ...rest], origin);
		}
		const [name, ...formals] = targetItems;
		return mintBranch([name, toLambda(formals, rest)], origin);
	}

	function toLambda(
		formals: readonly Piece[],
		procedureBody: readonly Piece[],
	): Piece {
		const isRestOnly = formals.length === 2 && leafTextOf(formals[0]) === '.';
		return mintBranch(
			[
				mintLeaf('lambda', origin),
				isRestOnly ? formals[1] : mintBranch(formals, origin),
				...procedureBody,
			],
			origin,
		);
	}
}

const DEFINITION_HEADS: ReadonlySet<string | null> = new Set([
	'define',
	'define-syntax',
	'define-record-type',
	'define-values',
]);

/**
 * A form's items when it is a branch headed by one of the four definition
 * keywords, and an empty array otherwise — a leaf, `()`, or any other head.
 */
function definitionItems(form: Piece): readonly Piece[] {
	const items = itemsOf(form);
	if (items === null) {
		return [];
	}
	const head = items.length === 0 ? null : leafTextOf(items[0]);
	return DEFINITION_HEADS.has(head) ? items : [];
}
