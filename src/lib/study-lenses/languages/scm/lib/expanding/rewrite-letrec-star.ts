import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `letrec*` form by its R7RS § 7.3 template — (let ((var
 * <undefined>) …) (set! var init) … (let () body …)) — or `null` when its
 * shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `letrec*`, literally):
 * `(letrec* ((var1 init1) …) body1 body2 …)` →
 * `(let ((var1 <undefined>) …) (set! var1 init1) … (let () body1 body2 …))`.
 * With no bindings, literally: `(letrec* () b)` gives `(let () (let () b))`.
 * So `(letrec* ((a 1) (b a)) b)` gives
 * `(let ((a <undefined>) (b <undefined>)) (set! a 1) (set! b a) (let () b))`.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `letrec*`, whose second item passes
 * `isBindings`, and whose remaining items pass `isBody`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each `var`, each
 * `init` and each body form are placed exactly as `itemsOf` gave them; each
 * `var` piece is placed twice (its binding and its `set!`). Every other node —
 * the two `let` branches, the binding list and each binding, each `set!`
 * branch, and the leaves `let`, `set!` and `<undefined>` — is made with
 * `mintBranch` / `mintLeaf` and carries `{ from: F, rule: 'letrec*' }`, `F` the
 * form's own `from` when copied and its `origin.from` when built. No fresh
 * name is bound.
 *
 * **Termination**: `letrec*` steps down to `let`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isBindings`,
 * `isBody`. `avoid` is unused but kept for the table's one signature.
 *
 * Properties: for any well-formed `letrec*` of n bindings, the result is a
 * `let` branch of n + 3 items — the leaf, the n-binding list, n `set!` forms
 * and the inner `let`.
 */
export default function rewriteLetrecStar(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
