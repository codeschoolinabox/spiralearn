import type { SexpPath } from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';

/**
 * Every path a lens hands down, always in the elements grammar it wrote.
 *
 * @remarks
 * A lens never re-keys its own state for a shape change: it keeps every path
 * in the elements grammar, and the shell crosses them into the shape on screen
 * each time it renders. Switching back therefore restores every mark by
 * construction.
 */
type HandedPaths = {
	readonly hovered: SexpPath | null;
	readonly selected: SexpPath | null;
	readonly focus: SexpPath | null;
	readonly annotations: ReadonlyArray<Annotation>;
};

export default HandedPaths;
