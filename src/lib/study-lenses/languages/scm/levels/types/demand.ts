import type { DatumPath } from '../../lib/reading/types.js';
import type LEVEL_KEYS from '../level-keys.js';

/**
 * One place a program uses a feature: the feature, where it is, and the lowest
 * level that admits it.
 *
 * @remarks
 * `admittingLevel` is `null` where no level admits the feature. `path` addresses
 * the datum the feature is anchored to: a name's own symbol, or the first
 * datum of a structure.
 */
type Demand = {
	readonly feature: string;
	readonly path: DatumPath;
	readonly admittingLevel: (typeof LEVEL_KEYS)[number] | null;
};

export default Demand;
