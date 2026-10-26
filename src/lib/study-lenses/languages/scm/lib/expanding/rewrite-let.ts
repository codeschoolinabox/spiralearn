import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `let` form by its R7RS § 7.3 template — ((lambda (name …) body …)
 * init …) — or `null` when its shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `let`, literally):
 * `(let ((name val) …) body1 body2 …)` → `((lambda (name …) body1 body2 …) val …)`.
 * So `(let ((x 1) (y 2)) (+ x y))` gives `((lambda (x y) (+ x y)) 1 2)` and
 * `(let () x)` gives `((lambda () x))`.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `let`, whose second item is a branch passing
 * `isBindings` (a leaf there is named `let`'s, not this rule's), and whose
 * remaining items pass `isBody`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each `name`, each
 * `val` and each body form is placed exactly as `itemsOf` gave it (copied
 * pieces keep their input paths). The rule introduces the outer branch, the
 * `lambda` branch, the formals branch and the `lambda` leaf, each made with
 * `mintBranch` / `mintLeaf` and carrying `{ from: F, rule: 'let' }`, where `F`
 * is the form's own `from` when it is copied and its `origin.from` when it is
 * built (a chain keeps the written form's path). No fresh name is bound.
 *
 * **Termination**: the result holds no `let` the form did not already hold
 * below its head — `let` steps down to `lambda`, a kernel form.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isBindings`,
 * `isBody`. `avoid` is unused by this rule (it binds no fresh name) but kept
 * for the rewrite table's one signature.
 *
 * Properties: for any well-formed `let` of n bindings, the result is a branch
 * of n + 1 items whose first item is a `lambda` branch with n formals; and an
 * init drawn from Scheme leaves comes out as written.
 */
export default function rewriteLet(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
