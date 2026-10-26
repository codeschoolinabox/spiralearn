import CONFUSABLES from './confusables.js';
import shuffle from './shuffle.js';
import type Candidate from './types/candidate.js';
import type RandomSeries from './types/random-series.js';

/**
 * Texts for chips no slot wants — the tree's unlifted vocabulary first, then
 * the confusables.
 *
 * @remarks
 * The decoy order is a rule whose home is the README
 * ([§ What crosses the boundary](./README.md#what-crosses-the-boundary)); this
 * states only how it is applied. With a count of 0, or no slot, there is no
 * decoy and the series is not read.
 *
 * The wanted texts are the slots' texts. A decoy is never one of them, and no
 * two decoys are alike. At most `count` decoys come back, in this order:
 *
 * 1. The unlifted vocabulary: the distinct texts of the candidates whose path
 *    is no slot's and whose text no slot wants, listed by first occurrence in
 *    the candidates' order, then reordered as a whole by the series with
 *    [`shuffle`](./shuffle.ts) — the only draws made, whatever the count.
 * 2. The confusables ([`CONFUSABLES`](./confusables.ts)), consulted only for
 *    texts this program holds: for each distinct slot text, in the slots'
 *    order, then each distinct text of an unlifted candidate, wanted or not,
 *    in the candidates' order, the table's own entry for that text — skipped
 *    when the table has none, when a slot wants it, or when it is already a
 *    decoy.
 *
 * Fewer come back when both run dry, and the bank's length then says so. An
 * unlifted candidate is one whose path is no slot's, so in `(* x x)` with one
 * `x` lifted the other `x` is unlifted, but its text is wanted.
 *
 * Returns a new array, frozen shallowly. The count is one the entry has
 * checked: a whole number, zero or more ([`buildPuzzle`](./build-puzzle.ts)).
 */
export default function makeDecoys(
	candidates: readonly Candidate[],
	slots: readonly Candidate[],
	count: number,
	series: RandomSeries,
): readonly string[] {
	if (count === 0 || slots.length === 0) {
		return Object.freeze([]);
	}

	const wanted = new Set(slots.map((slot) => slot.text));
	const slotPaths = new Set(slots.map((slot) => slot.path));
	const unlifted = candidates.filter(
		(candidate) => !slotPaths.has(candidate.path),
	);
	const unliftedTexts = distinct(unlifted.map((candidate) => candidate.text));
	const vocabulary = shuffle(
		unliftedTexts.filter((text) => !wanted.has(text)),
		series,
	);

	const decoys = vocabulary.slice(0, count);
	const taken = new Set(decoys);
	const consulted = distinct([
		...slots.map((slot) => slot.text),
		...unliftedTexts,
	]);

	for (const text of consulted) {
		if (decoys.length >= count) {
			break;
		}
		const entry = lookUpConfusable(text);
		if (entry !== undefined && !wanted.has(entry) && !taken.has(entry)) {
			decoys.push(entry);
			taken.add(entry);
		}
	}

	return Object.freeze(decoys);
}

// By first occurrence, so a list keeps the order its texts were met in.
function distinct(texts: readonly string[]): string[] {
	return Array.from(new Set(texts));
}

// Only the table's own entries: a leaf spelled `constructor` is a miss.
function lookUpConfusable(text: string): string | undefined {
	return Object.hasOwn(CONFUSABLES, text) ? CONFUSABLES[text] : undefined;
}
