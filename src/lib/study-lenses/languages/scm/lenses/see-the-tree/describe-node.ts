import type { SkimResult } from '../../lib/skimming/types.js';

import type Pointing from './types/pointing.js';

/**
 * The status line: what the lit node is, or, with none, how much program is
 * showing — never a lexeme while shape only is on.
 */
export default function describeNode(
	_skim: SkimResult,
	_pointing: Pointing,
	_skeleton: boolean,
): string {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
