import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import isPrimitiveName from '../is-primitive-name.js';

describe.skip('isPrimitiveName — properties', () => {
	it('a name holding a character no primitive has is never primitive', () => {
		fc.assert(
			fc.property(
				fc.string(),
				fc.constantFrom('A', 'Z', '_', '$', ' ', '1', 'é', 'λ'),
				fc.string(),
				(before, odd, after) => {
					expect(isPrimitiveName(before + odd + after)).toBe(false);
				},
			),
		);
	});

	it('a name longer than any primitive is never primitive', () => {
		fc.assert(
			fc.property(fc.string({ minLength: 10 }), (name) => {
				expect(isPrimitiveName(name)).toBe(false);
			}),
		);
	});
});
