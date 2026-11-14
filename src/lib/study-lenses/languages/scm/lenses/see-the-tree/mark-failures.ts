import type { SkimResult } from '../../lib/skimming/types.js';
import type Annotation from '../components/drawings/types/annotation.js';

/**
 * A `wrong` mark on the innermost part covering each place the reader failed.
 */
export default function markFailures(
	_skim: SkimResult,
): ReadonlyArray<Annotation> {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
