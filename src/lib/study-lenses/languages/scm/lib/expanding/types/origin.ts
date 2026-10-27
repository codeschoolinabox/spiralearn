import type { SexpPath } from '../../skimming/types.js';

import type RuleName from './rule-name.js';

/**
 * Where one node of the expanded tree came from.
 *
 * @remarks
 * A COPIED node — one the source wrote and the expansion kept — carries its own
 * input path and `rule: null`. An INTRODUCED node — a `lambda`, an `if`, a fresh
 * name, a bracket no source wrote — carries the input path of the WRITTEN form
 * it was rewritten from, and the rule that minted it. Through a chain of
 * rewrites (`let*` to `let` to `lambda`) `from` stays the written form's path
 * and `rule` names the last rewrite.
 *
 * The span of either is the input's own `spans[from]`; an expansion copies no
 * span.
 */
type Origin = {
	readonly from: SexpPath;
	readonly rule: RuleName | null;
};

export default Origin;
