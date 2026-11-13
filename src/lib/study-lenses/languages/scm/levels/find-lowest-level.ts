import collectDemands from './collect-demands.js';
import LEVEL_KEYS from './level-keys.js';
import type LevelFacts from './types/level-facts.js';

/**
 * The lowest level that admits every feature a read program uses, or `null`
 * where none does.
 *
 * @remarks
 * It collects the program's demands with `collectDemands` and answers:
 * - `null`, where any demand's admitting level is `null`;
 * - otherwise the admitting level of highest rank (its index in `LEVEL_KEYS`)
 *   among the demands;
 * - `l0-arithmetic`, the lowest of all, where there are no demands.
 *
 * It reads only `facts.datums`; the spans are not consulted.
 *
 * Properties: for two programs written without `define`, `lambda` or `let` —
 * the only forms that bind — the lowest level of the source of one, a space,
 * then the other's, is the higher of their lowest levels, `null` where either
 * is `null`.
 */
export default function findLowestLevel(
	facts: LevelFacts,
): (typeof LEVEL_KEYS)[number] | null {
	let lowest: (typeof LEVEL_KEYS)[number] = LEVEL_KEYS[0];
	for (const { admittingLevel } of collectDemands(facts)) {
		if (admittingLevel === null) {
			return null;
		}
		if (LEVEL_KEYS.indexOf(admittingLevel) > LEVEL_KEYS.indexOf(lowest)) {
			lowest = admittingLevel;
		}
	}
	return lowest;
}
