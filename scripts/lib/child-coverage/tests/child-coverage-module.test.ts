import { spawnSync } from 'node:child_process';
import {
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import v8 from '@vitest/coverage-v8';
import { V8CoverageProvider } from '@vitest/coverage-v8/dist/provider.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CHILD_COVERAGE_CARRIER from '../child-coverage-carrier.mjs';
import childCoverageModule from '../child-coverage-module.mjs';

// Spies, never a vi.mock of the package: once a coverage run's workers load
// this module, a mocked `@vitest/coverage-v8` leaks into the worker's own
// coverage collection (measured: `processCov.result is not iterable`). The
// stock startCoverage is always replaced: it connects a module-wide inspector
// session, which a coverage run of this file has already connected.
beforeEach(() => {
	vi.stubEnv('NODE_V8_COVERAGE', 'before');
	vi.spyOn(v8, 'startCoverage').mockImplementation(() => 'stock started');
	vi.spyOn(v8, 'getProvider');
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
});

const FOLDER = '/repo/coverage/.tmp/child-v8';

const MODULE_PATH = path.join(__dirname, '..', 'child-coverage-module.mjs');
const NODE_MODULES = path.join(
	__dirname,
	'..',
	'..',
	'..',
	'..',
	'node_modules',
);

// One statement per line, as in the provider's tests: line 3 runs only for an
// argument above 1.
const CHILD_SOURCE = [
	'const n = Number(process.argv[2]);',
	'if (n > 1) {',
	"\tconsole.log('big');",
	'}',
	'',
].join('\n');

/**
 * A throwaway single-config project whose one test spawns `node child.mjs 2`,
 * run under a coverage run that names this module — the plain path, with no
 * workspace, on which a provider named `v8` made the workers load the stock
 * module (measured). Returns the run's lcov text.
 */
function runCoverageOverSpawningFixture(root: string): string {
	writeFileSync(path.join(root, 'child.mjs'), CHILD_SOURCE);
	writeFileSync(
		path.join(root, 'spawns.test.mjs'),
		[
			"import { spawnSync } from 'node:child_process';",
			"import { expect, it } from 'vitest';",
			"it('spawns', () => {",
			"\texpect(spawnSync(process.execPath, ['child.mjs', '2'], { cwd: import.meta.dirname }).status).toBe(0);",
			'});',
			'',
		].join('\n'),
	);
	writeFileSync(
		path.join(root, 'vitest.config.mjs'),
		[
			'export default {',
			"\ttest: { include: ['spawns.test.mjs'],",
			`\t\tcoverage: { provider: 'custom', customProviderModule: ${JSON.stringify(MODULE_PATH)} } },`,
			'};',
			'',
		].join('\n'),
	);
	symlinkSync(NODE_MODULES, path.join(root, 'node_modules'));
	const environment = Object.fromEntries(
		Object.entries(process.env).filter(
			([name]) =>
				!name.startsWith('VITEST') &&
				name !== 'NODE_V8_COVERAGE' &&
				name !== CHILD_COVERAGE_CARRIER,
		),
	);
	const run = spawnSync(
		process.execPath,
		[
			path.join(NODE_MODULES, 'vitest', 'vitest.mjs'),
			'run',
			'--root',
			root,
			'--coverage',
			'--coverage.include=child.mjs',
			'--coverage.reporter=lcovonly',
		],
		{
			cwd: root,
			env: { ...environment, CI: 'true' },
			encoding: 'utf8',
			timeout: 50_000,
			killSignal: 'SIGKILL',
		},
	);
	// A failed nested run writes no lcov (reportOnFailure is off): name why.
	if (run.status !== 0) {
		throw new Error(
			`the nested coverage run exited ${String(run.status)}:\n${run.stdout}\n${run.stderr}`,
		);
	}
	return readFileSync(path.join(root, 'coverage', 'lcov.info'), 'utf8');
}

describe.skip('childCoverageModule', () => {
	describe('startCoverage', () => {
		describe('zero', () => {
			it('no carrier → NODE_V8_COVERAGE left as it was', () => {
				vi.stubEnv(CHILD_COVERAGE_CARRIER, '');
				childCoverageModule.startCoverage?.();
				expect(process.env.NODE_V8_COVERAGE).toBe('before');
			});

			it('no carrier → the stock startCoverage still runs', () => {
				vi.stubEnv(CHILD_COVERAGE_CARRIER, '');
				childCoverageModule.startCoverage?.();
				expect(v8.startCoverage).toHaveBeenCalledTimes(1);
			});
		});

		describe('one', () => {
			it('the carrier → NODE_V8_COVERAGE set to its folder', () => {
				vi.stubEnv(CHILD_COVERAGE_CARRIER, FOLDER);
				childCoverageModule.startCoverage?.();
				expect(process.env.NODE_V8_COVERAGE).toBe(FOLDER);
			});

			it('the carrier → the stock startCoverage runs once', () => {
				vi.stubEnv(CHILD_COVERAGE_CARRIER, FOLDER);
				childCoverageModule.startCoverage?.();
				expect(v8.startCoverage).toHaveBeenCalledTimes(1);
			});

			it('returns what the stock startCoverage returns', () => {
				vi.stubEnv(CHILD_COVERAGE_CARRIER, FOLDER);
				expect(childCoverageModule.startCoverage?.()).toBe('stock started');
			});

			it('the carrier is forwarded before the stock startCoverage runs', () => {
				vi.stubEnv(CHILD_COVERAGE_CARRIER, FOLDER);
				vi.mocked(v8.startCoverage).mockImplementationOnce(
					() => process.env.NODE_V8_COVERAGE,
				);
				expect(childCoverageModule.startCoverage?.()).toBe(FOLDER);
			});
		});
	});

	// Identity, never a call: the real stopCoverage would disconnect this
	// worker's own coverage session.
	describe('takeCoverage and stopCoverage', () => {
		it('takeCoverage → the stock one itself', () => {
			expect(childCoverageModule.takeCoverage).toBe(v8.takeCoverage);
		});

		it('stopCoverage → the stock one itself', () => {
			expect(childCoverageModule.stopCoverage).toBe(v8.stopCoverage);
		});
	});

	describe('getProvider', () => {
		it('resolves to a V8CoverageProvider', async () => {
			expect(await childCoverageModule.getProvider()).toBeInstanceOf(
				V8CoverageProvider,
			);
		});

		it('resolves to the child provider, its own generateCoverage set', async () => {
			expect(
				Object.hasOwn(
					await childCoverageModule.getProvider(),
					'generateCoverage',
				),
			).toBe(true);
		});

		it('never asks the stock module for a provider', async () => {
			await childCoverageModule.getProvider();
			expect(v8.getProvider).not.toHaveBeenCalled();
		});

		// A source-form guard: every coverage run executes this module's top
		// level in every worker, so the factory must stay out of its static
		// imports — a load-order fact no call to the module can observe.
		it('the module has no static import of the provider’s factory', () => {
			expect(readFileSync(MODULE_PATH, 'utf8')).not.toMatch(
				/^import[^;]*create-child-coverage-provider/m,
			);
		});

		it('two calls → two providers', async () => {
			expect(await childCoverageModule.getProvider()).not.toBe(
				await childCoverageModule.getProvider(),
			);
		});
	});

	// End to end, through a real nested vitest coverage run: the one check
	// that the workers load this module and its children's lines are counted.
	describe('end to end', () => {
		let root: string;

		beforeEach(() => {
			root = realpathSync(
				mkdtempSync(path.join(tmpdir(), 'child-module-e2e-')),
			);
		});

		afterEach(() => {
			rmSync(root, { recursive: true, force: true });
		});

		it('a single-config coverage run naming this module → the spawned child’s branch line counted once', () => {
			expect(runCoverageOverSpawningFixture(root)).toMatch(/^DA:3,1$/m);
		}, 60_000);
	});
});
