/**
 * The Run phase's verdict mapping (scripts/DOCS.md § CI dry run): act's exit
 * status `0` is the dry run's `0`; any other status, or a death by signal, is
 * `1`. Never `2`, which belongs to the preflight and the HEAD clone. The entry
 * overrides this with `1` on an interrupt (see `ExitCode`).
 *
 * The two fields are read independently: a signal decides over a `0` status,
 * though act itself never reports both.
 *
 * @typedef {import('./types.mjs').ActOutcome} ActOutcome
 * @typedef {import('./types.mjs').ActExitCode} ActExitCode
 */

/**
 * @param {ActOutcome} outcome
 * @returns {ActExitCode}
 */
export default function exitCodeFromAct({ status, signal }) {
	return status === 0 && signal === null ? 0 : 1;
}
