import freezeInPlace from '../../../../lib/utils/freeze-in-place.js';
import type { SexpPath } from '../../lib/skimming/types.js';

import type Progress from './types/progress.js';

/**
 * A board before any move: nothing filled, nothing refused.
 *
 * @remarks
 * The one progress a board starts from, and the one "start over" returns to.
 * `filled` is a null-prototype record, so a slot path from the page that names
 * no slot — `constructor` included — reads as unfilled.
 */
const EMPTY_PROGRESS: Progress = freezeInPlace({
	filled: Object.create(null) as Record<SexpPath, string>,
	refused: 0,
});

export default EMPTY_PROGRESS;
