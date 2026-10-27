import { describe, expect, it } from 'vitest';

import skim from '../../skimming/skim.js';
import collectLeaves from '../collect-leaves.js';
import pickFreshNames from '../pick-fresh-names.js';

describe('pickFreshNames', () => {
	describe('how many', () => {
		it('count 0 → no names', () => {
			expect(
				pickFreshNames('x', 0, collectLeaves([]), {
					kind: 'copied',
					sexp: skim('(or a b)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual([]);
		});

		it('count -1 → no names', () => {
			expect(
				pickFreshNames('x', -1, collectLeaves([]), {
					kind: 'copied',
					sexp: skim('(or a b)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual([]);
		});

		it('count 1, nothing avoided → the bare stem', () => {
			expect(
				pickFreshNames('x', 1, collectLeaves([]), {
					kind: 'copied',
					sexp: skim('(or a b)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual(['x']);
		});

		it('count 3, nothing avoided → the stem, then 1 and 2', () => {
			expect(
				pickFreshNames('temp', 3, collectLeaves([]), {
					kind: 'copied',
					sexp: skim('(letrec ((a 1)) a)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual(['temp', 'temp1', 'temp2']);
		});
	});

	describe('what is avoided', () => {
		it('the stem in avoid → stem1', () => {
			expect(
				pickFreshNames(
					'x',
					1,
					collectLeaves([
						{ kind: 'copied', sexp: 'x', from: '$.9', flag: null },
					]),
					{
						kind: 'copied',
						sexp: skim('(or a b)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
				),
			).toStrictEqual(['x1']);
		});

		it('the stem a leaf of the form → stem1', () => {
			expect(
				pickFreshNames('x', 1, collectLeaves([]), {
					kind: 'copied',
					sexp: skim('(or x b)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual(['x1']);
		});

		it('a minted leaf of a built form is avoided too', () => {
			expect(
				pickFreshNames('loop', 1, collectLeaves([]), {
					kind: 'built',
					items: [
						{
							kind: 'minted',
							text: 'letrec',
							origin: { from: '$.0', rule: 'do' },
						},
						{
							kind: 'minted',
							text: 'loop',
							origin: { from: '$.0', rule: 'do' },
						},
					],
					origin: { from: '$.0', rule: 'do' },
				}),
			).toStrictEqual(['loop1']);
		});

		it('gaps are filled in order: x and x2 taken → x1, x3', () => {
			expect(
				pickFreshNames(
					'x',
					2,
					collectLeaves([
						{ kind: 'copied', sexp: ['x', 'x2'], from: '$.9', flag: null },
					]),
					{
						kind: 'copied',
						sexp: skim('(or a b)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
				),
			).toStrictEqual(['x1', 'x3']);
		});

		it('avoid and form together: x in avoid, x1 in the form → x2', () => {
			expect(
				pickFreshNames(
					'x',
					1,
					collectLeaves([
						{ kind: 'copied', sexp: 'x', from: '$.9', flag: null },
					]),
					{
						kind: 'copied',
						sexp: skim('(or x1 b)').tree[0] ?? [],
						from: '$.0',
						flag: null,
					},
				),
			).toStrictEqual(['x2']);
		});

		it('a stem spelling an Object.prototype member is free unless written', () => {
			expect(
				pickFreshNames('toString', 1, collectLeaves([]), {
					kind: 'copied',
					sexp: skim('(or a b)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual(['toString']);
		});

		it('avoid is read by own key, even on an ordinary object', () => {
			expect(
				pickFreshNames(
					'constructor',
					1,
					{},
					{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
				),
			).toStrictEqual(['constructor']);
		});

		it('a leaf deep in the form is avoided: (let ((x 1)) y) → x1', () => {
			expect(
				pickFreshNames('x', 1, collectLeaves([]), {
					kind: 'copied',
					sexp: skim('(let ((x 1)) y)').tree[0] ?? [],
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual(['x1']);
		});

		it('a near miss is not a match: x10 written, count 2 → x, x1', () => {
			expect(
				pickFreshNames(
					'x',
					2,
					collectLeaves([
						{ kind: 'copied', sexp: 'x10', from: '$.9', flag: null },
					]),
					{ kind: 'copied', sexp: 'a', from: '$.0', flag: null },
				),
			).toStrictEqual(['x', 'x1']);
		});
	});

	describe('the result', () => {
		it('is frozen', () => {
			expect(
				Object.isFrozen(
					pickFreshNames('x', 2, collectLeaves([]), {
						kind: 'copied',
						sexp: 'a',
						from: '$.0',
						flag: null,
					}),
				),
			).toBe(true);
		});
	});

	describe('breadth: no third throw on a flat input (DOCS: exactly two throws)', () => {
		it('10,000 names with nothing avoided → 10,000 names', () => {
			expect(
				pickFreshNames('x', 10_000, collectLeaves([]), {
					kind: 'copied',
					sexp: 'a',
					from: '$.0',
					flag: null,
				}),
			).toHaveLength(10_000);
		});

		it('x, x1 … x9999 all written → x10000', () => {
			expect(
				pickFreshNames('x', 1, collectLeaves([]), {
					kind: 'copied',
					sexp: Array.from({ length: 10_000 }, (_, index) =>
						index === 0 ? 'x' : `x${index}`,
					),
					from: '$.0',
					flag: null,
				}),
			).toStrictEqual(['x10000']);
		});
	});
});

// WHY an ordinary avoid record here: a null-prototype one would fail toStrictEqual
// on its constructor, and the rule under test is about records the caller built.
describe('pickFreshNames — nothing handed in is frozen or mutated', () => {
	it('an ordinary avoid record is not frozen', () => {
		const avoid: Record<string, true> = { x: true };

		pickFreshNames('x', 1, avoid, {
			kind: 'copied',
			sexp: 'a',
			from: '$.0',
			flag: null,
		});

		expect(Object.isFrozen(avoid)).toBe(false);
	});

	it('the form handed in is not frozen', () => {
		const form = {
			kind: 'copied' as const,
			sexp: ['or', ['f', 'x']],
			from: '$.0',
			flag: null,
		};

		pickFreshNames('x', 1, {}, form);

		expect(Object.isFrozen(form)).toBe(false);
	});

	it("the form's nested sexp branch is not frozen", () => {
		const inner = ['f', 'x'];

		pickFreshNames(
			'x',
			1,
			{},
			{ kind: 'copied', sexp: ['or', inner], from: '$.0', flag: null },
		);

		expect(Object.isFrozen(inner)).toBe(false);
	});
});

describe('pickFreshNames — nothing handed in changes, at any depth', () => {
	it('avoid and the form deep-equal what they were', () => {
		const avoid: Record<string, true> = { x: true };
		const form = {
			kind: 'copied' as const,
			sexp: ['or', ['f', 'x']],
			from: '$.0',
			flag: null,
		};
		const before = structuredClone({ avoid, form });

		pickFreshNames('x', 2, avoid, form);

		expect({ avoid, form }).toStrictEqual(before);
	});

	it("the form's top sexp array is not frozen", () => {
		const sexp = ['or', ['f', 'x']];

		pickFreshNames(
			'x',
			1,
			{},
			{ kind: 'copied', sexp, from: '$.0', flag: null },
		);

		expect(Object.isFrozen(sexp)).toBe(false);
	});
});

describe('pickFreshNames — a built form handed in is not frozen', () => {
	it('a built form is not frozen', () => {
		const form = {
			kind: 'built' as const,
			items: [],
			origin: { from: '$.0', rule: 'do' as const },
		};

		pickFreshNames('loop', 1, {}, form);

		expect(Object.isFrozen(form)).toBe(false);
	});

	it("a built form's items array is not frozen", () => {
		const items = [
			{
				kind: 'minted' as const,
				text: 'loop',
				origin: { from: '$.0', rule: 'do' as const },
			},
		];

		pickFreshNames(
			'loop',
			1,
			{},
			{ kind: 'built', items, origin: { from: '$.0', rule: 'do' } },
		);

		expect(Object.isFrozen(items)).toBe(false);
	});
});
