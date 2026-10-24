import type { SexpPath } from '../../../lib/skimming/types.js';

/**
 * One leaf of the tree with its path — something a puzzle may lift. A slot is a
 * candidate the puzzle lifted.
 *
 * @remarks
 * `text` is the leaf itself, verbatim: a string keeps its quotes, an
 * abbreviation's marker is `'`, `` ` ``, `,` or `,@`, a dot is `.`. It is what
 * goes back into the slot, and what a chip must match.
 */
type Candidate = {
	readonly path: SexpPath;
	readonly text: string;
};

export default Candidate;
