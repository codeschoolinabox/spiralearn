import { describe, expect, it } from 'vitest';

import resolveOptions from '../resolve-options.js';
import type SubstitutionOptions from '../types/substitution-options.js';

const ALL_RULES_ON = {
	primitive: true,
	compound: true,
	apply: true,
	name: true,
	lambda: true,
	quote: true,
	if: true,
	cond: true,
	and: true,
	or: true,
	let: true,
	begin: true,
} as const;

describe('resolveOptions', () => {
	describe('zero — no options', () => {
		it('undefined → every gate on', () => {
			// eslint-disable-next-line unicorn/no-useless-undefined -- the parameter is not optional; undefined is the case under test
			expect(resolveOptions(undefined)).toStrictEqual({
				form: true,
				rewrite: ALL_RULES_ON,
				define: true,
				value: true,
				modelBreak: true,
				error: true,
			});
		});

		it('{} → every gate on', () => {
			expect(resolveOptions({})).toStrictEqual({
				form: true,
				rewrite: ALL_RULES_ON,
				define: true,
				value: true,
				modelBreak: true,
				error: true,
			});
		});
	});

	describe('one — a single gate turned off', () => {
		it('form: false → form off', () => {
			expect(resolveOptions({ form: false })).toHaveProperty('form', false);
		});

		it('form: false leaves value on', () => {
			expect(resolveOptions({ form: false })).toHaveProperty('value', true);
		});

		it('rewrite: { primitive: false } → that rule off', () => {
			expect(resolveOptions({ rewrite: { primitive: false } })).toHaveProperty(
				'rewrite.primitive',
				false,
			);
		});

		it('rewrite: { primitive: false } leaves compound on', () => {
			expect(resolveOptions({ rewrite: { primitive: false } })).toHaveProperty(
				'rewrite.compound',
				true,
			);
		});
	});

	describe('many — several gates together', () => {
		it('every top-level gate set → each as given', () => {
			expect(
				resolveOptions({
					form: false,
					define: true,
					value: false,
					modelBreak: true,
					error: false,
				}),
			).toStrictEqual({
				form: false,
				rewrite: ALL_RULES_ON,
				define: true,
				value: false,
				modelBreak: true,
				error: false,
			});
		});

		it('rewrite: false → all twelve rules off', () => {
			expect(resolveOptions({ rewrite: false })).toHaveProperty('rewrite', {
				primitive: false,
				compound: false,
				apply: false,
				name: false,
				lambda: false,
				quote: false,
				if: false,
				cond: false,
				and: false,
				or: false,
				let: false,
				begin: false,
			});
		});

		it('rewrite: true → all twelve rules on', () => {
			expect(resolveOptions({ rewrite: true })).toHaveProperty(
				'rewrite',
				ALL_RULES_ON,
			);
		});

		it.each(Object.keys(ALL_RULES_ON))(
			'rewrite: { %s: false } → that rule off, the other eleven on',
			(rule) => {
				expect(
					resolveOptions({ rewrite: { [rule]: false } } as SubstitutionOptions),
				).toHaveProperty('rewrite', { ...ALL_RULES_ON, [rule]: false });
			},
		);

		it('two rules off → only those two off', () => {
			expect(
				resolveOptions({ rewrite: { name: false, let: false } }),
			).toHaveProperty('rewrite', { ...ALL_RULES_ON, name: false, let: false });
		});
	});

	describe('boundaries — undefined values and the result', () => {
		it('form: undefined → form on', () => {
			expect(
				resolveOptions({ form: undefined } as unknown as SubstitutionOptions),
			).toHaveProperty('form', true);
		});

		it('rewrite: undefined → all rules on', () => {
			expect(
				resolveOptions({
					rewrite: undefined,
				} as unknown as SubstitutionOptions),
			).toHaveProperty('rewrite', ALL_RULES_ON);
		});

		it('rewrite: { if: undefined } → if on', () => {
			expect(
				resolveOptions({
					rewrite: { if: undefined },
				} as unknown as SubstitutionOptions),
			).toHaveProperty('rewrite.if', true);
		});

		it('the result is frozen', () => {
			expect(Object.isFrozen(resolveOptions({}))).toBe(true);
		});

		it('the rewrite gates are frozen', () => {
			const resolved = resolveOptions({ rewrite: { begin: false } });
			expect(Object.isFrozen((resolved as { rewrite: object }).rewrite)).toBe(
				true,
			);
		});

		it("the options' rewrite object is left unfrozen", () => {
			const options = { rewrite: { begin: false } };
			resolveOptions(options);
			expect(Object.isFrozen(options.rewrite)).toBe(false);
		});

		it('the options object itself is left unfrozen', () => {
			const options = { form: false };
			resolveOptions(options);
			expect(Object.isFrozen(options)).toBe(false);
		});

		it('a Map is an object, read by its own keys → every gate on', () => {
			expect(
				resolveOptions(new Map() as unknown as SubstitutionOptions),
			).toHaveProperty('form', true);
		});

		it('a symbol key is never read', () => {
			expect(
				resolveOptions({
					[Symbol('frame')]: 1,
				} as unknown as SubstitutionOptions),
			).toHaveProperty('form', true);
		});

		it('the result is not the object passed in', () => {
			const options = {};
			expect(resolveOptions(options)).not.toBe(options);
		});
	});

	describe('interfaces — inherited names are unknown', () => {
		it('an own toString key → refused', () => {
			expect(
				resolveOptions({ toString: false } as unknown as SubstitutionOptions),
			).toBe('unknown option "toString"');
		});

		it('an own __proto__ key → refused', () => {
			expect(
				resolveOptions(
					JSON.parse('{"__proto__": false}') as SubstitutionOptions,
				),
			).toBe('unknown option "__proto__"');
		});

		it('a rewrite rule named constructor → refused', () => {
			expect(
				resolveOptions({
					rewrite: { constructor: false },
				} as unknown as SubstitutionOptions),
			).toBe('unknown rewrite rule "constructor"');
		});
	});

	describe('exceptions — refusals as strings', () => {
		it.each([
			['null', null],
			['an array', []],
			['a number', 3],
			['a string', 'form'],
			['a function', () => ({})],
		])('%s → options must be an object', (_label, options) => {
			expect(resolveOptions(options as unknown as SubstitutionOptions)).toBe(
				'options must be an object',
			);
		});

		it('an unknown key → names it', () => {
			expect(
				resolveOptions({ frame: false } as unknown as SubstitutionOptions),
			).toBe('unknown option "frame"');
		});

		it('an unknown key holding a throwing getter → refused, never thrown', () => {
			const options = {};
			Object.defineProperty(options, 'frame', {
				enumerable: true,
				get() {
					throw new Error('read');
				},
			});
			expect(resolveOptions(options as SubstitutionOptions)).toBe(
				'unknown option "frame"',
			);
		});

		it('an unknown rewrite rule holding a throwing getter → refused, never thrown', () => {
			const rewrite = {};
			Object.defineProperty(rewrite, 'delay', {
				enumerable: true,
				get() {
					throw new Error('read');
				},
			});
			expect(resolveOptions({ rewrite } as SubstitutionOptions)).toBe(
				'unknown rewrite rule "delay"',
			);
		});

		it('an unknown rewrite rule → names it', () => {
			expect(
				resolveOptions({
					rewrite: { delay: false },
				} as unknown as SubstitutionOptions),
			).toBe('unknown rewrite rule "delay"');
		});

		it('a non-boolean gate → names the gate', () => {
			expect(
				resolveOptions({ value: 'no' } as unknown as SubstitutionOptions),
			).toBe('option "value" must be a boolean');
		});

		it('a non-boolean rule → names rewrite.<rule>', () => {
			expect(
				resolveOptions({
					rewrite: { cond: 0 },
				} as unknown as SubstitutionOptions),
			).toBe('option "rewrite.cond" must be a boolean');
		});

		it.each([
			['null', null],
			['an array', []],
			['a string', 'all'],
			['a function', () => ({})],
		])('rewrite: %s → must be a boolean or an object', (_label, rewrite) => {
			expect(
				resolveOptions({ rewrite } as unknown as SubstitutionOptions),
			).toBe('option "rewrite" must be a boolean or an object of rule gates');
		});

		it('two faults → the first in key order', () => {
			expect(
				resolveOptions({
					frame: 1,
					value: 'no',
				} as unknown as SubstitutionOptions),
			).toBe('unknown option "frame"');
		});

		it('a type fault before an unknown key → the type fault', () => {
			expect(
				resolveOptions({
					value: 'no',
					frame: 1,
				} as unknown as SubstitutionOptions),
			).toBe('option "value" must be a boolean');
		});

		it('a rewrite fault where rewrite stands → before a later unknown key', () => {
			expect(
				resolveOptions({
					rewrite: { delay: false },
					frame: 1,
				} as unknown as SubstitutionOptions),
			).toBe('unknown rewrite rule "delay"');
		});

		it('inside rewrite → a type fault before an unknown rule', () => {
			expect(
				resolveOptions({
					rewrite: { cond: 0, delay: false },
				} as unknown as SubstitutionOptions),
			).toBe('option "rewrite.cond" must be a boolean');
		});

		it('inside rewrite → the first rule in key order', () => {
			expect(
				resolveOptions({
					rewrite: { delay: false, cond: 0 },
				} as unknown as SubstitutionOptions),
			).toBe('unknown rewrite rule "delay"');
		});
	});
});
