import type Demand from './types/demand.js';
import type LevelFacts from './types/level-facts.js';

/** Walk a read program once and list every feature it uses, with the level that admits each. */
export default function collectDemands(
	_facts: Pick<LevelFacts, 'datums'>,
): readonly Demand[] {
	throw new Error('not implemented');
}
