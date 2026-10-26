import isDefinition from './is-definition.js';
import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one procedure `define` by R7RS § 5.3.1's equivalence — (define name
 * (lambda formals body …)) — or `null` when its shape does not match.
 *
 * @remarks
 * **Equivalence** (R7RS § 5.3.1, its second and third forms, literally):
 * - `(define (name formal …) body …)` → `(define name (lambda (formal …) body …))`;
 * - `(define (name formal … . rest) body …)` →
 *   `(define name (lambda (formal … . rest) body …))`;
 * - `(define (name . rest) body …)` → `(define name (lambda rest body …))` —
 *   the formals become the leaf `rest` itself, never `(. rest)`.
 *
 * So `(define (f x) (* x 2))` gives `(define f (lambda (x) (* x 2)))` and
 * `(define (f) 1)` gives `(define f (lambda () 1))`.
 *
 * **Shape** — anything else gives `null`: the form passes `isDefinition` and
 * its second item is a branch (a leaf target is the kernel's variable
 * `define`, not this rule's).
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. The `define`
 * leaf, the name, each formal, the `.` and `rest` leaves, and each body form
 * are placed exactly as `itemsOf` gave them. The rule introduces the outer
 * branch, the `lambda` branch, the formals branch (in the first two forms; in
 * the third the formals are the `rest` piece) and the `lambda` leaf, each made
 * with `mintBranch` / `mintLeaf` and carrying
 * `{ from: F, rule: 'define-procedure' }`, `F` the form's own `from` when
 * copied and its `origin.from` when built. No fresh name is bound.
 *
 * **Termination**: the result is a variable `define`, a kernel form, which no
 * rule selects.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isDefinition`.
 * `avoid` is unused but kept for the table's one signature.
 *
 * Properties: for any well-formed procedure `define`, the result's second item
 * is the target's first item, and its third is a `lambda` branch holding every
 * body form in order.
 */
export default function rewriteDefineProcedure(
	form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (items === null || !isDefinition(form)) {
		return null;
	}
	const [defineLeaf, target, ...body] = items;
	const targetItems = itemsOf(target);
	if (targetItems === null) {
		return null;
	}
	const [name, ...formalItems] = targetItems;
	const origin: Origin = {
		from: writtenPathOf(form),
		rule: 'define-procedure',
	};
	const lambda = mintBranch(
		[mintLeaf('lambda', origin), formalsOf(formalItems, origin), ...body],
		origin,
	);
	return mintBranch([defineLeaf, name, lambda], origin);
}

const DOT = '.';

/** The input path of the written form, for a copied or a built piece. */
function writtenPathOf(form: Piece): string {
	return form.kind === 'copied' ? form.from : form.origin.from;
}

/** The lambda's formals: the `rest` piece itself for `(name . rest)`. */
function formalsOf(formalItems: readonly Piece[], origin: Origin): Piece {
	if (formalItems.length === 2 && leafTextOf(formalItems[0]) === DOT) {
		return formalItems[1];
	}
	return mintBranch(formalItems, origin);
}
