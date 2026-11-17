import { existsSync } from 'node:fs';

const TEST_SCOPE = readTestScope();

/**
 * StrykerJS for `npm run test:mutate`: mutation testing of one tree or one
 * function, named by `MUTATE_TESTS` — a directory (its source files are
 * mutated, its tests run) or one test file, `<dir>/tests/<name>.test.ts`
 * (`<dir>/<name>.*` is mutated, and must exist; only that test file runs, so a
 * sibling's failing tests cannot break the run) — through vitest's unit project
 * (stryker/vitest.config.ts): `MUTATE_TESTS=<dir or test file> npm run
 * test:mutate`. A `-- --mutate <globs>` REPLACES the default mutated files (it
 * does not narrow them), so keep its globs inside the same directory, or every
 * mutant comes out NoCoverage. Incremental, so a re-run only re-tests the
 * mutants its changes touch; the incremental file and the sandbox are
 * gitignored.
 *
 * Pinned at 9.6.1 because 10.x instruments with Babel 8 and fails on this
 * repository's Docusaurus Babel 7 config. It runs the unit project, not the
 * workspace, narrowed to one tree or one test file.
 *
 * @type {import('@stryker-mutator/api/core').PartialStrykerOptions}
 */
const STRYKER_CONFIG = {
	testRunner: 'vitest',
	incremental: true,
	// WHY one incremental file per scope: a shared one mixes other trees' results
	// into the report, and parallel runs would race on it.
	incrementalFile: `reports/stryker-${encodeURIComponent(TEST_SCOPE)}.json`,
	reporters: ['clear-text', 'progress'],
	// WHY 60 s, not Stryker's 5 s default: the margin is added to 1.5x a
	// mutant's measured test time, and on a machine loaded by parallel Stryker
	// runs the default ended slow mutants as Timeout, which the score counts as
	// killed. A true non-termination now holds a runner for at least 60 s.
	timeoutMS: 60_000,
	vitest: { configFile: 'stryker/vitest.config.ts' },
	mutate: mutatedFiles(TEST_SCOPE),
	// WHY: build output, coverage output and every other scope's incremental
	// report would be copied into every sandbox, and no test reads them; Stryker
	// reads and writes this scope's incremental file at the root, not in the
	// sandbox.
	ignorePatterns: ['/build', '/.docusaurus', '/coverage', '/reports'],
};

export default STRYKER_CONFIG;

/**
 * @returns {string} MUTATE_TESTS, a plain relative directory or test file (no
 *   `..`, no glob characters) inside one of the unit project's test roots;
 *   throws naming the fix otherwise.
 */
function readTestScope() {
	const testRoots = ['src/lib/', 'src/plugins/', 'scripts/', 'eslint-rules/'];
	const scope = (process.env.MUTATE_TESTS ?? '').replace(/\/+$/, '');
	const isPlain =
		!scope.split('/').includes('..') && !/[*?[\]{},!]/.test(scope);
	const isTestFile = /\.test\.tsx?$/.test(scope);
	const isFunctionTest = functionTestParts(scope) !== null;
	if (
		!isPlain ||
		!testRoots.some((root) => scope.startsWith(root)) ||
		(isTestFile && !isFunctionTest)
	) {
		throw new Error(
			`test:mutate needs MUTATE_TESTS, a directory or one test file <dir>/tests/<name>.test.ts under ${testRoots.join(', ')}, e.g. MUTATE_TESTS=scripts/lib/ci-act npm run test:mutate`,
		);
	}
	return scope;
}

/**
 * @param {string} scope A directory, or one test file
 *   `<dir>/tests/<name>.test.ts`.
 * @returns {string[]}
 */
function mutatedFiles(scope) {
	const testFile = functionTestParts(scope);
	if (testFile !== null) {
		const [, directory, name] = testFile;
		const sources = ['ts', 'tsx', 'mjs', 'js'].map(
			(extension) => `${directory}/${name}.${extension}`,
		);
		if (!sources.some((source) => existsSync(source))) {
			throw new Error(
				`test:mutate: ${scope} has no source file ${directory}/${name}.{ts,tsx,mjs,js} to mutate`,
			);
		}
		return [`${directory}/${name}.{ts,tsx,mjs,js}`];
	}
	const directory = scope;
	return [
		`${directory}/**/*.{ts,tsx,mjs,js}`,
		`!${directory}/**/*.test.{ts,tsx}`,
		`!${directory}/**/tests/**`,
		`!${directory}/**/*.bundle.js`,
	];
}

/**
 * @param {string} scope
 * @returns {RegExpExecArray | null} `[, directory, name]` when the scope is a
 *   test file for one function, `<dir>/tests/<name>.test.ts(x)`.
 */
function functionTestParts(scope) {
	return /^(.*)\/tests\/([^/]+)\.test\.tsx?$/.exec(scope);
}
