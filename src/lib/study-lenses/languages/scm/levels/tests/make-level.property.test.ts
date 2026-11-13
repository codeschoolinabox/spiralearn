import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../lib/reading/read.js';
import type { ReadSuccess } from '../../lib/reading/types.js';
import collectDemands from '../collect-demands.js';
import LADDER from '../ladder.js';
import makeLevel from '../make-level.js';

function facts(source: string): ReadSuccess {
	const result = read(source);
	if (!result.ok) {
		throw new Error(`did not read: ${source}`);
	}
	return result;
}

function programs(): fc.Arbitrary<string> {
	const { program } = fc.letrec((tie) => ({
		program: fc
			.array(tie('datum'), { minLength: 1, maxLength: 4 })
			.map((datums) => datums.join(' ')),
		datum: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			tie('atom'),
			tie('list'),
		),
		atom: fc.constantFrom(
			...Object.keys(LADDER).filter((name) => !name.includes(' ')),
			'x',
			'display',
			'42',
			'()',
		),
		list: fc
			.array(tie('datum'), { maxLength: 4 })
			.map((datums) => `(${datums.join(' ')})`),
	}));
	return program.map(String);
}

describe.skip('makeLevel — properties', () => {
	it('the levels nest: every violation one level up is also a violation at the level below', () => {
		fc.assert(
			fc.property(
				programs(),
				fc.constantFrom(
					['l0-arithmetic', 'l1-procedures'] as const,
					['l1-procedures', 'l2-data'] as const,
					['l2-data', 'l3-state'] as const,
					['l3-state', 'l4-streams'] as const,
					['l4-streams', 'l5-metacircular'] as const,
				),
				(source, [lower, upper]) => {
					const below = makeLevel(lower)
						.validate(facts(source))
						.map((violation) => `${violation.feature}@${violation.path}`);

					expect(below).toStrictEqual(
						expect.arrayContaining(
							makeLevel(upper)
								.validate(facts(source))
								.map((violation) => `${violation.feature}@${violation.path}`),
						),
					);
				},
			),
		);
	});

	it('at the highest level, L5 metacircular, the violations are exactly the demands no level admits', () => {
		fc.assert(
			fc.property(programs(), (source) => {
				expect(
					makeLevel('l5-metacircular')
						.validate(facts(source))
						.map((violation) => `${violation.feature}@${violation.path}`),
				).toStrictEqual(
					collectDemands(facts(source))
						.filter((demand) => demand.admittingLevel === null)
						.map((demand) => `${demand.feature}@${demand.path}`),
				);
			}),
		);
	});
});
