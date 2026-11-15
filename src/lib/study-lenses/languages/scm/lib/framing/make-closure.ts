import type { DatumPath } from '../reading/types.js';

import type Closure from './types/closure.js';
import type LocatedDatum from './types/located-datum.js';

/**
 * A closure of parameters and a body, made in a frame, under the name the
 * closure's naming rule gives it (`./types/closure.ts`, `name`) — the one
 * place every closure the machine makes is built.
 *
 * @remarks
 * The rules — it builds; it decides nothing:
 *
 * - The answer is `{ type: 'closure', id, name, parameters, body, frameId,
 *   origin }`, each field the argument of that name. `name` is taken as
 *   given: which name a closure takes is its caller's to decide, by the rule
 *   on {@link Closure}'s `name` — `make-closure` never reads a datum.
 * - `parameters` and `body` are new arrays holding the elements given, in
 *   order — the same strings and the same located datums, not copied — so a
 *   later write to the arrays passed in never reaches the closure.
 * - The answer and both its arrays are frozen; a located datum in `body` is
 *   held as it is, so the closure is deep-frozen when the body's located
 *   datums are — each frozen where the machine builds it, around the reader's
 *   frozen datum.
 * - Two calls with equal arguments give two closures, equal but not the same
 *   object; a closure's identity is its `id`, which the caller mints.
 * - Pure: it reads its arguments and writes none of them.
 */
export default function makeClosure(
	id: number,
	name: string | null,
	parameters: readonly string[],
	body: readonly [LocatedDatum, ...LocatedDatum[]],
	frameId: number,
	origin: DatumPath,
): Closure {
	return Object.freeze<Closure>({
		type: 'closure',
		id,
		name,
		parameters: Object.freeze(Array.from(parameters)),
		body: Object.freeze([...body]),
		frameId,
		origin,
	});
}
