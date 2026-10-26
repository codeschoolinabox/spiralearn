import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `or` form by its R7RS § 7.3 template — nested lets of a fresh
 * temporary and an if, or #f for no operands — or `null` when its shape does
 * not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `or`, literally):
 * - `(or)` → `#f`;
 * - `(or test)` → `test`, the operand piece itself;
 * - `(or t1 t2 …)` → `(let ((x t1)) (if x x (or t2 …)))`.
 *
 * **Fresh names**: with two or more operands, one temporary from
 * `pickFreshNames('x', 1, avoid, form)` — `x` unless the input or the form
 * holds it, then `x1`, ….
 *
 * **Shape** — anything else gives `null`: a branch whose first item is the
 * leaf `or` and none of whose operands is the leaf `.`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each operand is
 * placed exactly as `itemsOf` gave it. The `let`, binding list, binding, `if`
 * and inner `or` branches and the leaves `let`, `if`, `or`, `#f` and each of
 * the three uses of the temporary are made with `mintBranch` / `mintLeaf` and
 * carry `{ from: F, rule: 'or' }`, `F` the form's own `from` when copied and
 * its `origin.from` when built.
 *
 * **Termination**: each rewrite leaves one operand fewer in the `or` it
 * introduces.
 *
 * The form and `avoid` are never frozen or mutated; a result the rule builds is
 * frozen, and an operand returned as itself is returned as it is.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`, `pickFreshNames`.
 *
 * Properties: for any n ≥ 2 operands, the temporary is neither in `avoid` nor
 * a leaf of the form, and the result's inner `or` holds the other n − 1
 * operands in order.
 */
export default function rewriteOr(
	_form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	throw new Error('not implemented');
}
