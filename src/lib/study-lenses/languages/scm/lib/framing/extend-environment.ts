import type EnvironmentValue from './types/environment-value.js';
import type FrameStore from './types/frame-store.js';

/**
 * Append a new frame to the store, binding each name to the value at its
 * position, its parent `parent`, and return its id.
 *
 * @remarks
 * The rules — a call's frame and a `let`'s are made here; which parent each
 * takes is the caller's (the closure's frame for a call, the current frame
 * for a `let`):
 *
 * - The new frame's `id` is the store's length before the append, so the
 *   frame sits at its id; it is appended at the end, and no other frame of the
 *   store is touched.
 * - Its `parent` is `parent`; its `bindings` a new record with a `null`
 *   prototype, so no inherited name such as `toString` reads as bound, holding
 *   `names[i]` → `values[i]` for each position `i`, in order, each value
 *   itself (the same object). No names gives a frame with no bindings, as
 *   `(let () …)` and a call of a procedure of no parameters make.
 * - The frame and its bindings are frozen; the store is the run's own and is
 *   not ([`README.md`](./README.md) § Stated limits).
 * - The answer is the new frame's id.
 * - A defect of the machine, its caller, throws, appending nothing
 *   ([`DOCS.md`](./DOCS.md) § Structural constraints) — the machine checks
 *   arity, and the shape check refuses a repeated parameter or `let` name,
 *   before a frame is made: `names` and `values` of different lengths, a name
 *   given twice, or a `parent` that names no frame of the store.
 *
 * @remarks No property tests: other: a frame is the zip of two arrays the
 * examples already cover from no binding to several, and its id is the
 * store's length — no invariant beyond those rows to state.
 */
export default function extendEnvironment(
	frames: FrameStore,
	parent: number,
	names: readonly string[],
	values: readonly EnvironmentValue[],
): number {
	if (names.length !== values.length) {
		throw new Error(
			`extendEnvironment: ${names.length} names for ${values.length} values`,
		);
	}
	if (new Set(names).size !== names.length) {
		throw new Error('extendEnvironment: a name is given twice');
	}
	if (frames[parent] === undefined) {
		throw new Error(`extendEnvironment: no frame ${parent} in the store`);
	}

	const bindings = Object.assign(
		Object.create(null) as Record<string, EnvironmentValue>,
		Object.fromEntries(names.map(pairWithValue)),
	);
	function pairWithValue(
		name: string,
		index: number,
	): [string, EnvironmentValue] {
		return [name, values[index]];
	}

	const id = frames.length;
	// eslint-disable-next-line functional/immutable-data -- the store is the run's own: a frame is appended
	frames.push(Object.freeze({ id, parent, bindings: Object.freeze(bindings) }));
	return id;
}
