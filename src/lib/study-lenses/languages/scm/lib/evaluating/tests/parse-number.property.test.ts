import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import parseNumber from '../parse-number.js';

describe.skip('parseNumber — properties', () => {
	it('an integer lexeme round-trips to its bigint', () => {
		fc.assert(
			fc.property(fc.bigInt(), (n) => {
				expect(parseNumber({ k: 'integer', l: n.toString() }).value).toBe(n);
			}),
		);
	});

	it('an integer lexeme with leading zeros has the same value', () => {
		fc.assert(
			fc.property(fc.bigInt({ min: 0n }), fc.nat({ max: 5 }), (n, zeros) => {
				expect(
					parseNumber({ k: 'integer', l: '0'.repeat(zeros) + n.toString() })
						.value,
				).toBe(n);
			}),
		);
	});

	it('a finite double written in exponent form round-trips', () => {
		fc.assert(
			fc.property(
				fc
					.double({ noNaN: true, noDefaultInfinity: true })
					.map(
						(x) => [x, Object.is(x, -0) ? '-0e+0' : x.toExponential()] as const,
					),
				([x, lexeme]) => {
					expect(
						Object.is(parseNumber({ k: 'decimal', l: lexeme }).value, x),
					).toBe(true);
				},
			),
		);
	});

	it('a decimal atom is inexact even where its value is whole', () => {
		fc.assert(
			fc.property(fc.bigInt({ min: -(10n ** 15n), max: 10n ** 15n }), (n) => {
				expect(parseNumber({ k: 'decimal', l: `${n.toString()}.` }).type).toBe(
					'inexact-real',
				);
			}),
		);
	});
});
