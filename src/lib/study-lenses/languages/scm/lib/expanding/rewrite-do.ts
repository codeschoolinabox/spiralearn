import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `do` form by its R7RS § 7.3 template — a letrec loop of a fresh
 * name over the variables, stepping each — or `null` when its shape does not
 * match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `do`, literally):
 * `(do ((var init step …) …) (test expr …) command …)` →
 * `(letrec ((loop (lambda (var …) (if test (begin (if #f #f) expr …) (begin command … (loop step' …)))))) (loop init …))`,
 * where each `step'` is the variable's step when its spec has one and the
 * variable itself when it has none (§ 7.3's `(do "step" x)` / `(do "step" x y)`).
 * So `(do ((i 0 (+ i 1))) ((= i 3) i))` gives
 * `(letrec ((loop (lambda (i) (if (= i 3) (begin (if #f #f) i) (begin (loop (+ i 1))))))) (loop 0))`.
 * `(if #f #f)` and the `begin`s stay even when empty of user forms.
 *
 * **Fresh names**: the loop from `pickFreshNames('loop', 1, avoid, form)`.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `do`; its second item a branch whose every item
 * is a branch of two or three items, none of them the leaf `.`, the first a
 * leaf; its third item a non-empty branch (the test, then its exprs) with
 * no `.` leaf among its items; no command the leaf `.`. `(do)`, `(do ())`,
 * `(do x (t))`, `(do ((i)) (t))`, `(do ((i 0 1 2)) (t))` and `(do () ())` give
 * `null`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each variable,
 * init, step, the test, each expr and each command are placed exactly as
 * `itemsOf` gave them; a variable without a step is placed twice (formal and
 * step'), so two output nodes share its origin. Every node the template adds —
 * the `letrec`, binding list, binding, `lambda`, formals, both `if`s, both
 * `begin`s and both loop calls as branches, and the leaves `letrec`, `lambda`,
 * `if`, `begin`, `#f` and each use of the loop name — is made with
 * `mintBranch` / `mintLeaf` and carries `{ from: F, rule: 'do' }`, `F` the
 * form's own `from` when copied and its `origin.from` when built.
 *
 * **Termination**: `do` steps down to `letrec`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `pickFreshNames`.
 *
 * Properties: for any well-formed `do` of n variable specs, the loop call that
 * closes the result has n + 1 items and its arguments are the inits in order;
 * and the loop name is neither in `avoid` nor a leaf of the form.
 */
export default function rewriteDo(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
