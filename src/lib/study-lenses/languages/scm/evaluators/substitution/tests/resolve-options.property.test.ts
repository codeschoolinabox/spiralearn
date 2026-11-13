import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import resolveOptions from '../resolve-options.js';
import type SubstitutionOptions from '../types/substitution-options.js';

const GATES = ['form', 'define', 'value', 'modelBreak', 'error'] as const;

const RULES = [
	'primitive',
	'compound',
	'apply',
	'name',
	'lambda',
	'quote',
	'if',
	'cond',
	'and',
	'or',
	'let',
	'begin',
] as const;

const validOptions = () =>
	fc.record(
		{
			form: fc.boolean(),
			define: fc.boolean(),
			value: fc.boolean(),
			modelBreak: fc.boolean(),
			error: fc.boolean(),
			rewrite: fc.oneof(
				fc.boolean(),
				fc.record(
					Object.fromEntries(RULES.map((rule) => [rule, fc.boolean()])),
					{ requiredKeys: [] },
				),
			),
		},
		{ requiredKeys: [] },
	);

const notBoolean = () =>
	fc
		.anything()
		.filter((value) => typeof value !== 'boolean' && value !== undefined);

describe.skip('resolveOptions — properties', () => {
	it('each top-level gate is the boolean given, or on when absent', () => {
		fc.assert(
			fc.property(
				validOptions(),
				fc.constantFrom(...GATES),
				(options, gate) => {
					expect(resolveOptions(options as SubstitutionOptions)).toHaveProperty(
						gate,
						options[gate] ?? true,
					);
				},
			),
		);
	});

	it('a boolean rewrite sets every rule to it', () => {
		fc.assert(
			fc.property(fc.boolean(), fc.constantFrom(...RULES), (on, rule) => {
				expect(resolveOptions({ rewrite: on })).toHaveProperty(
					`rewrite.${rule}`,
					on,
				);
			}),
		);
	});

	it('a rewrite object sets each rule to its gate, or on when absent', () => {
		fc.assert(
			fc.property(
				fc.record(
					Object.fromEntries(RULES.map((rule) => [rule, fc.boolean()])),
					{ requiredKeys: [] },
				),
				fc.constantFrom(...RULES),
				(gates, rule) => {
					expect(resolveOptions({ rewrite: gates })).toHaveProperty(
						`rewrite.${rule}`,
						gates[rule] ?? true,
					);
				},
			),
		);
	});

	it('a rewrite gate leaves every top-level gate on', () => {
		fc.assert(
			fc.property(
				fc.constantFrom(...RULES),
				fc.constantFrom(...GATES),
				(rule, gate) => {
					expect(
						resolveOptions({ rewrite: Object.fromEntries([[rule, false]]) }),
					).toHaveProperty(gate, true);
				},
			),
		);
	});

	it('valid options always resolve to an object, never a refusal', () => {
		fc.assert(
			fc.property(validOptions(), (options) => {
				expect(typeof resolveOptions(options as SubstitutionOptions)).toBe(
					'object',
				);
			}),
		);
	});

	it('resolving is idempotent: a resolved object resolves to an equal one', () => {
		fc.assert(
			fc.property(validOptions(), (options) => {
				const once = resolveOptions(options as SubstitutionOptions);
				expect(resolveOptions(once as SubstitutionOptions)).toStrictEqual(once);
			}),
		);
	});

	it('a top-level gate holding a non-boolean is refused, naming the gate', () => {
		fc.assert(
			fc.property(fc.constantFrom(...GATES), notBoolean(), (gate, value) => {
				expect(
					resolveOptions(
						Object.fromEntries([[gate, value]]) as SubstitutionOptions,
					),
				).toBe(`option "${gate}" must be a boolean`);
			}),
		);
	});

	it('a rule holding a non-boolean is refused, naming rewrite.<rule>', () => {
		fc.assert(
			fc.property(fc.constantFrom(...RULES), notBoolean(), (rule, value) => {
				expect(
					resolveOptions({
						rewrite: Object.fromEntries([[rule, value]]),
					} as SubstitutionOptions),
				).toBe(`option "rewrite.${rule}" must be a boolean`);
			}),
		);
	});

	it('any key that is no gate is refused, naming it', () => {
		fc.assert(
			fc.property(fc.string(), (key) => {
				fc.pre(
					!(GATES as readonly string[]).includes(key) && key !== 'rewrite',
				);
				expect(
					resolveOptions(
						Object.fromEntries([[key, true]]) as SubstitutionOptions,
					),
				).toBe(`unknown option "${key}"`);
			}),
		);
	});
});
