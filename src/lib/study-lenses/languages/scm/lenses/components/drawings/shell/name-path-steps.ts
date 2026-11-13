import type { SexpPath, SexpSequence } from '../../../../lib/skimming/types.js';

import type PathStep from './types/path-step.js';

/**
 * Name each step of `path` through `tree`, outermost first; an absent or empty
 * path has none.
 */
export default function namePathSteps(
	_tree: SexpSequence,
	_path: SexpPath | null,
): ReadonlyArray<PathStep> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
