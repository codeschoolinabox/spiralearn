import type { SkimResult } from '../skimming/types.js';

import type ExpandOptions from './types/expand-options.js';
import type ExpandResult from './types/expand-result.js';

/**
 * Expand a skimmed Scheme program by hand, as R7RS writes the derived forms —
 * or refuse a skim with failures.
 *
 * @throws {TypeError} If `skimmed` is not a skim result of the element shape,
 *   or `forms` names a rule outside the macro set.
 */
export default function expand(
	_skimmed: SkimResult,
	_options: ExpandOptions = {},
): ExpandResult {
	throw new Error('not implemented');
}
