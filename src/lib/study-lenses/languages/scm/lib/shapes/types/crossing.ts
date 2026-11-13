import type { SexpPath } from '../../skimming/types.js';

import type DeclineReason from './decline-reason.js';

/**
 * What a crossing returns: the path in the other shape, or a decline with its
 * reason.
 *
 * @remarks
 * Never a guess. A mistranslated mark puts a learner's target on the wrong cell
 * silently, which is worse than an absent one; an absent one with no reason is
 * the same failure in a different coat, which is why a decline carries one.
 */
type Crossing =
	| { readonly kind: 'crossed'; readonly path: SexpPath }
	| { readonly kind: 'declined'; readonly reason: DeclineReason };

export default Crossing;
