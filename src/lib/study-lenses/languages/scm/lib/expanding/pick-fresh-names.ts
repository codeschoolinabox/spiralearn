import collectLeaves from './collect-leaves.js';
import type AvoidNames from './types/avoid-names.js';
import type Piece from './types/piece.js';

/**
 * Pick `count` distinct names from a stem — a stem that spells no introduced
 * free name — that occur neither in `avoid` nor anywhere in the form being
 * rewritten.
 *
 * @remarks
 * The candidates, in order, are the stem itself, then the stem followed by
 * `1`, `2`, `3`, … in decimal with no separator (`x`, `x1`, `x2`, …). A
 * candidate is taken when it is not an own key of `avoid` (`Object.hasOwn`,
 * so `toString` is free unless the input wrote it) and not a leaf anywhere in
 * `form`, by `collectLeaves` over `[form]`. The result is the first `count`
 * candidates taken, in candidate order, as a frozen array. `count` is a whole
 * number the rule computes; a `count` below one gives an empty array.
 * Choosing the stem, and keeping it off the introduced free names (`not`,
 * `memv`, `<undefined>`), is the caller's part. `avoid` and `form` are never
 * frozen or mutated, at any depth. Imports `collectLeaves`.
 *
 * Properties: for any stem, count, avoided names and form, the result has
 * `count` names, pairwise distinct, none an own key of `avoid` and none a leaf
 * of `form`, each the stem followed by an empty or decimal suffix; and every
 * candidate before the last one returned that is not returned is avoided or a
 * leaf of `form`.
 */
export default function pickFreshNames(
	stem: string,
	count: number,
	avoid: AvoidNames,
	form: Piece,
): readonly string[] {
	const written = collectLeaves([form]);

	return Object.freeze(takeFrom(0, count, []));

	function takeFrom(
		index: number,
		missing: number,
		taken: readonly string[],
	): readonly string[] {
		if (missing < 1) {
			return taken;
		}
		const candidate = index === 0 ? stem : `${stem}${index}`;
		const isFree =
			!Object.hasOwn(avoid, candidate) && !Object.hasOwn(written, candidate);

		return isFree
			? takeFrom(index + 1, missing - 1, [...taken, candidate])
			: takeFrom(index + 1, missing, taken);
	}
}
