import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import CHILD_COVERAGE_CARRIER from '../child-coverage-carrier.mjs';
import pickChildCoverageEnvironment from '../pick-child-coverage-environment.mjs';

describe.skip('pickChildCoverageEnvironment', () => {
	it('any environment without the carrier → {}', () => {
		fc.assert(
			fc.property(
				fc.dictionary(
					fc.string().filter((name) => name !== CHILD_COVERAGE_CARRIER),
					fc.string(),
				),
				(environment) => {
					expect(pickChildCoverageEnvironment(environment)).toEqual({});
				},
			),
		);
	});

	it('any non-empty carrier, whatever else is set → NODE_V8_COVERAGE alone, its value', () => {
		fc.assert(
			fc.property(
				fc.dictionary(fc.string(), fc.string()),
				fc.string({ minLength: 1 }),
				(others, folder) => {
					expect(
						pickChildCoverageEnvironment({
							...others,
							[CHILD_COVERAGE_CARRIER]: folder,
						}),
					).toEqual({ NODE_V8_COVERAGE: folder });
				},
			),
		);
	});
});
