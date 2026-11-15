import type FramingFailure from './types/framing-failure.js';
import type LocatedDatum from './types/located-datum.js';

/**
 * A top-level form's shape, checked when it is taken up: the first misshapen
 * special form in it as a `syntax` failure, or `null` when every form in it
 * has a shape the machine runs.
 */
export default function checkForm(_form: LocatedDatum): FramingFailure | null {
	throw new Error('not implemented — its slice writes the rules and tests');
}
