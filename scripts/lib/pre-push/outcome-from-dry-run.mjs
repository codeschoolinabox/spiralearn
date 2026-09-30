/**
 * The Dry-run phase's mapping (scripts/DOCS.md § Pre-push hook): the dry
 * run's exit into what it means to the hook — `0` passed, `2` not run, `3`
 * refused, any other status or a death by signal failed. A signal decides over
 * any status.
 *
 * @typedef {import('./types.mjs').ChildOutcome} ChildOutcome
 * @typedef {import('./types.mjs').DryRunOutcome} DryRunOutcome
 */

/**
 * @param {ChildOutcome} _outcome
 * @returns {DryRunOutcome}
 */
export default function outcomeFromDryRun(_outcome) {
	throw new Error('outcomeFromDryRun: not implemented');
}
