import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import type AvoidNames from './types/avoid-names.js';
import type Origin from './types/origin.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `unless` form by its R7RS § 7.3 template — (if (not test) (begin
 * result …)) — or `null` when its shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `unless`, literally):
 * `(unless test r1 r2 …)` → `(if (not test) (begin r1 r2 …))` — a `begin` even
 * for one result; `not` assumes its standard binding (a stated limit).
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `unless`, none of the others the leaf `.`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. The test and
 * each result are placed exactly as `itemsOf` gave them. The `if`, `not` and
 * `begin` branches and the leaves `if`, `not` and `begin` are made with
 * `mintBranch` / `mintLeaf` and carry `{ from: F, rule: 'unless' }`, `F` the
 * form's own `from` when copied and its `origin.from` when built. No fresh
 * name is bound.
 *
 * **Termination**: the result is `if`, `begin` and an application of `not`.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`. `avoid` is unused
 * but kept for the table's one signature.
 *
 * Properties: for any test and n ≥ 1 results, the result's `begin` holds the
 * n results in order, and its test is `(not test)`.
 */
export default function rewriteUnless(
	form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (items === null || items.length < 3) {
		return null;
	}
	const [keyword, test, ...results] = items;
	if (leafTextOf(keyword) !== 'unless') {
		return null;
	}
	if ([test, ...results].some((item) => isDot(item))) {
		return null;
	}

	const origin: Origin = {
		from: form.kind === 'copied' ? form.from : form.origin.from,
		rule: 'unless',
	};
	return mintBranch(
		[
			mintLeaf('if', origin),
			mintBranch([mintLeaf('not', origin), test], origin),
			mintBranch([mintLeaf('begin', origin), ...results], origin),
		],
		origin,
	);
}

function isDot(piece: Piece): boolean {
	return leafTextOf(piece) === '.';
}
