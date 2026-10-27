import type RULE_NAMES from '../rule-names.js';

/**
 * The name of one rule in the macro set — what an introduced node's origin
 * names, and what the `forms` option lists.
 *
 * @remarks
 * Derived from the constant, never restated, so the list has one home.
 */
type RuleName = (typeof RULE_NAMES)[number];

export default RuleName;
