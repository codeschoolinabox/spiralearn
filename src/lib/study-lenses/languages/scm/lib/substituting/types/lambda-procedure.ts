import type { DatumPath } from '../../reading/types.js';

import type Term from './term.js';

/**
 * A compound procedure as the substitution model knows it: parameters and a
 * body, and no environment — applying it substitutes the arguments into the
 * body.
 */
type LambdaProcedure = {
	readonly type: 'lambda';

	/** Distinguishes two procedures with one text; minted in creation order. */
	readonly id: number;

	/** The name it was defined under, or `null` for an anonymous lambda. */
	readonly name: string | null;

	readonly parameters: readonly string[];

	/**
	 * The parameter a dotted lambda list would collect the remaining arguments
	 * in. Always `null`: rest parameters are refused when a form is taken up
	 * (`../to-term.ts`).
	 */
	readonly rest: string | null;

	/** One term or more, evaluated in order; the last one's value is the call's. */
	readonly body: readonly [Term, ...Term[]];

	/** The `lambda` or `define` datum it came from, or `null`. */
	readonly origin: DatumPath | null;
};

export default LambdaProcedure;
