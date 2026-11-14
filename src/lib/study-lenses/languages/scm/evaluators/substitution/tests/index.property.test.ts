import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../../lib/reading/read.js';
import type { ReadSuccess } from '../../../lib/reading/types.js';
import substitution from '../index.js';

// WHY the cast: '5' reads.
const READ = read('5') as ReadSuccess;

const answerOf = (seconds: unknown, steps: unknown) =>
	substitution.main({
		source: '5',
		read: READ,
		// WHY the casts: bounds of every shape are the case under test.
		seconds: seconds as number,
		steps: steps as number,
	});

describe.skip('substitution.main — properties', () => {
	it('any finite positive seconds and positive whole steps → a handle echoing them', () => {
		fc.assert(
			fc.property(
				fc.double({ min: Number.MIN_VALUE, max: 1e9, noNaN: true }),
				fc.integer({ min: 1, max: Number.MAX_SAFE_INTEGER }),
				(seconds, steps) => {
					const answer = answerOf(seconds, steps);
					expect(answer).toMatchObject({ seconds, steps });
					expect('refused' in answer).toBe(false);
				},
			),
		);
	});

	it('any steps that is not a positive whole number → refused, whatever the seconds', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					fc.integer({ max: 0 }),
					fc
						.double({ noNaN: false })
						.filter((x) => !Number.isInteger(x) || x <= 0),
					fc.string(),
					fc.constant(null),
				),
				(steps) => {
					expect(answerOf(1, steps)).toStrictEqual({
						refused: true,
						reason: 'steps must be a positive whole number',
					});
				},
			),
		);
	});

	it('any seconds that is not a finite positive number → refused before steps is read', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					fc.double({ max: 0 }),
					fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY),
					fc.string(),
					fc.constant(null),
				),
				(seconds) => {
					expect(answerOf(seconds, 0)).toStrictEqual({
						refused: true,
						reason: 'seconds must be a positive finite number',
					});
				},
			),
		);
	});
});
