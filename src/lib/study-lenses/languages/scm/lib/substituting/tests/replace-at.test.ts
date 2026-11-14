import { describe, expect, it } from 'vitest';

import replaceAt from '../replace-at.js';
import type Term from '../types/term.js';

const one: Term = {
	kind: 'value',
	value: { type: 'exact-integer', value: 1n },
	origin: null,
};

describe('replaceAt', () => {
	describe('zero — the empty path', () => {
		it('[] → the replacement itself', () => {
			const expression: Term = { kind: 'name', name: 'x', origin: '$.0' };
			expect(replaceAt(expression, [], one)).toBe(one);
		});
	});

	describe('one — an item of a form', () => {
		it('[1] → that item replaced', () => {
			const expression: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'f', origin: '$.0.0' },
					{ kind: 'name', name: 'x', origin: '$.0.1.0' },
				],
				origin: '$.0',
			};
			expect(replaceAt(expression, [1], one)).toStrictEqual({
				kind: 'form',
				items: [{ kind: 'name', name: 'f', origin: '$.0.0' }, one],
				origin: '$.0',
			});
		});

		it('an item off the path is the same object', () => {
			const operator: Term = { kind: 'name', name: 'f', origin: '$.0.0' };
			const expression: Term = {
				kind: 'form',
				items: [operator, { kind: 'name', name: 'x', origin: null }],
				origin: '$.0',
			};
			expect(
				(replaceAt(expression, [1], one) as { items: readonly Term[] })
					.items[0],
			).toBe(operator);
		});

		it('the form on the path is a new object', () => {
			const expression: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'x', origin: null }],
				origin: null,
			};
			expect(replaceAt(expression, [0], one)).not.toBe(expression);
		});
	});

	describe('many — a nested path', () => {
		it('[1, 2] → the item two levels down replaced', () => {
			const expression: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'g', origin: null },
					{
						kind: 'form',
						items: [
							{ kind: 'name', name: '+', origin: null },
							{ kind: 'name', name: 'a', origin: null },
							{ kind: 'name', name: 'b', origin: null },
						],
						origin: '$.0.1',
					},
				],
				origin: '$.0',
			};
			expect(replaceAt(expression, [1, 2], one)).toStrictEqual({
				kind: 'form',
				items: [
					{ kind: 'name', name: 'g', origin: null },
					{
						kind: 'form',
						items: [
							{ kind: 'name', name: '+', origin: null },
							{ kind: 'name', name: 'a', origin: null },
							one,
						],
						origin: '$.0.1',
					},
				],
				origin: '$.0',
			});
		});

		it('a sibling sub-tree off the path is the same object', () => {
			const sibling: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'h', origin: null }],
				origin: null,
			};
			const expression: Term = {
				kind: 'form',
				items: [
					sibling,
					{
						kind: 'form',
						items: [{ kind: 'name', name: 'x', origin: null }],
						origin: null,
					},
				],
				origin: null,
			};
			expect(
				(replaceAt(expression, [1, 0], one) as { items: readonly Term[] })
					.items[0],
			).toBe(sibling);
		});
	});

	describe('boundaries — what is kept and left alone', () => {
		it('each rebuilt form keeps its origin', () => {
			const expression: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'x', origin: null }],
				origin: '$.3',
			};
			expect(replaceAt(expression, [0], one)).toHaveProperty('origin', '$.3');
		});

		it('the expression passed in is not changed', () => {
			const expression: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'x', origin: null }],
				origin: null,
			};
			replaceAt(expression, [0], one);
			expect(expression).toStrictEqual({
				kind: 'form',
				items: [{ kind: 'name', name: 'x', origin: null }],
				origin: null,
			});
		});

		it('a path ten thousand deep does not overflow the stack', () => {
			const deep = JSON.parse(
				`${'{"kind":"form","origin":null,"items":['.repeat(10_000)}{"kind":"name","name":"x","origin":null}${']}'.repeat(10_000)}`,
			) as Term;
			expect(() =>
				replaceAt(
					deep,
					Array.from({ length: 10_000 }, () => 0),
					one,
				),
			).not.toThrow();
		});

		it('the last item can be replaced', () => {
			const expression: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'a', origin: null },
					{ kind: 'name', name: 'b', origin: null },
				],
				origin: null,
			};
			expect(
				(replaceAt(expression, [1], one) as { items: readonly Term[] })
					.items[1],
			).toBe(one);
		});

		it('every rebuilt form and its items are frozen', () => {
			const inner: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'x', origin: null }],
				origin: null,
			};
			const expression: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'f', origin: null }, inner],
				origin: null,
			};
			const result = replaceAt(expression, [1, 0], one) as {
				items: readonly Term[];
			};
			const rebuilt = result.items[1] as { items: readonly Term[] };
			expect(Object.isFrozen(result)).toBe(true);
			expect(Object.isFrozen(result.items)).toBe(true);
			expect(Object.isFrozen(rebuilt)).toBe(true);
			expect(Object.isFrozen(rebuilt.items)).toBe(true);
		});

		it('the replacement and the terms off the path are not frozen', () => {
			const operator: Term = { kind: 'name', name: 'f', origin: null };
			const replacement: Term = { kind: 'name', name: 'y', origin: null };
			const expression: Term = {
				kind: 'form',
				items: [operator, { kind: 'name', name: 'x', origin: null }],
				origin: null,
			};
			replaceAt(expression, [1], replacement);
			expect(Object.isFrozen(operator)).toBe(false);
			expect(Object.isFrozen(replacement)).toBe(false);
			expect(Object.isFrozen(expression)).toBe(false);
			expect(Object.isFrozen(expression.items)).toBe(false);
		});
	});

	describe('exceptions — a path that leads nowhere', () => {
		it.each([
			['one past the end', [2]],
			['negative', [-1]],
			['not an integer', [0.5]],
		])('an index %s → RangeError', (_label, path) => {
			const expression: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'a', origin: null },
					{ kind: 'name', name: 'b', origin: null },
				],
				origin: null,
			};
			expect(() => replaceAt(expression, path, one)).toThrow(RangeError);
		});

		it('an index one past the end two levels down → RangeError', () => {
			const expression: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'g', origin: null },
					{
						kind: 'form',
						items: [
							{ kind: 'name', name: '+', origin: null },
							{ kind: 'name', name: 'a', origin: null },
							{ kind: 'name', name: 'b', origin: null },
						],
						origin: null,
					},
				],
				origin: null,
			};
			expect(() => replaceAt(expression, [1, 3], one)).toThrow(RangeError);
		});

		it('a step into a name → RangeError', () => {
			const expression: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'a', origin: null }],
				origin: null,
			};
			expect(() => replaceAt(expression, [0, 0], one)).toThrow(RangeError);
		});

		it('a step into a value → RangeError', () => {
			expect(() => replaceAt(one, [0], one)).toThrow(RangeError);
		});

		it('the error holds the path', () => {
			const expression: Term = { kind: 'form', items: [], origin: null };
			expect(() => replaceAt(expression, [4, 1], one)).toThrow('[4, 1]');
		});
	});
});
