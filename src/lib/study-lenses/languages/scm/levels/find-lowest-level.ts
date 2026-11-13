import type LEVEL_KEYS from './level-keys.js';
import type LevelFacts from './types/level-facts.js';

/** The lowest level that admits every feature a read program uses, or `null` where none does. */
export default function findLowestLevel(
	_facts: LevelFacts,
): (typeof LEVEL_KEYS)[number] | null {
	throw new Error('not implemented');
}
