import type EnvironmentValue from './types/environment-value.js';
import type PromiseStore from './types/promise-store.js';

/**
 * Remember a forced promise's value, by putting a forced cell at its id.
 *
 * @remarks
 * The rules — §3.5.1's memoized promise, as MIT 12.1 keeps it:
 *
 * - **An unforced promise** — its cell at `promiseId` is replaced by a new
 *   frozen cell `{ forced: true, value }`, `value` itself (the same object).
 *   No other cell of the store is touched.
 * - **A promise already forced** keeps the value it remembers, and nothing is
 *   written: the first value to arrive is the one remembered. That happens
 *   when a promise's own expression forces it again before it has a value —
 *   the inner force finishes first. MIT 12.1 answers so: a promise whose
 *   expression forces itself once and then gives `outer`, the inner force
 *   giving `inner`, is remembered as `inner`, and both forces give `inner`
 *   (SICP's `memo-proc` would keep `outer`). The caller reads the cell after
 *   the call for the value the force gives: the `remember` continuation hands
 *   on the cell's value, not the value it was given.
 * - Returns nothing.
 * - A `promiseId` that names no cell of the store is a defect of the machine,
 *   its caller, and throws, writing nothing ([`DOCS.md`](./DOCS.md)
 *   § Structural constraints).
 *
 * @remarks No property tests: other: it writes one cell of an array at an
 * index, or nothing; the examples cover both.
 */
export default function storeForced(
	promises: PromiseStore,
	promiseId: number,
	value: EnvironmentValue,
): void {
	const cell = promises[promiseId];
	if (cell === undefined) {
		throw new Error(`store-forced: no promise at id ${promiseId}`);
	}
	if (cell.forced) {
		return;
	}
	// eslint-disable-next-line functional/immutable-data -- the run's own promise store: a forced cell is put at its id
	promises[promiseId] = Object.freeze({ forced: true, value } as const);
}
