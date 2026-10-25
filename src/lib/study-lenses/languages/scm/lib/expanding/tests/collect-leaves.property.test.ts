import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';

describe.skip('collectLeaves — properties', () => {
	it('every leaf of a skimmed form is an own key, and every own key is a leaf', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.oneof(
						fc.constantFrom(
							'λ',
							'café',
							'toString',
							'#t',
							String.raw`"a\nb"`,
							'.',
						),
						fc.stringMatching(/^[a-z][a-z0-9?!*-]{0,5}$/),
					),
					{ minLength: 1, maxLength: 5 },
				),
				fc.array(fc.stringMatching(/^[a-zλé][a-z0-9]{0,4}$/), { maxLength: 5 }),
				(shallow, deep) => {
					const nested = deep.map((name) => `(${name})`).join(' ');

					expect(
						new Set(
							Object.keys(
								collectLeaves([
									{
										kind: 'copied',
										sexp:
											skim(`(${shallow.join(' ')} (${nested}))`).tree[0] ?? [],
										from: '$.0',
										flag: null,
									},
								]),
							),
						),
					).toStrictEqual(new Set([...shallow, ...deep]));
				},
			),
		);
	});
});
