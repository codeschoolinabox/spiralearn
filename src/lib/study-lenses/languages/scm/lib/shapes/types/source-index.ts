import type { SexpPath } from '../../skimming/types.js';

import type Residue from './residue.js';

/**
 * The source↔tree index: which sexp owns each character, how deep it sits, and
 * whether the reader kept it.
 *
 * @remarks
 * Filled in PRE-ORDER so a child overwrites its parent and each slot ends up
 * holding the INNERMOST owner. Characters owned by nobody stay `null`.
 *
 * Highlighting from this index is by **offset containment, not path prefix**.
 * Prefix happens to work for inner whitespace; containment is the honest rule.
 *
 * `depth` advances only for branches, so a leaf's characters carry the depth of
 * the form enclosing them.
 *
 * ⚠ **`depth` COUNTS ABBREVIATION FORMS, which have no delimiters of their own.**
 * In `(display '(1 2 (3 4)))` the paren after the quote is depth 3, not 2. It
 * hits every depth-driven drawing identically, so if it is to be smoothed it
 * wants ONE ruling for the family rather than a fudge per drawing. **Unresolved
 * on purpose.**
 */
type SourceIndex = {
	/** Innermost sexp owning each source character; `null` where nothing does. */
	readonly owner: ReadonlyArray<SexpPath | null>;
	/** Nesting depth at each character — the skyline, as a number per char. */
	readonly depth: ReadonlyArray<number>;
	/** What the reader made of each character. */
	readonly residue: ReadonlyArray<Residue>;
	/** Every path in the tree, in pre-order. */
	readonly paths: ReadonlyArray<SexpPath>;
	/** The greatest depth reached anywhere in the source. */
	readonly deepest: number;
};

export default SourceIndex;
