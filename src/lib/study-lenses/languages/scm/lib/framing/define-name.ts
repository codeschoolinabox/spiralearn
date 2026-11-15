import type EnvironmentValue from './types/environment-value.js';
import type FrameStore from './types/frame-store.js';

/**
 * Bind a name in one frame — a new binding, or the one it already holds
 * replaced — by putting a new frame at that frame's id.
 */
export default function defineName(
	_frames: FrameStore,
	_frameId: number,
	_name: string,
	_value: EnvironmentValue,
): void {
	throw new Error('not implemented — its slice writes the rules and tests');
}
