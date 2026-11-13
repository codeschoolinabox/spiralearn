/**
 * The custom coverage provider module `vitest.config.ts` names
 * (scripts/DOCS.md § Child-process coverage, Forward): the stock v8 module,
 * its `startCoverage` forwarding the carrier first, its `getProvider` loading
 * `create-child-coverage-provider.mjs` lazily. Its tests replace the stock
 * module (`vi.mock('@vitest/coverage-v8')`): the stock `startCoverage`
 * connects a module-wide inspector session, which a coverage run of these
 * tests has already connected.
 *
 * - **`startCoverage()`** — in the test worker: sets in `process.env` each
 *   variable `pick-child-coverage-environment.mjs` gives for `process.env`
 *   (none where the carrier is missing or empty), then returns what the stock
 *   `startCoverage` returns.
 * - **`takeCoverage()` and `stopCoverage()`** — the stock module's own,
 *   unchanged.
 * - **`getProvider()`** — in vitest's main process: imports
 *   `create-child-coverage-provider.mjs` there and then, never at the module's
 *   top level, and resolves to a new provider from it.
 * - **Top level** — no import of the provider's factory, and no work beyond
 *   building this object: every coverage run executes it, in every worker.
 *
 * @remarks No property tests: I/O glue.
 * @type {import('vitest/node').CoverageProviderModule}
 */
const childCoverageModule = {
	startCoverage() {
		throw new Error('childCoverageModule.startCoverage: not implemented');
	},
	takeCoverage() {
		throw new Error('childCoverageModule.takeCoverage: not implemented');
	},
	stopCoverage() {
		throw new Error('childCoverageModule.stopCoverage: not implemented');
	},
	getProvider() {
		throw new Error('childCoverageModule.getProvider: not implemented');
	},
};

export default childCoverageModule;
