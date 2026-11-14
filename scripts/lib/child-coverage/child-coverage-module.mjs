import v8 from '@vitest/coverage-v8';
import pickChildCoverageEnvironment from './pick-child-coverage-environment.mjs';

/**
 * The custom coverage provider module `vitest.config.ts` names
 * (scripts/DOCS.md § Child-process coverage, Forward): the stock v8 module,
 * its `startCoverage` forwarding the carrier first, its `getProvider` loading
 * `create-child-coverage-provider.mjs` lazily. Its tests spy on the stock
 * default object and never `vi.mock` the package: once the workers load this
 * module, a mocked package leaks into the worker's own coverage collection.
 * The spy always replaces the stock `startCoverage`, which connects a
 * module-wide inspector session that a coverage run of these tests has already
 * connected.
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
const childCoverageModule = Object.freeze({
	...v8,
	startCoverage() {
		for (const [name, value] of Object.entries(
			pickChildCoverageEnvironment(process.env),
		)) {
			process.env[name] = value;
		}
		return v8.startCoverage();
	},
	async getProvider() {
		const { default: createChildCoverageProvider } =
			await import('./create-child-coverage-provider.mjs');
		return createChildCoverageProvider();
	},
});

export default childCoverageModule;
