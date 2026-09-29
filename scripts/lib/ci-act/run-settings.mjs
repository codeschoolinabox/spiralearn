/**
 * What the CI dry run pins (scripts/README.md § CI dry run): the workflow, its
 * job, the event, and a runner image named by digest and run as GitHub's
 * architecture. The digest was measured 2026-09-29 from
 * `catthehacker/ubuntu:act-latest`; a new one is a deliberate edit here.
 *
 * @typedef {import('./types.mjs').RunSettings} RunSettings
 */

/** @type {Readonly<RunSettings>} */
const RUN_SETTINGS = Object.freeze({
	workflow: '.github/workflows/ci.yml',
	job: 'validate',
	event: 'push',
	runnerImage:
		'catthehacker/ubuntu@sha256:c58e2b364da03b0c804c7d660f2ecbedf2f221a382b9baa0b344b0144780ff43',
	architecture: 'linux/amd64',
});

export default RUN_SETTINGS;
