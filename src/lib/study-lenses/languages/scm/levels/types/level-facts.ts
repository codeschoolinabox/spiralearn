import type { ReadSuccess } from '../../lib/reading/types.js';

/**
 * What a level judges: the datums a read of the learner's source produced,
 * and the span of each by its path.
 *
 * @remarks
 * Values, never the read's envelope: a source that did not read has no datums,
 * so no level is consulted about it, and the verdict is the caller's.
 */
type LevelFacts = Pick<ReadSuccess, 'datums' | 'byPath'>;

export default LevelFacts;
