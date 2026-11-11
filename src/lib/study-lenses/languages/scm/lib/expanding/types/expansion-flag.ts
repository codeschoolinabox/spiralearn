import type { SexpPath } from '../../skimming/types.js';

import type FlagReason from './flag-reason.js';

/**
 * One form that passed through verbatim, and why.
 *
 * @remarks
 * Flags sit BESIDE the tree, never in it, so the expanded tree keeps skimming's
 * shape and every drawing of a skim draws it unchanged. A flagged form is
 * always one the source wrote: a rule checks a form's whole shape before it
 * rewrites anything, so no introduced node is ever flagged.
 */
type ExpansionFlag = {
	/** The flagged form's path in the expanded tree. */
	readonly path: SexpPath;
	/** The same form's path in the input. */
	readonly from: SexpPath;
	/**
	 * The form's head leaf, as written, or `null` for a form whose first item is
	 * a branch (an empty branch is never flagged).
	 */
	readonly head: string | null;
	readonly reason: FlagReason;
};

export default ExpansionFlag;
