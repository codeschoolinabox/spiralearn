import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import substitute from '../substitute.js';
import type SubstitutionValue from '../types/substitution-value.js';
import type Term from '../types/term.js';

// combinations only — no binder — over a few names, so bound and free mix
const { combination } = fc.letrec<{ combination: Term }>((tie) => ({
	combination: fc.oneof(
		{ depthSize: 'small' },
		fc
			.constantFrom('a', 'b', 'c', 'f')
			.map((name): Term => ({ kind: 'name', name, origin: null })),
		fc.bigInt().map(
			(value): Term => ({
				kind: 'value',
				value: { type: 'exact-integer', value },
				origin: null,
			}),
		),
		fc
			.array(tie('combination'), { minLength: 1, maxLength: 4 })
			.map((items): Term => ({ kind: 'form', items, origin: null })),
	),
}));

const bindings = fc
	.subarray(['a', 'b', 'c'])
	.map((names) =>
		Object.assign(
			Object.create(null) as Record<string, SubstitutionValue>,
			Object.fromEntries(
				names.map((name) => [name, { type: 'symbol', name: `${name}!` }]),
			),
		),
	);

/** Every name term a term holds, in a walk of its forms. */
const namesIn = (terms: readonly Term[]): string[] => {
	const found: string[] = [];
	const stack = [...terms];
	while (stack.length > 0) {
		const next = stack.pop() as Term;
		if (next.kind === 'name') found.push(next.name);
		if (next.kind === 'form') stack.push(...next.items);
	}
	return found;
};

describe.skip('substitute — properties', () => {
	it('a lambda whose parameters are every bound name comes back as the same object', () => {
		fc.assert(
			fc.property(combination, bindings, (inner, bound) => {
				const parameters: Term = {
					kind: 'form',
					items: Object.keys(bound).map(
						(name): Term => ({ kind: 'name', name, origin: null }),
					),
					origin: null,
				};
				const lambda: Term = {
					kind: 'form',
					items: [
						{ kind: 'name', name: 'lambda', origin: null },
						parameters,
						inner,
					],
					origin: null,
				};
				expect(substitute([lambda], bound)[0]).toBe(lambda);
			}),
		);
	});

	it('the free names left are exactly the unbound ones, as many as before', () => {
		fc.assert(
			fc.property(
				fc.array(combination, { maxLength: 3 }),
				bindings,
				(body, bound) => {
					const before = namesIn(body).filter(
						(name) => !Object.hasOwn(bound, name),
					);
					const after = namesIn(substitute(body, bound));
					expect(after.toSorted((x, y) => x.localeCompare(y))).toStrictEqual(
						before.toSorted((x, y) => x.localeCompare(y)),
					);
				},
			),
		);
	});

	it('with no bindings every term comes back as the same object', () => {
		fc.assert(
			fc.property(fc.array(combination, { maxLength: 3 }), (body) => {
				const result = substitute(
					body,
					Object.create(null) as Record<string, SubstitutionValue>,
				);
				expect(result).toHaveLength(body.length);
				for (const [index, term] of body.entries())
					expect(result[index]).toBe(term);
			}),
		);
	});
});
