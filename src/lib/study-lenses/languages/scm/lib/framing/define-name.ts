import type EnvironmentValue from './types/environment-value.js';
import type FrameStore from './types/frame-store.js';

/**
 * Bind a name in one frame — a new binding, or the one it already holds
 * replaced — by putting a new frame at that frame's id.
 *
 * @remarks
 * The rules — a `define` binds in the frame it is evaluated in, and only
 * there:
 *
 * - The frame at `frameId` is replaced by a new frame with the same `id` and
 *   `parent`, its bindings the old frame's with `name` bound to `value` (the
 *   same object). A name the frame did not bind is added after its other
 *   bindings; one it did bind keeps its place, its value replaced — MIT 12.1
 *   rebinds a redefined name.
 * - The new frame and its bindings are frozen, its bindings a new record with
 *   a `null` prototype; the old frame object is left as it was, so whatever
 *   still holds it sees the bindings it had. No other frame of the store is
 *   touched, a frame further up the chain binding the same name included: the
 *   new binding shadows it.
 * - A binding is an own key, matched on the name exactly as written:
 *   defining `toString` adds a binding.
 * - Returns nothing.
 * - A `frameId` that names no frame of the store is a defect of the machine,
 *   its caller, and throws, writing nothing ([`DOCS.md`](./DOCS.md)
 *   § Structural constraints).
 *
 * @remarks No property tests: other: one frame's bindings with one key set —
 * the examples cover a new name, a replaced one and their order; no invariant
 * beyond them to state.
 */
export default function defineName(
	frames: FrameStore,
	frameId: number,
	name: string,
	value: EnvironmentValue,
): void {
	const old = frames[frameId];
	if (old === undefined) {
		throw new Error(`defineName: no frame ${String(frameId)} in the store`);
	}
	const bindings = Object.assign(Object.create(null), old.bindings, {
		[name]: value,
	}) as Record<string, EnvironmentValue>;
	// eslint-disable-next-line functional/immutable-data -- the frame store is the run's own array: a changed frame is put at its id
	frames[frameId] = Object.freeze({
		id: old.id,
		parent: old.parent,
		bindings: Object.freeze(bindings),
	});
}
