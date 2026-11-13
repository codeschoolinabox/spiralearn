import { describe, expect, it } from 'vitest';
import CHILD_COVERAGE_CARRIER from '../child-coverage-carrier.mjs';
import pickChildCoverageEnvironment from '../pick-child-coverage-environment.mjs';

const FOLDER = '/repo/coverage/scripts/x/.tmp/child-v8';

describe('pickChildCoverageEnvironment', () => {
	describe('zero', () => {
		it('an empty environment → {}', () => {
			expect(pickChildCoverageEnvironment({})).toEqual({});
		});

		it('no carrier, other variables → {}', () => {
			expect(
				pickChildCoverageEnvironment({ PATH: '/bin', HOME: '/h' }),
			).toEqual({});
		});

		it('an empty carrier → {}', () => {
			expect(
				pickChildCoverageEnvironment({ [CHILD_COVERAGE_CARRIER]: '' }),
			).toEqual({});
		});

		it('a carrier that is undefined → {}', () => {
			expect(
				pickChildCoverageEnvironment({ [CHILD_COVERAGE_CARRIER]: undefined }),
			).toEqual({});
		});

		it('a carrier that is undefined → no NODE_V8_COVERAGE key at all', () => {
			expect(
				Object.keys(
					pickChildCoverageEnvironment({ [CHILD_COVERAGE_CARRIER]: undefined }),
				),
			).toEqual([]);
		});

		it('a NODE_V8_COVERAGE but no carrier → {}', () => {
			expect(
				pickChildCoverageEnvironment({ NODE_V8_COVERAGE: '/elsewhere' }),
			).toEqual({});
		});
	});

	describe('one', () => {
		it('the carrier → NODE_V8_COVERAGE set to its folder', () => {
			expect(
				pickChildCoverageEnvironment({ [CHILD_COVERAGE_CARRIER]: FOLDER }),
			).toEqual({ NODE_V8_COVERAGE: FOLDER });
		});

		it('the carrier beside other variables → only NODE_V8_COVERAGE', () => {
			expect(
				pickChildCoverageEnvironment({
					PATH: '/bin',
					[CHILD_COVERAGE_CARRIER]: FOLDER,
				}),
			).toEqual({ NODE_V8_COVERAGE: FOLDER });
		});

		it('the carrier over an earlier NODE_V8_COVERAGE → the carrier wins', () => {
			expect(
				pickChildCoverageEnvironment({
					NODE_V8_COVERAGE: '/elsewhere',
					[CHILD_COVERAGE_CARRIER]: FOLDER,
				}),
			).toEqual({ NODE_V8_COVERAGE: FOLDER });
		});
	});

	describe('interface', () => {
		it('the carrier is named CHILD_V8_COVERAGE_DIR', () => {
			expect(CHILD_COVERAGE_CARRIER).toBe('CHILD_V8_COVERAGE_DIR');
		});

		it('the result is frozen', () => {
			expect(
				Object.isFrozen(
					pickChildCoverageEnvironment({ [CHILD_COVERAGE_CARRIER]: FOLDER }),
				),
			).toBe(true);
		});

		it('the empty result is frozen', () => {
			expect(Object.isFrozen(pickChildCoverageEnvironment({}))).toBe(true);
		});

		it('the environment given is not written', () => {
			const environment = Object.freeze({ [CHILD_COVERAGE_CARRIER]: FOLDER });
			expect(() => pickChildCoverageEnvironment(environment)).not.toThrow();
		});
	});
});
