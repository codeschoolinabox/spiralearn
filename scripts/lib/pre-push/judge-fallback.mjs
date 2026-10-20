/**
 * The Fallback phase's outcome (scripts/DOCS.md § Pre-push hook), and the merge
 * check's Judge steps phase (scripts/DOCS.md § Merge check): the steps'
 * outcomes into an exit code and one summary line per step. Pure: it reads its
 * argument and changes nothing.
 *
 * - **Passed** — a step whose outcome is not `null` and has status `0` and
 *   signal `null`. Any other outcome is a failure: a non-zero status, a
 *   negative one included; a `null` status, with or without a signal (a
 *   command that never started has both `null`); a signal with whatever
 *   status. A `null` outcome is a step that did not run.
 * - **Exit code** — `0` exactly when at least one outcome's step is blocking
 *   and every blocking step passed; `1` otherwise. So a blocking step that
 *   failed or did not run blocks, a non-blocking step never decides the code,
 *   and outcomes with no blocking step — none at all included — block.
 * - **Summary** — one line per outcome, in the order given: the step's command,
 *   its words joined by single spaces, then `: ` and one of
 *   - `passed` — the step passed, blocking or not;
 *   - `failed` — a blocking step that ran and failed;
 *   - `failed (not blocking)` — a non-blocking step that ran and failed;
 *   - `not run` — a `null` outcome, blocking or not.
 *
 *   So `npm run typecheck: passed`. The command is printed as given: the caller
 *   escapes every line it prints.
 *
 * @typedef {import('./types.mjs').StepOutcome} StepOutcome
 * @typedef {import('./types.mjs').FallbackOutcome} FallbackOutcome
 */

/**
 * @param {readonly StepOutcome[]} outcomes
 * @returns {FallbackOutcome}
 */
export default function judgeFallback(outcomes) {
	const blocking = outcomes.filter(isBlockingStep);
	const isClear = blocking.length > 0 && blocking.every(hasPassed);
	return {
		exitCode: isClear ? 0 : 1,
		summary: outcomes.map(summarizeStep),
	};
}

/** @param {StepOutcome} stepOutcome */
function isBlockingStep(stepOutcome) {
	return stepOutcome.step.blocking;
}

/** @param {StepOutcome} stepOutcome */
function hasPassed({ outcome }) {
	return outcome !== null && outcome.status === 0 && outcome.signal === null;
}

/** @param {StepOutcome} stepOutcome */
function summarizeStep(stepOutcome) {
	return `${stepOutcome.step.command.join(' ')}: ${describeResult(stepOutcome)}`;
}

/** @param {StepOutcome} stepOutcome */
function describeResult(stepOutcome) {
	if (stepOutcome.outcome === null) {
		return 'not run';
	}
	if (hasPassed(stepOutcome)) {
		return 'passed';
	}
	return stepOutcome.step.blocking ? 'failed' : 'failed (not blocking)';
}
