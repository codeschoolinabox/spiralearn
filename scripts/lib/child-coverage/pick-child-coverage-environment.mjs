import CHILD_COVERAGE_CARRIER from './child-coverage-carrier.mjs';

/**
 * The Forward phase's reading (scripts/DOCS.md § Child-process coverage): the
 * variables a worker sets so that its children write child dumps.
 *
 * - **Input** — the worker's environment, as `process.env` holds it.
 * - **Output** — a frozen object: `{ NODE_V8_COVERAGE: <the carrier's value> }`
 *   where the carrier (`child-coverage-carrier.mjs`) holds a non-empty string,
 *   whatever `NODE_V8_COVERAGE` held before; `{}` where the carrier is missing
 *   or empty — a run that is not a coverage run, or a worker of another
 *   provider. Every other variable is ignored.
 * - **Never throws**, and never writes the environment it is given.
 *
 * @param {NodeJS.ProcessEnv} environment The worker's environment.
 * @returns {Readonly<Record<string, string>>}
 */
export default function pickChildCoverageEnvironment(environment) {
	const folder = environment[CHILD_COVERAGE_CARRIER];
	if (typeof folder !== 'string' || folder === '') {
		return Object.freeze({});
	}
	return Object.freeze({ NODE_V8_COVERAGE: folder });
}
