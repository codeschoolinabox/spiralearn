import type { SexpPath } from '../../../lib/skimming/types.js';

/**
 * One item of the drawn program, in document order.
 *
 * @remarks
 * `open` and `close` are a branch's brackets; `leaf` is a leaf no slot holds;
 * `slot` is a slot, `filled` or not — an open slot carries no text, so the
 * hidden leaf never reaches the page; `break` ends one top-level form's line.
 */
type BoardItem =
	| { readonly kind: 'open' | 'close'; readonly path: SexpPath }
	| { readonly kind: 'leaf'; readonly path: SexpPath; readonly text: string }
	| {
			readonly kind: 'slot';
			readonly path: SexpPath;
			readonly filled: false;
	  }
	| {
			readonly kind: 'slot';
			readonly path: SexpPath;
			readonly filled: true;
			readonly text: string;
	  }
	| { readonly kind: 'break' };

export default BoardItem;
