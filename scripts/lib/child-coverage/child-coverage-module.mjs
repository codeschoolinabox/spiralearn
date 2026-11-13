/**
 * The custom coverage provider module `vitest.config.ts` names
 * (scripts/DOCS.md § Child-process coverage, Forward): the stock v8 module,
 * its `startCoverage` forwarding the carrier first, its `getProvider` loading
 * `create-child-coverage-provider.mjs` lazily. Its tests replace the stock
 * module (`vi.mock('@vitest/coverage-v8')`): the stock `startCoverage`
 * connects a module-wide inspector session, which a coverage run of these
 * tests has already connected.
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
	getProvider() {
		throw new Error('childCoverageModule.getProvider: not implemented');
	},
};

export default childCoverageModule;
