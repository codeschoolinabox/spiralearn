import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `and` form by its R7RS § 7.3 template — (if test (and rest …)
 * #f), the last operand alone, #t for none — or `null` when its shape does
 * not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `and`, literally):
 * - `(and)` → `#t`;
 * - `(and test)` → `test`, the operand piece itself;
 * - `(and t1 t2 …)` → `(if t1 (and t2 …) #f)`.
 *
 * **Shape** — anything else gives `null`: a branch whose first item is the
 * leaf `and` and none of whose operands is the leaf `.`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. Each operand is
 * placed exactly as `itemsOf` gave it. The `if` and inner `and` branches and
 * the leaves `if`, `and`, `#f` and `#t` are made with `mintBranch` / `mintLeaf`
 * and carry `{ from: F, rule: 'and' }`, `F` the form's own `from` when copied
 * and its `origin.from` when built. No fresh name is bound.
 *
 * **Termination**: each rewrite leaves one operand fewer in the `and` it
 * introduces.
 *
 * The form and `avoid` are never frozen or mutated; a result the rule builds is
 * frozen, and an operand returned as itself is returned as it is.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`. `avoid` is unused
 * but kept for the table's one signature.
 *
 * Properties: for any n ≥ 2 operands, the result is an `if` whose test is the
 * first operand, whose last item is the leaf `#f`, and whose middle item is an
 * `and` of the other n − 1 operands, in order.
 */
export default function rewriteAnd(
	form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (items === null) {
		return null;
	}
	const [head, ...operands] = items;
	if (head === undefined || leafTextOf(head) !== 'and') {
		return null;
	}
	if (operands.some((operand) => leafTextOf(operand) === '.')) {
		return null;
	}

	const origin: Origin = {
		from: form.kind === 'copied' ? form.from : form.origin.from,
		rule: 'and',
	};
	const [test, ...rest] = operands;
	if (test === undefined) {
		return mintLeaf('#t', origin);
	}
	if (rest.length === 0) {
		return test;
	}
	return mintBranch(
		[
			mintLeaf('if', origin),
			test,
			mintBranch([mintLeaf('and', origin), ...rest], origin),
			mintLeaf('#f', origin),
		],
		origin,
	);
}
