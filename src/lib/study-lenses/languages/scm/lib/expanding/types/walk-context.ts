import type AvoidNames from './avoid-names.js';
import type RuleName from './rule-name.js';

/**
 * What every step of one expansion shares: the input's leaves and the admitted
 * rules. Built once per call, frozen, and never changed.
 */
type WalkContext = {
	readonly avoid: AvoidNames;
	/** The admitted rules, as a null-prototype record. */
	readonly forms: Readonly<Partial<Record<RuleName, true>>>;
};

export default WalkContext;
