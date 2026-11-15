import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import makeClosure from '../make-closure.js';
import type LocatedDatum from '../types/located-datum.js';

describe.skip('makeClosure — properties', () => {
	it('every field is the argument of its name', () => {
		fc.assert(
			fc.property(
				fc.nat(),
				fc.option(fc.string(), { nil: null }),
				fc.array(fc.string(), { maxLength: 5 }),
				fc.array(fc.string({ minLength: 1 }), { minLength: 1, maxLength: 4 }),
				fc.nat(),
				fc.string(),
				(id, name, parameters, symbols, frameId, origin) => {
					const body = symbols.map(
						(l, index): LocatedDatum => ({
							datum: { k: 'symbol', l },
							path: `$.0.${index}`,
						}),
					) as [LocatedDatum, ...LocatedDatum[]];
					expect(
						makeClosure(id, name, parameters, body, frameId, origin),
					).toStrictEqual({
						type: 'closure',
						id,
						name,
						parameters,
						body,
						frameId,
						origin,
					});
				},
			),
		);
	});

	it('the closure and both its arrays are frozen', () => {
		fc.assert(
			fc.property(fc.array(fc.string(), { maxLength: 5 }), (parameters) => {
				const closure = makeClosure(
					0,
					null,
					parameters,
					[{ datum: { k: 'integer', l: '1' }, path: '$.0' }],
					0,
					'$.0',
				);
				expect(
					[closure, closure.parameters, closure.body].every((part) =>
						Object.isFrozen(part),
					),
				).toBe(true);
			}),
		);
	});
});
