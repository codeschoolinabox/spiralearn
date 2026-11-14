/**
 * Show a lexeme's control whitespace as glyphs and cut it to fit a label of
 * `maxLength` characters, for display only.
 *
 * @remarks
 * The rules, in order:
 *
 * 1. `maxLength` that is not an integer of at least 1 (`0`, `-1`, `1.5`,
 *    `NaN`, `Infinity`) throws a `RangeError`: the callers pass fixed caps, so
 *    a bad one is a bug, not a label.
 * 2. Glyphs first: every `\r` is dropped, every `\n` becomes `␊` (U+240A) and
 *    every `\t` becomes `␉` (U+2409). No other character changes — `\v`, `\f`
 *    and U+2028 among them.
 * 3. Then the cut: a glyphed text whose `length` is at most `maxLength` is
 *    returned whole; a longer one is its first `maxLength - 1` characters and
 *    `…` (U+2026), so the label is exactly `maxLength` long.
 *
 * Lengths are UTF-16 code units, as `String.prototype.length` counts them, so
 * a cut can split a surrogate pair. A sugar head written by name, `quote` for
 * `'`, is the caller's to expand before the call. The caps are the callers':
 * the tree drawing's leaf 18 and head 14 belong to its face.
 *
 * Transported from the prototype bench's two helpers `show` and `shorten`
 * (`.planning-handoffs/scheme-lens-migration/bench/harness/views/tree/index.tsx`),
 * with rule 1 added.
 */
export default function shortenLabel(text: string, maxLength: number): string {
	if (!Number.isInteger(maxLength) || maxLength < 1) {
		throw new RangeError(String(maxLength));
	}
	const glyphed = text
		.replaceAll('\r', '')
		.replaceAll('\n', '\u240A')
		.replaceAll('\t', '\u2409');
	return glyphed.length <= maxLength
		? glyphed
		: `${glyphed.slice(0, maxLength - 1)}\u2026`;
}
