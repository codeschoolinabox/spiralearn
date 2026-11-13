import type LEVEL_KEYS from './level-keys.js';
import type SchemeLevel from './types/scheme-level.js';

/** Build the level a key names: its label, its validate over the program's demands, and its reference. */
export default function makeLevel(
	_key: (typeof LEVEL_KEYS)[number],
): SchemeLevel {
	throw new Error('not implemented');
}
