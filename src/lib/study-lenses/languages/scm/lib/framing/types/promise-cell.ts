import type EnvironmentValue from './environment-value.js';
import type LocatedDatum from './located-datum.js';

/**
 * One cell of the promise store: a delayed expression and the frame it is to
 * be evaluated in, or — once forced — the value it gave, remembered. Frozen
 * when it is made: remembering puts a new cell at the promise's id.
 */
type PromiseCell =
	| {
			readonly forced: false;
			readonly expression: LocatedDatum;
			readonly frameId: number;
	  }
	| { readonly forced: true; readonly value: EnvironmentValue };

export default PromiseCell;
