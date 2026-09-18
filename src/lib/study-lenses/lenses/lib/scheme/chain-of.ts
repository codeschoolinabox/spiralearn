import freezeInPlace from '@utils/freeze-in-place.js';

import type { SexpPath } from '../../../lib/scheming/skimming/types.js';

/**
 * A path's ancestry, outermost first, including the path itself.
 *
 * @remarks
 * What a breadcrumb trail draws, and what an exercise highlights when it wants
 * to show where a target sits rather than only that it exists.
 *
 * The root `'$'` is NOT a member: the outer sequence is not a form, so there is
 * nothing to point at. The chain of `'$.0'` is `['$.0']`, and the chain of
 * no path at all is empty rather than a throw — hover state is routinely `null`.
 */
export default function chainOf(
	path?: SexpPath | null,
): ReadonlyArray<SexpPath> {
	if (path === null || path === undefined) return [];
	const steps = path.split('.');
	const chain: SexpPath[] = [];
	for (let depth = 2; depth <= steps.length; depth += 1) {
		chain.push(steps.slice(0, depth).join('.'));
	}
	return freezeInPlace(chain);
}
