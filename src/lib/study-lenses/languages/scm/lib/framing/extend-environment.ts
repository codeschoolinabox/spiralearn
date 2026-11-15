import type EnvironmentValue from './types/environment-value.js';
import type FrameStore from './types/frame-store.js';

/**
 * Append a new frame to the store, binding each name to the value at its
 * position, its parent `parent`, and return its id.
 */
export default function extendEnvironment(
	_frames: FrameStore,
	_parent: number,
	_names: readonly string[],
	_values: readonly EnvironmentValue[],
): number {
	throw new Error('not implemented — its slice writes the rules and tests');
}
