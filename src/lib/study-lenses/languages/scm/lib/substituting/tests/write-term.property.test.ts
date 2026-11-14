import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import toTerm from '../to-term.js';
import writeTerm from '../write-term.js';

// WHY a leading v: no keyword, reserved or unsupported, begins with one.
const plainName = fc.stringMatching(/^v[a-z0-9?!-]{0,5}$/);

// WHY no `"` or `\`: a string holding neither is written as it is read.
const plainString = fc
	.stringMatching(/^[a-z0-9 ]{0,6}$/)
	.map((text) => `"${text}"`);

const integer = fc.bigInt().map((n) => n.toString());

/** Source text already in the form write-term gives: single spaces, decimal integers. */
const canonical: fc.Arbitrary<string> = fc.letrec((tie) => ({
	expression: fc.oneof(
		{ depthSize: 'small', withCrossShrink: true },
		plainName,
		integer,
		plainString,
		fc.constantFrom('#t', '#f'),
		tie('combination'),
		tie('quotation'),
	),
	combination: fc
		.tuple(
			plainName,
			fc.array(tie('expression') as fc.Arbitrary<string>, { maxLength: 4 }),
		)
		.map(([head, rest]) => `(${[head, ...rest].join(' ')})`),
	quotation: (tie('datum') as fc.Arbitrary<string>).map((datum) => `'${datum}`),
	datum: fc.oneof(
		{ depthSize: 'small', withCrossShrink: true },
		plainName,
		integer,
		plainString,
		fc
			.array(tie('datum') as fc.Arbitrary<string>, { maxLength: 4 })
			.map((items) => `(${items.join(' ')})`),
	),
})).expression as fc.Arbitrary<string>;

describe.skip('writeTerm — properties', () => {
	it('an expression already written as write-term writes it is written back unchanged', () => {
		fc.assert(
			fc.property(canonical, (source) => {
				const result = toTerm((read(source) as ReadSuccess).datums[0], '$.0');
				if ('message' in result) throw new Error(result.message);
				expect(writeTerm(result, [])).toBe(source);
			}),
		);
	});
});
