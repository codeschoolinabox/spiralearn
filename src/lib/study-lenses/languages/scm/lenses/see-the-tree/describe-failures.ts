import type { SkimResult } from '../../lib/skimming/types.js';
import type Feedback from '../components/drawings/shell/types/feedback.js';

/**
 * The feedback message for a program the reader could not read whole, or none.
 */
export default function describeFailures(
	_failures: SkimResult['failures'],
): Feedback | null {
	throw new Error('not implemented — its slice writes the rules and the tests');
}
