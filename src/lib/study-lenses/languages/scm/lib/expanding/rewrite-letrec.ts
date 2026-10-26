import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `letrec` form by its R7RS § 7.3 template — (let ((var
 * <undefined>) …) (let ((temp init) …) (set! var temp) …) (let () body …)),
 * the body wrapped in `(let () …)` as the one stated deviation, and
 * `(let () body …)` for no bindings — or `null` when its shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `letrec`, with the README's one stated deviation —
 * the body wrapped in `(let () …)`, as § 7.3's own `letrec*` wraps it):
 * - `(letrec () body1 body2 …)` → `(let () body1 body2 …)`;
 * - `(letrec ((var1 init1) …) body1 body2 …)` →
 *   `(let ((var1 <undefined>) …) (let ((temp1 init1) …) (set! var1 temp1) …) (let () body1 body2 …))`.
 *
 * So `(letrec ((f (lambda () 1))) (f))` gives
 * `(let ((f <undefined>)) (let ((temp (lambda () 1))) (set! f temp)) (let () (f)))`.
 *
 * **Fresh names**: one temporary per binding, in binding order, from
 * `pickFreshNames('temp', n, avoid, form)` — `temp`, `temp1`, … unless the
 * input or the form already holds them.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `letrec`, whose second item passes
 * `isBindings`, and whose remaining items pass `isBody`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each `var`, each
 * `init` and each body form are placed exactly as `itemsOf` gave them; each
 * `var` piece is placed twice — in the outer binding and in its `set!` — so two
 * output nodes share its origin. Every other node — the three `let` branches,
 * their binding lists and bindings, each `set!` branch, and the leaves `let`,
 * `set!`, `<undefined>` and each temporary (each temporary leaf made once per
 * place it appears) — is made with `mintBranch` / `mintLeaf` and carries
 * `{ from: F, rule: 'letrec' }`, `F` the form's own `from` when copied and
 * its `origin.from` when built.
 *
 * **Termination**: `letrec` steps down to `let`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isBindings`,
 * `isBody`, `pickFreshNames`.
 *
 * Properties: for any well-formed `letrec` of n ≥ 1 bindings, the result is a
 * `let` of n `<undefined>` bindings followed by exactly two forms; and no
 * temporary is a leaf of the input form or a name in `avoid`.
 */
export default function rewriteLetrec(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
