import type { SexpSequence } from '../../skimming/types.js';

import type ExpansionFlag from './expansion-flag.js';
import type ProvenanceByPath from './provenance-by-path.js';

/**
 * A skim, expanded: the tree as it would look expanded by hand, where every
 * node came from, and what passed through unexpanded.
 *
 * @remarks
 * `tree` is skimming's own shape — strings and arrays, `'` and `.` as leaves —
 * so a skim's drawings draw it. Frozen throughout; the whole result is JSON.
 */
type ExpandedResult = {
	readonly ok: true;
	readonly tree: SexpSequence;
	readonly provenance: ProvenanceByPath;
	/** In output-path order: a parent before its children, siblings left to right. */
	readonly flags: readonly ExpansionFlag[];
};

export default ExpandedResult;
