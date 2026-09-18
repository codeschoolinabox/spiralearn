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
	_path?: SexpPath | null,
): ReadonlyArray<SexpPath> {
	throw new Error('chainOf: not implemented');
}
