import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import loadProgram from '../load-program.js';
import replaceAt from '../replace-at.js';
import step from '../step.js';
import type MachineState from '../types/machine-state.js';
import type StepOutcome from '../types/step-outcome.js';

/** An arithmetic expression as source text, with the value it denotes. */
type Sum = { readonly source: string; readonly value: bigint };

/** What `+`, `-` or `*` gives for its operands, as Scheme computes it. */
function denote(operator: string, values: readonly bigint[]): bigint {
	if (operator === '+') return values.reduce((total, each) => total + each, 0n);
	if (operator === '*') return values.reduce((total, each) => total * each, 1n);
	const [first = 0n, ...rest] = values;
	if (rest.length === 0) return -first;
	return rest.reduce((total, each) => total - each, first);
}

const sum: fc.Arbitrary<Sum> = fc.letrec((tie) => ({
	expression: fc.oneof(
		{ depthSize: 'small', withCrossShrink: true },
		fc
			.bigInt({ min: -20n, max: 20n })
			.map((value) => ({ source: value.toString(), value })),
		tie('combination'),
	),
	combination: fc
		.tuple(
			fc.constantFrom('+', '-', '*'),
			fc.array(tie('expression') as fc.Arbitrary<Sum>, {
				minLength: 1,
				maxLength: 3,
			}),
		)
		.map(([operator, operands]) => {
			const values = operands.map((operand) => operand.value);
			const value = denote(operator, values);
			const text = operands.map((operand) => operand.source).join(' ');
			return { source: `(${operator} ${text})`, value };
		}),
})).expression as fc.Arbitrary<Sum>;

// WHY the cast: every generated source reads.
const stateOf = (source: string): MachineState =>
	loadProgram((read(source) as ReadSuccess).datums);

const ends = (outcome: StepOutcome): boolean =>
	outcome.kind === 'done' ||
	outcome.kind === 'model-break' ||
	outcome.kind === 'error';

// WHY a limit: a wrong step that never ends a run would hang a synchronous
// loop, which no test timeout interrupts; no generated program takes this many.
const LIMIT = 100_000;

const snapshot = (value: unknown): string =>
	JSON.stringify(value, (_key, field: unknown) =>
		typeof field === 'bigint' ? `${field}n` : field,
	);

/** One step of a run: the state it was given, that state as text before the step, and the outcome. */
type Entry = {
	readonly given: MachineState;
	readonly before: string;
	readonly outcome: StepOutcome;
};

/** Every step of a run. */
const run = (source: string): Entry[] => {
	const steps: Entry[] = [];
	let state = stateOf(source);
	for (let count = 0; count < LIMIT; count += 1) {
		const before = snapshot(state);
		const outcome = step(state);
		steps.push({ given: state, before, outcome });
		if (ends(outcome)) return steps;
		({ state } = outcome);
	}
	throw new Error(`the run did not end within ${String(LIMIT)} steps`);
};

describe.skip('step — properties', () => {
	it('an arithmetic form runs to the value it denotes', () => {
		fc.assert(
			fc.property(sum, ({ source, value }) => {
				const outcomes = run(source).map((entry) => entry.outcome);
				expect(outcomes.at(-2)).toMatchObject({
					kind: 'value',
					value: { type: 'exact-integer', value },
				});
				expect(outcomes.at(-1)?.kind).toBe('done');
			}),
		);
	});

	it('each rewrite puts its after at its path, and nothing else changes', () => {
		fc.assert(
			fc.property(sum, ({ source }) => {
				for (const { given, outcome } of run(source)) {
					if (outcome.kind !== 'rewrite' || given.expression === null) continue;
					const { path, after } = outcome.rewrite;
					expect(snapshot(outcome.state.expression)).toBe(
						snapshot(replaceAt(given.expression, path, after)),
					);
					expect(snapshot({ ...outcome.state, expression: null })).toBe(
						snapshot({ ...given, expression: null }),
					);
					expect(outcome.state.globals).toBe(given.globals);
				}
			}),
		);
	});

	it('no step changes the state it was given, and every outcome is frozen', () => {
		fc.assert(
			fc.property(
				fc.array(sum, { minLength: 1, maxLength: 3 }),
				fc.boolean(),
				(forms, defining) => {
					const source = forms
						.map((form, index) =>
							defining ? `(define v${index} ${form.source})` : form.source,
						)
						.join(' ');
					for (const { given, before, outcome } of run(source)) {
						expect(snapshot(given)).toBe(before);
						expect(Object.isFrozen(outcome)).toBe(true);
						expect(Object.isFrozen(outcome.state)).toBe(true);
					}
				},
			),
		);
	});
});
