/**
 * StrykerJS for `npm run test:mutate`: mutation testing of one tree, named by
 * `MUTATE_TESTS` — its source files are mutated and its tests are the ones run,
 * through vitest's unit project (stryker/vitest.config.ts):
 * `MUTATE_TESTS=<dir> npm run test:mutate`. A `-- --mutate <globs>` REPLACES
 * the default mutated files (it does not narrow them), so keep its globs inside
 * the same directory, or every mutant comes out NoCoverage. Incremental, so a
 * re-run only re-tests the mutants its changes touch; the incremental file and
 * the sandbox are gitignored.
 *
 * Pinned at 9.6.1 because 10.x instruments with Babel 8 and fails on this
 * repository's Docusaurus Babel 7 config. The unit project, not the workspace
 * (human ruling 2026-09-30, "Point Stryker at unit"), narrowed to one tree
 * (human ruling 2026-09-30, "Narrow per module").
 *
 * @type {import('@stryker-mutator/api/core').PartialStrykerOptions}
 */
const STRYKER_CONFIG = {
	testRunner: 'vitest',
	incremental: true,
	reporters: ['clear-text', 'progress'],
	vitest: { configFile: 'stryker/vitest.config.ts' },
	mutate: mutatedFiles(readTestDirectory()),
	// WHY: build output is copied into every sandbox and no test reads it.
	ignorePatterns: ['/build', '/.docusaurus'],
};

export default STRYKER_CONFIG;

/**
 * @returns {string} MUTATE_TESTS, a plain relative directory (no `..`, no glob
 *   characters) inside one of the unit project's test roots; throws naming the
 *   fix otherwise.
 */
function readTestDirectory() {
	const testRoots = ['src/lib/', 'src/plugins/', 'scripts/', 'eslint-rules/'];
	const directory = (process.env.MUTATE_TESTS ?? '').replace(/\/+$/, '');
	const isPlain =
		!directory.split('/').includes('..') && !/[*?[\]{},!]/.test(directory);
	if (!isPlain || !testRoots.some((root) => directory.startsWith(root))) {
		throw new Error(
			`test:mutate needs MUTATE_TESTS, a directory under ${testRoots.join(', ')} whose tests cover the mutated files, e.g. MUTATE_TESTS=scripts/lib/ci-act npm run test:mutate`,
		);
	}
	return directory;
}

/**
 * @param {string} directory
 * @returns {string[]}
 */
function mutatedFiles(directory) {
	return [
		`${directory}/**/*.{ts,tsx,mjs,js}`,
		`!${directory}/**/*.test.{ts,tsx}`,
		`!${directory}/**/tests/**`,
		`!${directory}/**/*.bundle.js`,
	];
}
