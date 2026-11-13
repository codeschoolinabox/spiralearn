import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import replaceAt from '../replace-at.js';
import type Term from '../types/term.js';

const nameTerm = () =>
	fc
		.string({ minLength: 1, maxLength: 4 })
		.map((name): Term => ({ kind: 'name', name, origin: null }));

const flatForm = () =>
	fc
		.array(nameTerm(), { minLength: 1, maxLength: 8 })
		.chain((items) =>
			fc.tuple(
				fc.constant<Term>({ kind: 'form', items, origin: null }),
				fc.nat({ max: items.length - 1 }),
			),
		);

const marker: Term = {
	kind: 'value',
	value: { type: 'boolean', value: true },
	origin: null,
};

// WHY JSON: a chain of nested forms written as text needs no loop to build.
const chainOfDepth = (depth: number, bottom: Term): Term =>
	JSON.parse(
		`${'{"kind":"form","origin":null,"items":['.repeat(depth)}${JSON.stringify(bottom)}${']}'.repeat(depth)}`,
	) as Term;

describe.skip('replaceAt — properties', () => {
	it('the item at the index is the replacement', () => {
		fc.assert(
			fc.property(flatForm(), ([expression, index]) => {
				expect(
					(replaceAt(expression, [index], marker) as { items: readonly Term[] })
						.items[index],
				).toBe(marker);
			}),
		);
	});

	it('the form keeps its number of items', () => {
		fc.assert(
			fc.property(flatForm(), ([expression, index]) => {
				expect(
					(replaceAt(expression, [index], marker) as { items: readonly Term[] })
						.items,
				).toHaveLength((expression as { items: readonly Term[] }).items.length);
			}),
		);
	});

	it('replacing an item by itself gives an equal expression', () => {
		fc.assert(
			fc.property(flatForm(), ([expression, index]) => {
				expect(
					replaceAt(
						expression,
						[index],
						(expression as { items: readonly Term[] }).items[index],
					),
				).toStrictEqual(expression);
			}),
		);
	});

	it('a path of zeros reaches the bottom of a chain of any depth', () => {
		fc.assert(
			fc.property(fc.integer({ min: 1, max: 1000 }), (depth) => {
				expect(
					replaceAt(
						chainOfDepth(depth, { kind: 'name', name: 'x', origin: null }),
						Array.from({ length: depth }, () => 0),
						marker,
					),
				).toStrictEqual(chainOfDepth(depth, marker));
			}),
			{ numRuns: 20 },
		);
	});
});
