import { describe, expect, it } from 'vitest';

import resolveOptions from '../resolve-options.js';

describe('resolveOptions — the one validation boundary', () => {
	it('empty options yields the unfiltered shape', () => {
		const resolved = resolveOptions({});
		expect(resolved.data).toEqual({
			scopes: true,
			value: true,
			logs: true,
			dt: true,
		});
	});

	describe('the defaults', () => {
		it('a resolve kind defaults on', () => {
			expect(resolveOptions({}).resolve.kinds.variable).toBe(true);
		});

		it('a scope lifecycle gate defaults on', () => {
			expect(resolveOptions({}).scopes.script.create).toBe(true);
		});

		it('errors defaults on', () => {
			expect(resolveOptions({}).errors).toBe(true);
		});

		it('range defaults to null', () => {
			expect(resolveOptions({}).range).toBeNull();
		});

		it('an absent filter resolves to mode none', () => {
			expect(resolveOptions({}).expression.variables.filter).toEqual({
				mode: 'none',
				names: [],
			});
		});

		it('the resolved form is deeply frozen', () => {
			expect(Object.isFrozen(resolveOptions({}).statements.while)).toBe(true);
		});
	});

	it('boolean layer shorthand expands recursively', () => {
		const resolved = resolveOptions({ statements: false });
		expect(resolved.statements.while).toEqual({
			test: false,
			iteration: false,
		});
	});

	it('shorthand and explicit forms resolve identically', () => {
		expect(resolveOptions({ expression: { literals: true } })).toEqual(
			resolveOptions({
				expression: {
					literals: {
						string: true,
						number: true,
						bigint: true,
						boolean: true,
						null: true,
						undefined: true,
						regex: true,
						array: true,
						object: true,
					},
				},
			}),
		);
	});

	it('an unknown key refuses at any level', () => {
		expect(() =>
			resolveOptions({
				statements: { whlie: true } as never,
			}),
		).toThrow(/unknown/i);
	});

	it('both lists on one filter refuse', () => {
		expect(() =>
			resolveOptions({
				expression: {
					variables: { filter: { include: ['a'], exclude: ['b'] } },
				},
			}),
		).toThrow(/mutually exclusive/i);
	});

	it('an empty include list filters nothing; empty + exclude is legal', () => {
		const resolved = resolveOptions({
			expression: {
				variables: { filter: { include: [], exclude: ['secret'] } },
			},
		});
		expect(resolved.expression.variables.filter).toEqual({
			mode: 'exclude',
			names: ['secret'],
		});
	});

	it('duplicate names in a list refuse', () => {
		expect(() =>
			resolveOptions({
				expression: { variables: { filter: { include: ['a', 'a'] } } },
			}),
		).toThrow(/unique/i);
	});

	it('template evaluation without begin refuses (the co-gate)', () => {
		expect(() =>
			resolveOptions({
				expression: { templates: { begin: false, evaluation: true } },
			}),
		).toThrow(/begin/i);
	});

	it('data.value off with resolve on refuses (a value-less resolve is content-free)', () => {
		expect(() =>
			resolveOptions({ resolve: true, data: { value: false } }),
		).toThrow(/value/i);
	});

	it('expression off with dependent resolves refuses', () => {
		expect(() =>
			resolveOptions({ expression: false, resolve: { dependent: true } }),
		).toThrow(/dependent/i);
	});

	it('data.value off refuses even when resolve is left to default', () => {
		expect(() => resolveOptions({ data: { value: false } })).toThrow(/value/i);
	});

	it('template end without begin refuses (the co-gate covers both sub-events)', () => {
		expect(() =>
			resolveOptions({
				expression: {
					templates: { begin: false, evaluation: false, end: true },
				},
			}),
		).toThrow(/begin/i);
	});

	it('data.value off refuses while a widened resolve leg is on', () => {
		expect(() =>
			resolveOptions({ resolve: { kinds: false }, data: { value: false } }),
		).toThrow(/value/i);
	});

	it('an unknown key refuses at a deeper level', () => {
		expect(() =>
			resolveOptions({ scopes: { script: { craete: true } } } as never),
		).toThrow(/unknown/i);
	});

	it('a wrong-typed layer refuses rather than coercing', () => {
		expect(() => resolveOptions({ statements: 'yes' } as never)).toThrow(
			/expected object/i,
		);
	});
});
