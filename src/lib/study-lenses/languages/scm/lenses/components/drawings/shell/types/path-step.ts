import type { SexpPath } from '../../../../../lib/skimming/types.js';

/**
 * One step of a trail: the path it reaches and what that step IS.
 *
 * @remarks
 * Element 0 of a form is its operator, so a head step is named the head rather
 * than numbered.
 */
type PathStep = {
	readonly path: SexpPath;
	readonly label: string;
	readonly isHead: boolean;
};

export default PathStep;
