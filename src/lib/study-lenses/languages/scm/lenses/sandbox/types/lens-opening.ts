import type { GenericLensProperties } from '../../../../../contracts/lenses/types.js';

/**
 * What the courier's moves give for one program and one lens: the properties
 * to mount the lens's main with, a refusal, or a build the bench did not wait
 * for.
 *
 * @remarks
 * A refusal is an applicability's answer: `module` — the Scheme module does
 * not serve the program; `lens` — the lens's applicability refused the program
 * and its embodiment. `async` is not a refusal: the module's build returned a
 * promise, and the bench does not wait for one.
 */
type LensOpening =
	| { readonly kind: 'open'; readonly properties: GenericLensProperties }
	| { readonly kind: 'refused'; readonly reason: 'module' | 'lens' }
	| { readonly kind: 'async' };

export default LensOpening;
