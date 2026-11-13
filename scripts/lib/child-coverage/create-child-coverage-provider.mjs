/**
 * The provider (scripts/DOCS.md § Child-process coverage, Carry, Convert and
 * Fill): a stock v8 coverage provider whose `initialize` and
 * `generateCoverage` are replaced on the instance by named functions, each
 * calling the stock method through `V8CoverageProvider.prototype`, so that a
 * coverage run's report replaces each child-only file's entry with its child
 * coverage. The private `convertCoverage` is reached by bracket access, typed
 * by a local typedef of its shape. Its tests stub the carrier with
 * `vi.stubEnv`, since `initialize` writes `process.env`.
 *
 * @remarks No property tests: I/O glue.
 * @returns {import('@vitest/coverage-v8/dist/provider.js').V8CoverageProvider}
 */
export default function createChildCoverageProvider() {
	throw new Error('createChildCoverageProvider: not implemented');
}
