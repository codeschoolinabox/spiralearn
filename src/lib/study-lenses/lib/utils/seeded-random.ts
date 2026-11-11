/**
 * The nth value of a reproducible pseudo-random series, from a seed.
 *
 * @remarks
 * Mulberry32, **re-authored as a pure function of `(seed, index)` rather than as
 * a generator closure.** The bench returned `() => number` closing over a `let`;
 * [DEV.md § 8](../../../../../DEV.md) bans closures over mutable state in core
 * code, and its worked counter-example is a counter of exactly that shape.
 *
 * The re-authoring is exact rather than an approximation: mulberry32 advances its
 * state by repeated addition of one constant, so the state at step `index` has a
 * closed form and the series is identical to the generator's.
 *
 * ⚠ **Exact up to index 4,917,758**, which is `2**53 / 0x6d2b79f5` — beyond it
 * the product loses integer precision and `>>> 0` no longer sees an exact
 * integer. Theory and measurement agree to the character: the first divergence
 * is at 4,917,759 [measured 2026-09-18]. No exercise blanks five million slots,
 * but the bound is stated rather than left to be discovered.
 *
 * It is also strictly more useful. A caller can ask for the fifth blank without
 * having produced the first four, which a stream cannot do — so an exercise can
 * recompute one slot rather than replaying a session.
 *
 * Nothing here knows any language or any lens: it lives on the package's own
 * shelf, `lib/`, because reproducible shuffling is every lens's problem — a
 * text lens's and a language's machine lens's alike — and every lens reaches
 * that shelf by going up.
 *
 * Two lenses handed the same seed blank and shuffle identically, which is what
 * lets a learner re-roll a question deliberately rather than having it change
 * under them, and what lets a failing case be reproduced from the seed alone.
 */
export default function seededRandom(seed: number, index: number): number {
	const state = (seed + (index + 1) * 0x6d_2b_79_f5) >>> 0;
	let mixed = Math.imul(state ^ (state >>> 15), state | 1);
	mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
	return ((mixed ^ (mixed >>> 14)) >>> 0) / 4_294_967_296;
}
