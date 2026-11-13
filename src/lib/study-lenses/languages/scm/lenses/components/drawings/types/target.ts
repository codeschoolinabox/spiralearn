import type { SexpPath } from '../../../../lib/skimming/types.js';

/**
 * What an annotation points at: a node that is there, or a position between
 * siblings.
 *
 * @remarks
 * `at` names a node by its path. `before` names the position before `index`
 * among `parent`'s children — the only way to say something is MISSING, since
 * a path exists only for a node that is there (626 of 5,760 wrong cards showed
 * no mark without it). `before` is an elements-grammar target with no cons
 * reading: under the cons shape it declines and is announced.
 *
 * ⚠ Not the mark `'target'`, which is one of the four emphases.
 */
type Target =
	| { readonly kind: 'at'; readonly path: SexpPath }
	| {
			readonly kind: 'before';
			readonly parent: SexpPath;
			readonly index: number;
	  };

export default Target;
