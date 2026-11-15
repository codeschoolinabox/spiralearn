import type { DatumPath } from '../reading/types.js';

import type Closure from './types/closure.js';
import type LocatedDatum from './types/located-datum.js';

/**
 * A closure of parameters and a body, made in a frame, under the name the
 * closure's naming rule gives it (`./types/closure.ts`, `name`) — the one
 * place every closure the machine makes is built.
 */
export default function makeClosure(
	_id: number,
	_name: string | null,
	_parameters: readonly string[],
	_body: readonly [LocatedDatum, ...LocatedDatum[]],
	_frameId: number,
	_origin: DatumPath,
): Closure {
	throw new Error('not implemented — its slice writes the rules and tests');
}
