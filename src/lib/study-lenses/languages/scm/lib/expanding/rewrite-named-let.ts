import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `named-let` form by its R7RS § 7.3 template — ((letrec ((tag
 * (lambda (name …) body …))) tag) init …) — or `null` when its shape does not
 * match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, named `let`, literally):
 * `(let tag ((name val) …) body1 body2 …)` →
 * `((letrec ((tag (lambda (name …) body1 body2 …))) tag) val …)`.
 * So `(let loop ((i 0)) (loop i))` gives
 * `((letrec ((loop (lambda (i) (loop i)))) loop) 0)`.
 *
 * **Shape** — anything else gives `null`: a branch of at least four items
 * whose first item is the leaf `let`, whose second item is a leaf other than
 * `.` (the tag), whose third item passes `isBindings`, and whose remaining
 * items pass `isBody`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. The tag, each
 * `name`, each `val` and each body form are placed exactly as `itemsOf` gave
 * them; the tag piece is placed twice — as the `letrec` binder and as the
 * `letrec` body — so two output nodes share its origin. The rule introduces
 * the outer branch, the `letrec` branch, its binding list, the one binding,
 * the `lambda` branch, the formals branch and the leaves `letrec` and
 * `lambda`, each made with `mintBranch` / `mintLeaf` and carrying
 * `{ from: F, rule: 'named-let' }`, `F` the form's own `from` when copied and
 * its `origin.from` when built. No fresh name is bound: the tag is the
 * source's.
 *
 * **Termination**: named `let` steps down to `letrec`, which is lower in the
 * order `do`, named `let` → `letrec`, `letrec*` → `let` → `lambda`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `isBindings`,
 * `isBody`. `avoid` is unused (no fresh name) but kept for the table's one
 * signature.
 *
 * Properties: for any well-formed named `let` of n bindings, the result is a
 * branch of n + 1 items, and its first item's last item is the tag.
 */
export default function rewriteNamedLet(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
