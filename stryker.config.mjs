/**
 * StrykerJS for `npm run test:mutate`: mutation testing of the files named
 * with `-- --mutate <globs>`, through vitest's unit project narrowed to the
 * tests under `MUTATE_TESTS` (stryker/vitest.config.ts). Both are required:
 * `MUTATE_TESTS=<dir> npm run test:mutate -- --mutate '<dir>/*.mjs'`.
 * Incremental, so a re-run only re-tests the mutants its changes touch; the
 * incremental file and the sandbox are gitignored.
 *
 * @type {import('@stryker-mutator/api/core').PartialStrykerOptions}
 */
const STRYKER_CONFIG = {
	testRunner: 'vitest',
	incremental: true,
	reporters: ['clear-text', 'progress'],
	vitest: { configFile: 'stryker/vitest.config.ts' },
};

export default STRYKER_CONFIG;
