import type { SexpPath } from '../skimming/types.js';

import itemsOf from './items-of.js';
import leafTextOf from './leaf-text-of.js';
import mintBranch from './mint-branch.js';
import mintLeaf from './mint-leaf.js';
import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Rewrite one `when` form by its R7RS § 7.3 template — (if test (begin result
 * …)) — or `null` when its shape does not match.
 *
 * @remarks
 * **Template** (R7RS § 7.3, `when`, literally):
 * `(when test r1 r2 …)` → `(if test (begin r1 r2 …))` — a `begin` even for
 * one result.
 *
 * **Shape** — anything else gives `null`: a branch of at least three items
 * whose first item is the leaf `when`, none of the others the leaf `.`.
 *
 * **Pieces.** Items are read with `itemsOf` and `leafTextOf`. The test and
 * each result are placed exactly as `itemsOf` gave them. The `if` and `begin`
 * branches and the leaves `if` and `begin` are made with `mintBranch` /
 * `mintLeaf` and carry `{ from: F, rule: 'when' }`, `F` the form's own `from`
 * when copied and its `origin.from` when built. No fresh name is bound.
 *
 * **Termination**: the result is `if` and `begin`, kernel forms.
 *
 * The form and `avoid` are never frozen or mutated; the result is frozen.
 *
 * Imports `itemsOf`, `leafTextOf`, `mintLeaf`, `mintBranch`. `avoid` is unused
 * but kept for the table's one signature.
 *
 * Properties: for any test and n ≥ 1 results, the result's `begin` holds the
 * n results in order.
 */
export default function rewriteWhen(
	form: Piece,
	_avoid: AvoidNames,
): Piece | null {
	const items = itemsOf(form);
	if (
		items === null ||
		items.length < 3 ||
		items.some((item) => isDotLeaf(item))
	) {
		return null;
	}
	const [head, test, ...results] = items;
	if (leafTextOf(head) !== 'when') {
		return null;
	}

	const origin = { from: writtenPathOf(form), rule: 'when' } as const;
	return mintBranch(
		[
			mintLeaf('if', origin),
			test,
			mintBranch([mintLeaf('begin', origin), ...results], origin),
		],
		origin,
	);
}

function isDotLeaf(piece: Piece): boolean {
	return leafTextOf(piece) === '.';
}

function writtenPathOf(form: Piece): SexpPath {
	return form.kind === 'copied' ? form.from : form.origin.from;
}
