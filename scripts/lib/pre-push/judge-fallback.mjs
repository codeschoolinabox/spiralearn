/**
 * The Fallback phase's outcome (scripts/DOCS.md § Pre-push hook): the steps'
 * outcomes into an exit code and one summary line per step. A step passes on
 * exit status `0` with no signal. Any blocking step that failed or did not
 * run blocks; a non-blocking step's failure is reported, never blocks; no
 * blocking step at all blocks.
 *
 * @typedef {import('./types.mjs').StepOutcome} StepOutcome
 * @typedef {import('./types.mjs').FallbackOutcome} FallbackOutcome
 */

/**
 * @param {readonly StepOutcome[]} _outcomes
 * @returns {FallbackOutcome}
 */
export default function judgeFallback(_outcomes) {
	throw new Error('judgeFallback: not implemented');
}
