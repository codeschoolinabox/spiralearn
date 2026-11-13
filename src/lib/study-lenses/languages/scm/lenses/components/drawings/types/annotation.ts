import type Mark from './mark.js';
import type Target from './target.js';

/**
 * One blank, mark or ghost, over an explicit target.
 *
 * @remarks
 * A blank hides what is AT a path, so its target is narrowed to `at` and a
 * blank on a `before` target cannot be constructed. A ghost is not a third
 * kind: it is a mark whose target is `before`.
 */
type Annotation =
	| { readonly as: 'blank'; readonly target: Extract<Target, { kind: 'at' }> }
	| { readonly as: Mark; readonly target: Target };

export default Annotation;
