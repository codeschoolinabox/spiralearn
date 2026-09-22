/**
 * @file `isPair` — the published narrowing from a {@link Datum} to a
 * {@link Pair}.
 *
 * It exists because `Array.isArray` does not do this job. A `Datum` is a union
 * of a record, `null` and a readonly tuple, and against that union
 * `Array.isArray`'s true branch is `Datum & any[]` — so `car` and `cdr` arrive
 * typed `any` and a consumer's walk loses its types at the first step — while
 * its false branch is not narrowed at all. A `datum is Pair` predicate narrows
 * both branches correctly with the same runtime check.
 *
 * Not part of `read`. Nothing in this module calls it; it is published because
 * every consumer walking a datum needs it and the naive spelling is wrong in a
 * way the compiler reports nowhere.
 */

import type { Datum, Pair } from './types.js';

/**
 * Whether `datum` is a pair — the two-element `[car, cdr]` cell.
 *
 * @remarks
 * A {@link DatumSequence} of exactly two datums also satisfies this, and cannot
 * be told apart at runtime; the convention that a walk starts from an element of
 * the sequence rather than from the sequence is what keeps the two separate
 * (data-model.md § Illegal states).
 */
export default function isPair(datum: Datum): datum is Pair {
	return Array.isArray(datum);
}
