/**
 * The Forward phase's reading (scripts/DOCS.md § Child-process coverage): the
 * variables a worker sets so that its children write child dumps.
 *
 * @param {NodeJS.ProcessEnv} _environment The worker's environment.
 * @returns {Readonly<Record<string, string>>}
 */
export default function pickChildCoverageEnvironment(_environment) {
	throw new Error('pickChildCoverageEnvironment: not implemented');
}
