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
 * @param {Probes} probes
 * @returns {PreflightResult}
 */
export default function judgePreflight(probes) {
	if (!probes.actFound) {
		return {
			ok: false,
			failure: 'act is not on PATH',
			fix: 'brew install act',
		};
	}
	if (!probes.dockerAnswers) {
		return {
			ok: false,
			failure: 'the Docker daemon does not answer',
			fix: 'start Docker Desktop',
		};
	}
	if (probes.mode === 'push' && probes.headBranch === null) {
		return {
			ok: false,
			failure: 'HEAD is not on a branch',
			fix: 'check out a branch',
		};
	}
	return { ok: true };
}
