import type EnvironmentValue from './types/environment-value.js';
import type FrameStore from './types/frame-store.js';

/**
 * Change a name's binding in the first frame up the chain from `frameId`
 * that has one, and return that frame's id — or `null`, writing nothing, when
 * no frame binds it.
 */
export default function assignName(
	_frames: FrameStore,
	_frameId: number,
	_name: string,
	_value: EnvironmentValue,
): number | null {
	throw new Error('not implemented — its slice writes the rules and tests');
}
