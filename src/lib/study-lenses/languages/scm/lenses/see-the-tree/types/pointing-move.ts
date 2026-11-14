import type { SexpPath } from '../../../lib/skimming/types.js';

/**
 * One thing the shell reports about the learner's pointer, already crossed
 * back to the elements grammar: a hover, a selection, or a focus from the
 * trail.
 */
type PointingMove = {
	readonly kind: 'hover' | 'select' | 'focus';
	readonly path: SexpPath | null;
};

export default PointingMove;
