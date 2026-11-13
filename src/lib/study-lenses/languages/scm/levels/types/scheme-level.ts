import type LEVEL_KEYS from '../level-keys.js';

import type LevelFacts from './level-facts.js';
import type LevelViolation from './level-violation.js';

/**
 * One Scheme level: its identity, its judgement of a program, and its
 * reference.
 *
 * @remarks
 * Stateless and pure: the same facts give the same violations. `validate`
 * returns an empty list for a program written entirely in the level's
 * features, in source order otherwise. `docs.reference` is markdown listing
 * the features the level admits, made from the ladder rather than written
 * beside it.
 */
type SchemeLevel = {
	readonly key: (typeof LEVEL_KEYS)[number];
	readonly label: string;
	readonly validate: (facts: LevelFacts) => readonly LevelViolation[];
	readonly docs: { readonly reference: string };
};

export default SchemeLevel;
