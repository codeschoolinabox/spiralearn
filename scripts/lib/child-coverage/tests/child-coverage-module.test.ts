import { readFileSync } from 'node:fs';
import path from 'node:path';
import v8 from '@vitest/coverage-v8';
import { V8CoverageProvider } from '@vitest/coverage-v8/dist/provider.js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CHILD_COVERAGE_CARRIER from '../child-coverage-carrier.mjs';
import childCoverageModule from '../child-coverage-module.mjs';

// The stock module is replaced: its startCoverage connects a module-wide
// inspector session, which a coverage run of this file has already connected.
vi.mock('@vitest/coverage-v8', () => ({
	default: {
		startCoverage: vi.fn(() => 'stock started'),
		takeCoverage: vi.fn(() => 'stock taken'),
		stopCoverage: vi.fn(() => 'stock stopped'),
		getProvider: vi.fn(() => 'stock provider'),
	},
}));

const FOLDER = '/repo/coverage/.tmp/child-v8';

beforeEach(() => {
	vi.stubEnv('NODE_V8_COVERAGE', 'before');
});

afterEach(() => {
	vi.unstubAllEnvs();
	vi.clearAllMocks();
});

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

	describe('takeCoverage and stopCoverage', () => {
		it('takeCoverage → the stock one’s result', () => {
			expect(childCoverageModule.takeCoverage?.()).toBe('stock taken');
		});

		it('stopCoverage → the stock one’s result', () => {
			expect(childCoverageModule.stopCoverage?.()).toBe('stock stopped');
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
			expect(
				readFileSync(
					path.join(__dirname, '..', 'child-coverage-module.mjs'),
					'utf8',
				),
			).not.toMatch(/^import[^;]*create-child-coverage-provider/m);
		});

		it('two calls → two providers', async () => {
			expect(await childCoverageModule.getProvider()).not.toBe(
				await childCoverageModule.getProvider(),
			);
		});
	});
});
