import type { DatumPath } from '../../reading/types.js';

import type LocatedDatum from './located-datum.js';

/**
 * A compound procedure as the environment model knows it: parameters, a body,
 * and a pointer to the frame it was made in — the environment its body runs
 * in, extended by a new frame at each call.
 */
type Closure = {
	readonly type: 'closure';
	/** Distinguishes two procedures with one text; minted in creation order. */
	readonly id: number;
	/**
	 * The name it was defined under — for a `lambda` written as a `define`'s
	 * value expression itself, as MIT names `(define f (lambda …))` — or
	 * `null`; a lambda reached through a `let` or any other form is anonymous.
	 */
	readonly name: string | null;
	readonly parameters: readonly string[];
	/** One expression or more, evaluated in order; the last one's value is the call's. */
	readonly body: readonly [LocatedDatum, ...LocatedDatum[]];
	/** The id of the frame it was made in. */
	readonly frameId: number;
	/** The `lambda` or `define` datum it came from. */
	readonly origin: DatumPath;
};

export default Closure;
