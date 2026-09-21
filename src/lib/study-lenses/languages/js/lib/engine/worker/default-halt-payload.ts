/**
 * @file The engine's own stop-payload author — the ONE implementation
 * behind the exported `EngineHalt` type (engine DOCS.md § One author for
 * the engine's own payload). Three sites call in: the worker-side
 * bootstrap (when a consumer supplies no `serializeHalt`), the
 * engine-shipped fake transport's mirror of it, and the creation gate's
 * thread-side core.
 *
 * REALM: both — imported by `bootstrap.ts` (worker side) and by the
 * thread-side gate and fake, so the latch rule applies in full
 * (README.md § Realms: a file that runs in both realms is latched).
 */

import type { EngineHalt, HaltKind, HaltPhase } from '../types.js';

/**
 * The engine-default halt payload: `{ name: 'natural-end', message: '' }`
 * on natural ends (no phase), `{ name, message, phase }` drawn from the
 * raw error on throws (human ruling 2026-08-25). The creation gate calls
 * this for its core and adds acorn's position beside it — `EngineHalt`
 * is the single home of the shape.
 */
export default function defaultHaltPayload(
	kind: HaltKind,
	rawError: unknown,
	phase?: HaltPhase,
): EngineHalt {
	if (kind === 'natural-end') {
		return { name: 'natural-end', message: '' };
	}
	if (phase === undefined) {
		return { name: nameOf(rawError), message: messageOf(rawError) };
	}
	return { name: nameOf(rawError), message: messageOf(rawError), phase };
}

// WHY at module load: the worker-side caller runs these reads AFTER the
// program — the halt author fires on every stop — so a live read is
// whatever the program left behind (README.md § Realms; DOCS.md
// § Capture order). Latching fixes the BINDING, not the object: a
// program redefining Error[Symbol.hasInstance] still reaches the
// instanceof checks — named, not closed (README.md § What the rule does
// not reach).
const ERROR = Error;
const STRING = String;

function nameOf(rawError: unknown): string {
	return rawError instanceof ERROR ? rawError.name : 'Error';
}

function messageOf(rawError: unknown): string {
	return rawError instanceof ERROR ? rawError.message : STRING(rawError);
}
