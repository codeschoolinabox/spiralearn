import type EnvironmentValue from './types/environment-value.js';
import type FrameStore from './types/frame-store.js';
import type Frame from './types/frame.js';

/**
 * Change a name's binding in the first frame up the chain from `frameId`
 * that has one, and return that frame's id — or `null`, writing nothing, when
 * no frame binds it.
 *
 * @remarks
 * The rules — `set!` changes a binding that exists; it never makes one:
 *
 * - **The chain and a binding** are [`look-up.ts`](./look-up.ts)'s: from the
 *   frame `frameId` names up its parents to the global frame, a binding an own
 *   key of a frame's bindings, matched exactly as written. The walk is this
 *   function's own; its answer, when found, is the frame `lookUp` would find.
 * - **Found** — the first frame on the chain that binds the name is replaced
 *   by a new frame with the same `id` and `parent`, its bindings the old ones
 *   with that name's value replaced by `value` (the same object), its place
 *   kept; the answer is that frame's id. A frame further up the chain binding
 *   the same name is not touched.
 * - **Not found** — `null`, and nothing is written. A primitive's name that no
 *   frame binds is not found: `(set! car 1)` is the learner's error here.
 *   Stated limit: MIT 12.1 binds its primitives in its global environment, so
 *   there such a `set!` changes that binding.
 * - The new frame and its bindings are frozen, its bindings a new record with
 *   a `null` prototype; the old frame object is left as it was. No other frame
 *   is touched.
 * - The walk is a loop: a chain ten thousand frames long is walked without
 *   growing the JavaScript stack.
 * - A `frameId`, or a `parent` on the chain, that names no frame of the store
 *   is a defect of the machine, its caller, and throws, writing nothing
 *   ([`DOCS.md`](./DOCS.md) § Structural constraints).
 */
export default function assignName(
	frames: FrameStore,
	frameId: number,
	name: string,
	value: EnvironmentValue,
): number | null {
	let id: number | null = frameId;
	while (id !== null) {
		const frame: Frame | undefined = frames[id];
		if (frame === undefined) {
			throw new Error(`assignName: the frame store holds no frame ${id}`);
		}
		if (Object.hasOwn(frame.bindings, name)) {
			const bindings: Record<string, EnvironmentValue> = Object.assign(
				Object.create(null) as Record<string, EnvironmentValue>,
				frame.bindings,
				{ [name]: value },
			);
			// eslint-disable-next-line functional/immutable-data -- the frame store is the run's own: a changed frame is put at its id (DOCS.md § Structural constraints)
			frames[id] = Object.freeze({
				id: frame.id,
				parent: frame.parent,
				bindings: Object.freeze(bindings),
			});
			return id;
		}
		id = frame.parent;
	}
	return null;
}
