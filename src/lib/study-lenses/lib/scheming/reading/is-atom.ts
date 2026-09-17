/**
 * @file `isAtom` — the published narrowing from a {@link Datum} to an
 * {@link Atom}.
 *
 * It tests for the atom POSITIVELY rather than by elimination, and that is the
 * whole point of publishing it. Written as an `else` after the empty list and
 * the pair, a consumer's dispatch is correct today and silently wrong the day a
 * third datum shape lands — a Scheme vector has an obvious home in this union,
 * beside the pair and the atom — because the new shape would fall into the atom
 * branch and be read as `{ k, l }`. Written positively, that same day is a type
 * error at every call site.
 *
 * It requires BOTH fields, not just `k`. A third shape that lands beside the
 * atom would plausibly carry a kind of its own, and a `k`-only test would
 * absorb it — reintroducing the exact failure this file exists to prevent, in
 * the file that exists to prevent it.
 *
 * Not part of `read`. Nothing in this module calls it.
 */

import type { Atom, Datum } from './types.js';

/** Whether `datum` is an atom — a record of a kind and a lexeme. */
export default function isAtom(datum: Datum): datum is Atom {
	return (
		typeof datum === 'object' && datum !== null && 'k' in datum && 'l' in datum
	);
}
