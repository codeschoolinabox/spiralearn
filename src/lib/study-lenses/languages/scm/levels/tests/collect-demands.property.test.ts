import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../lib/reading/read.js';
import type { ReadSuccess } from '../../lib/reading/types.js';
import collectDemands from '../collect-demands.js';
import LADDER from '../ladder.js';

function facts(source: string): ReadSuccess {
	const result = read(source);
	if (!result.ok) {
		throw new Error(`did not read: ${source}`);
	}
	return result;
}

describe.skip('collectDemands — properties', () => {
	it('never throws, and anchors every demand at a datum the read has a span for', () => {
		const { program } = fc.letrec((tie) => ({
			program: fc
				.array(tie('datum'), { minLength: 1, maxLength: 4 })
				.map((datums) => datums.join(' ')),
			datum: fc.oneof(
				{ depthSize: 'small', withCrossShrink: true },
				tie('atom'),
				tie('list'),
				tie('quoted'),
			),
			atom: fc.constantFrom(
				...Object.keys(LADDER).filter((name) => !name.includes(' ')),
				'x',
				'y',
				'display',
				'42',
				'"s"',
				'#t',
				'()',
			),
			list: fc
				.array(tie('datum'), { maxLength: 4 })
				.map((datums) => `(${datums.join(' ')})`),
			quoted: tie('datum').map((datum) => `'${String(datum)}`),
		}));

		fc.assert(
			fc.property(program, (source) => {
				const result = facts(source);

				expect(
					collectDemands(result).every((demand) =>
						Object.hasOwn(result.byPath, demand.path),
					),
				).toBe(true);
			}),
		);
	});

	it('a quoted datum demands quote and nothing else', () => {
		fc.assert(
			fc.property(
				fc
					.array(
						fc.constantFrom(
							...Object.keys(LADDER).filter((name) => !name.includes(' ')),
							'x',
							'(set! x 1)',
							'(lambda args 1 2)',
						),
						{ maxLength: 5 },
					)
					.map((parts) => `(quote (${parts.join(' ')}))`),
				(source) => {
					expect(collectDemands(facts(source))).toStrictEqual([
						{ feature: 'quote', path: '$.0.0', admittingLevel: 'l2-data' },
					]);
				},
			),
		);
	});

	it('a primitive bound as a parameter is an own name: only lambda is demanded', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					...Object.entries(LADDER)
						.filter(([, rung]) => rung?.kind === 'primitive')
						.map(([name]) => name),
				),
				(name) => {
					expect(
						collectDemands(facts(`(lambda (${name}) (${name} ${name}))`)).map(
							(demand) => demand.feature,
						),
					).toStrictEqual(['lambda']);
				},
			),
		);
	});

	it('a keyword bound as a parameter is still a demand where it heads a form', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(
					...Object.entries(LADDER)
						.filter(([, rung]) => rung?.kind === 'keyword')
						.map(([name]) => name),
				),
				(name) => {
					expect(
						collectDemands(facts(`(lambda (${name}) (${name}))`)).map(
							(demand) => ({ feature: demand.feature, path: demand.path }),
						),
					).toContainEqual({ feature: name, path: '$.0.1.1.0.0' });
				},
			),
		);
	});
});
