import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';

/**
 * The heads of the kernel forms: known, walked by their own shape, never
 * expanded and never flagged.
 *
 * @remarks
 * The kernel is what every derived form expands INTO. `begin` stays here
 * although R7RS § 7.3 derives it from `lambda`: expanding it would turn every
 * `when` and `unless` result into a thunk call, which no one expands by hand.
 * `define` is kernel only with a leaf target; with a branch target it is the
 * `define-procedure` rule's.
 *
 * Quotation is kernel too, in both spellings — the long `quote` here, the `'`
 * abbreviation as skimming types it — and its datum is never walked.
 * Quasiquote is not listed: it is walked by unquote level, not by a kernel
 * shape.
 *
 * A null-prototype record, so a head that spells an `Object.prototype` member
 * is a miss rather than an inherited hit.
 */
const KERNEL_HEADS: Readonly<Record<string, true | undefined>> = freezeInPlace(
	Object.assign(Object.create(null) as Record<string, true>, {
		quote: true,
		"'": true,
		lambda: true,
		if: true,
		define: true,
		'set!': true,
		begin: true,
	}),
);

export default KERNEL_HEADS;
