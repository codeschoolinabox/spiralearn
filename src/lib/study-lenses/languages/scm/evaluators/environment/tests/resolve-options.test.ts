import { describe, expect, it } from 'vitest';

import resolveOptions from '../resolve-options.js';
import type EnvironmentOptions from '../types/environment-options.js';

const ALL_ON = {
	form: true,
	lookup: true,
	procedure: true,
	call: true,
	primitive: true,
	mutate: true,
	let: true,
	define: true,
	assign: true,
	return: true,
	delay: true,
	force: true,
	remember: true,
	value: true,
	error: true,
} as const;

describe('resolveOptions', () => {
	describe.skip('zero — no options', () => {
		it('undefined → every gate on', () => {
			// eslint-disable-next-line unicorn/no-useless-undefined -- the parameter is not optional; undefined is the case under test
			expect(resolveOptions(undefined)).toStrictEqual(ALL_ON);
		});

		it('{} → every gate on', () => {
			expect(resolveOptions({})).toStrictEqual(ALL_ON);
		});
	});

	describe.skip('one — a single gate turned off', () => {
		it('lookup: false → lookup off', () => {
			expect(resolveOptions({ lookup: false })).toHaveProperty('lookup', false);
		});

		it('lookup: false leaves call on', () => {
			expect(resolveOptions({ lookup: false })).toHaveProperty('call', true);
		});

		it('lookup: true → lookup on', () => {
			expect(resolveOptions({ lookup: true })).toHaveProperty('lookup', true);
		});
	});

	describe.skip('many — every gate, and several together', () => {
		it.each(Object.keys(ALL_ON))(
			'%s: false → that gate off, the other fourteen on',
			(gate) => {
				expect(
					resolveOptions({ [gate]: false } as EnvironmentOptions),
				).toStrictEqual({ ...ALL_ON, [gate]: false });
			},
		);

		it('several gates set → each as given', () => {
			expect(
				resolveOptions({ form: false, call: true, value: false, error: false }),
			).toStrictEqual({ ...ALL_ON, form: false, value: false, error: false });
		});
	});

	describe.skip('boundaries — undefined values and the result', () => {
		it('a gate: undefined → on', () => {
			expect(
				resolveOptions({ form: undefined } as unknown as EnvironmentOptions),
			).toHaveProperty('form', true);
		});

		it('the result is frozen', () => {
			expect(Object.isFrozen(resolveOptions({}))).toBe(true);
		});

		it('the result is not the object passed in', () => {
			const options = {};
			expect(resolveOptions(options)).not.toBe(options);
		});

		it('the options object is left unfrozen', () => {
			const options = { form: false };
			resolveOptions(options);
			expect(Object.isFrozen(options)).toBe(false);
		});

		it('the options object is left as it was', () => {
			const options = { form: false };
			resolveOptions(options);
			expect(options).toStrictEqual({ form: false });
		});

		it('a Map is an object, read by its own keys → every gate on', () => {
			expect(
				resolveOptions(
					new Map<string, unknown>([
						['form', false],
						['frame', 1],
					]) as unknown as EnvironmentOptions,
				),
			).toStrictEqual(ALL_ON);
		});

		it('a symbol key is never read', () => {
			expect(
				resolveOptions({
					[Symbol('frame')]: 1,
				} as unknown as EnvironmentOptions),
			).toStrictEqual(ALL_ON);
		});

		it("a gate's value is read once", () => {
			let reads = 0;
			const options = {};
			Object.defineProperty(options, 'form', {
				enumerable: true,
				get() {
					reads += 1;
					return reads === 1 ? false : 'no';
				},
			});
			expect(resolveOptions(options as EnvironmentOptions)).toHaveProperty(
				'form',
				false,
			);
		});

		it('a resolved object resolves to an equal one', () => {
			const once = resolveOptions({ mutate: false });
			expect(resolveOptions(once as EnvironmentOptions)).toStrictEqual(once);
		});
	});

	describe.skip('interfaces — inherited names and other evaluators’ gates', () => {
		it('an own toString key → refused', () => {
			expect(
				resolveOptions({ toString: false } as unknown as EnvironmentOptions),
			).toBe('unknown option "toString"');
		});

		it('an own __proto__ key → refused', () => {
			expect(
				resolveOptions(
					JSON.parse('{"__proto__": false}') as EnvironmentOptions,
				),
			).toBe('unknown option "__proto__"');
		});

		it('an inherited gate is never read → every gate on', () => {
			expect(
				resolveOptions(Object.create({ form: false }) as EnvironmentOptions),
			).toStrictEqual(ALL_ON);
		});

		it.each(['rewrite', 'modelBreak', 'frame', 'Form'])(
			'%s → unknown option',
			(key) => {
				expect(
					resolveOptions({ [key]: false } as unknown as EnvironmentOptions),
				).toBe(`unknown option "${key}"`);
			},
		);
	});

	describe.skip('exceptions — refusals as strings', () => {
		it.each([
			['null', null],
			['an array', []],
			['a number', 3],
			['a string', 'form'],
			['a boolean', true],
			['a function', () => ({})],
		])('%s → options must be an object', (_label, options) => {
			expect(resolveOptions(options as unknown as EnvironmentOptions)).toBe(
				'options must be an object',
			);
		});

		it.each([
			['a string', 'no'],
			['a number', 0],
			['null', null],
			['an object', {}],
		])('a gate holding %s → must be a boolean', (_label, value) => {
			expect(resolveOptions({ value } as unknown as EnvironmentOptions)).toBe(
				'option "value" must be a boolean',
			);
		});

		it('a non-boolean lookup → names lookup', () => {
			expect(
				resolveOptions({ lookup: 0 } as unknown as EnvironmentOptions),
			).toBe('option "lookup" must be a boolean');
		});

		it('a gate whose getter throws → could not be read, never thrown', () => {
			const options = {};
			Object.defineProperty(options, 'form', {
				enumerable: true,
				get() {
					throw new Error('read');
				},
			});
			expect(resolveOptions(options as EnvironmentOptions)).toBe(
				'options could not be read',
			);
		});

		it('a Proxy whose ownKeys trap throws → could not be read, never thrown', () => {
			expect(
				resolveOptions(
					new Proxy(
						{},
						{
							ownKeys() {
								throw new Error('keys');
							},
						},
					) as EnvironmentOptions,
				),
			).toBe('options could not be read');
		});

		it('an unknown key holding a throwing getter → refused, never thrown', () => {
			const options = {};
			Object.defineProperty(options, 'frame', {
				enumerable: true,
				get() {
					throw new Error('read');
				},
			});
			expect(resolveOptions(options as EnvironmentOptions)).toBe(
				'unknown option "frame"',
			);
		});

		it('two faults → the first in key order', () => {
			expect(
				resolveOptions({
					frame: 1,
					value: 'no',
				} as unknown as EnvironmentOptions),
			).toBe('unknown option "frame"');
		});

		it('a type fault before an unknown key → the type fault', () => {
			expect(
				resolveOptions({
					value: 'no',
					frame: 1,
				} as unknown as EnvironmentOptions),
			).toBe('option "value" must be a boolean');
		});
	});
});
