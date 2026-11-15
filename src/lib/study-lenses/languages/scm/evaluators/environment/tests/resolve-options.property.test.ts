import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import resolveOptions from '../resolve-options.js';
import type EnvironmentOptions from '../types/environment-options.js';

const GATES = [
	'form',
	'lookup',
	'procedure',
	'call',
	'primitive',
	'mutate',
	'let',
	'define',
	'assign',
	'return',
	'delay',
	'force',
	'remember',
	'value',
	'error',
] as const;

const validOptions = () =>
	fc.record(Object.fromEntries(GATES.map((gate) => [gate, fc.boolean()])), {
		requiredKeys: [],
	});

const notBoolean = () =>
	fc
		.anything()
		.filter((value) => typeof value !== 'boolean' && value !== undefined);

describe.skip('resolveOptions — properties', () => {
	it('each gate is the boolean given, or on when absent', () => {
		fc.assert(
			fc.property(
				validOptions(),
				fc.constantFrom(...GATES),
				(options, gate) => {
					expect(resolveOptions(options as EnvironmentOptions)).toHaveProperty(
						gate,
						options[gate] ?? true,
					);
				},
			),
		);
	});

	it('valid options resolve to exactly the fifteen gates', () => {
		fc.assert(
			fc.property(validOptions(), (options) => {
				expect(
					new Set(Object.keys(resolveOptions(options as EnvironmentOptions))),
				).toStrictEqual(new Set(GATES));
			}),
		);
	});

	it('resolving is idempotent', () => {
		fc.assert(
			fc.property(validOptions(), (options) => {
				const once = resolveOptions(options as EnvironmentOptions);
				expect(resolveOptions(once as EnvironmentOptions)).toStrictEqual(once);
			}),
		);
	});

	it('a gate holding a non-boolean is refused, naming the gate', () => {
		fc.assert(
			fc.property(fc.constantFrom(...GATES), notBoolean(), (gate, value) => {
				expect(
					resolveOptions(
						Object.fromEntries([[gate, value]]) as EnvironmentOptions,
					),
				).toBe(`option "${gate}" must be a boolean`);
			}),
		);
	});

	it('any key that is no gate is refused, naming it', () => {
		fc.assert(
			fc.property(fc.string(), (key) => {
				fc.pre(!(GATES as readonly string[]).includes(key));
				expect(
					resolveOptions(
						Object.fromEntries([[key, true]]) as EnvironmentOptions,
					),
				).toBe(`unknown option "${key}"`);
			}),
		);
	});
});
