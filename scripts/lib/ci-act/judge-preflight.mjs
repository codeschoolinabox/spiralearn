/**
 * The Preflight phase's judgement (scripts/DOCS.md § CI dry run): from the
 * entry's probes, whether the run may go on, or what failed and its fix. The
 * first failure found is the one reported: act, then Docker, then (push mode)
 * a detached HEAD.
 *
 * @typedef {import('./types.mjs').Probes} Probes
 * @typedef {import('./types.mjs').PreflightResult} PreflightResult
 */

/**
 * @param {Probes} _probes
 * @returns {PreflightResult}
 */
export default function judgePreflight(_probes) {
	throw new Error('judgePreflight: not implemented');
}
