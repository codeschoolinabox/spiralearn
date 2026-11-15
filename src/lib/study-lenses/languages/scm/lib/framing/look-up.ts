import type FrameStore from './types/frame-store.js';
import type LookUpResult from './types/look-up-result.js';

/**
 * A name's value in an environment: the binding in the first frame up the
 * chain from `frameId` that has one, else the primitive of that name.
 */
export default function lookUp(
	_name: string,
	_frameId: number,
	_frames: FrameStore,
): LookUpResult {
	throw new Error('not implemented — its slice writes the rules and tests');
}
