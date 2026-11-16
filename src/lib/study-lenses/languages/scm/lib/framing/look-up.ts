import isPrimitiveName from '../evaluating/is-primitive-name.js';

import type FrameStore from './types/frame-store.js';
import type Frame from './types/frame.js';
import type LookUpResult from './types/look-up-result.js';

/**
 * A name's value in an environment: the binding in the first frame up the
 * chain from `frameId` that has one, else the primitive of that name.
 *
 * @remarks
 * The rules:
 *
 * - **The chain** is the frame `frameId` names, then its `parent`, then that
 *   frame's, up to the global frame, whose `parent` is `null`; each frame is
 *   read from `frames` at its id.
 * - **A binding** is an own key of a frame's `bindings`, matched on the name
 *   exactly as the reader wrote it, case and all — `toString` and `__proto__`
 *   are bound only where a `define`, a parameter or a `let` bound them.
 * - **Found in a frame** — the first frame on the chain that binds the name:
 *   `{ found: true, value, frameId, hops }`, `value` the binding's value
 *   itself (the same object), `frameId` that frame's id, and `hops` the number
 *   of `parent` steps from `frameId` to it: `0` for the frame itself. A
 *   binding further up the chain is never read — the first one shadows it.
 * - **A primitive** — no frame on the chain binds it, and it is one of the
 *   shelf's names
 *   ([`../evaluating/is-primitive-name.ts`](../evaluating/is-primitive-name.ts)):
 *   `{ found: true, value, frameId: null, hops }`, `value` a new frozen
 *   `{ type: 'primitive', name }`, and `hops` the number of frames on the
 *   chain — the primitives stand one step beyond the global frame, so from
 *   the global frame `hops` is `1`. A frame that binds a primitive's name, the
 *   global frame included, shadows the primitive.
 * - **Nothing** — `{ found: false }`. `apply`, `force` and `delay` are not
 *   primitives: unbound unless a frame binds them.
 * - The answer is frozen. Pure: `frames` is read, never written.
 * - The walk is a loop: a chain ten thousand frames long is walked without
 *   growing the JavaScript stack.
 * - A `frameId`, or a `parent` on the chain, that names no frame of `frames`
 *   is a defect of the machine, its caller — the machine only ever names
 *   frames it made — and throws ([`DOCS.md`](./DOCS.md) § Structural
 *   constraints).
 */
export default function lookUp(
	name: string,
	frameId: number,
	frames: FrameStore,
): LookUpResult {
	let currentId: number | null = frameId;
	let hops = 0;
	while (currentId !== null) {
		const frame: Frame | undefined = frames[currentId];
		if (frame === undefined) {
			throw new Error(`look-up: the frame store holds no frame ${currentId}`);
		}
		if (Object.hasOwn(frame.bindings, name)) {
			return Object.freeze({
				found: true,
				value: frame.bindings[name],
				frameId: currentId,
				hops,
			} as const);
		}
		currentId = frame.parent;
		hops += 1;
	}
	if (isPrimitiveName(name)) {
		return Object.freeze({
			found: true,
			value: Object.freeze({ type: 'primitive', name } as const),
			frameId: null,
			hops,
		} as const);
	}
	return Object.freeze({ found: false } as const);
}
