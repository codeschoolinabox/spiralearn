/**
 * Shorten a label that will not fit — `sum-of-squares` becomes `s-o-s`.
 *
 * @remarks
 * Initials for a hyphenated name, otherwise a truncation with an ellipsis.
 *
 * ⚠ **LABELS ONLY. Explicitly barred from feeding a weight.** A drawing that
 * sized a form by its abbreviated label would measure how the label was
 * shortened rather than how big the form is — the same defect as weighing by
 * identifier length, arrived at by a different route.
 */
export default function abbreviateLeaf(
	_leaf: string,
	_maxLength: number,
): string {
	throw new Error('abbreviateLeaf: not implemented');
}
