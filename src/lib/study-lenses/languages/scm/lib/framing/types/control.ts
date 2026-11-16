import type EnvironmentValue from './environment-value.js';
import type LocatedDatum from './located-datum.js';

/**
 * What the machine does next: evaluate an expression in a frame, or hand a
 * value to the work waiting on the stack.
 */
type Control =
	| {
			readonly kind: 'evaluate';
			readonly expression: LocatedDatum;
			readonly frameId: number;
	  }
	| { readonly kind: 'continue'; readonly value: EnvironmentValue };

export default Control;
