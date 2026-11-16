import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import loadProgram from '../load-program.js';
import step from '../step.js';
import type MachineState from '../types/machine-state.js';
import type StepOutcome from '../types/step-outcome.js';

type Arithmetic = { readonly text: string; readonly value: bigint };

// WHY a grammar with its own answer: the expected value is computed here, in
// JavaScript, never by the machine under test.
const arithmetic = () =>
	fc.letrec<{ e: Arithmetic }>((tie) => ({
		e: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			{
				weight: 2,
				arbitrary: fc
					.integer({ min: -20, max: 20 })
					.map((n) => ({ text: String(n), value: BigInt(n) })),
			},
			{
				weight: 1,
				arbitrary: fc
					.tuple(fc.constantFrom('+', '-', '*'), tie('e'), tie('e'))
					.map(([operator, a, b]) => ({
						text: `(${operator} ${a.text} ${b.text})`,
						value:
							operator === '+'
								? a.value + b.value
								: operator === '-'
									? a.value - b.value
									: a.value * b.value,
					})),
			},
			{
				weight: 1,
				arbitrary: tie('e').map((inner) => ({
					text: `(car (cons (force (delay ${inner.text})) 0))`,
					value: inner.value,
				})),
			},
			{
				weight: 1,
				arbitrary: tie('e').map((body) => ({
					text: `((lambda (v) (+ v 0)) ${body.text})`,
					value: body.value,
				})),
			},
		),
	})).e;

type Sizes = readonly [
	formIndex: number,
	frames: number,
	promises: number,
	heap: number,
];

/** Every outcome of a run, and the sizes after each step, read as it happens. */
function runMeasured(source: string): {
	outcomes: StepOutcome[];
	sizes: Sizes[];
} {
	const outcomes: StepOutcome[] = [];
	const sizes: Sizes[] = [];
	let state: MachineState = loadProgram((read(source) as ReadSuccess).datums);
	for (let count = 0; count < 100_000; count += 1) {
		const outcome = step(state);
		outcomes.push(outcome);
		// WHY measured here: the stores are shared by every state of a run, so a
		// length read after the run would be the last one for every step.
		sizes.push([
			outcome.state.formIndex,
			outcome.state.frames.length,
			outcome.state.promises.length,
			outcome.state.heap.length,
		]);
		if (outcome.kind === 'done' || outcome.kind === 'error') {
			return { outcomes, sizes };
		}
		state = outcome.state;
	}
	throw new Error('no end');
}

const run = (source: string): StepOutcome[] => runMeasured(source).outcomes;

describe.skip('step — properties', () => {
	it('each arithmetic form’s value is the value computed apart, and the run ends done', () => {
		fc.assert(
			fc.property(
				fc.array(arithmetic(), { minLength: 1, maxLength: 4 }),
				(forms) => {
					const outcomes = run(forms.map((form) => form.text).join('\n'));
					expect(outcomes.at(-1)?.kind).toBe('done');
					expect(
						outcomes
							.filter((outcome) => outcome.kind === 'value')
							.map((outcome) =>
								outcome.kind === 'value' &&
								outcome.value.type === 'exact-integer'
									? outcome.value.value
									: null,
							),
					).toStrictEqual(forms.map((form) => form.value));
				},
			),
		);
	});

	it('a definition then a use: the defined name’s value comes back, and only non-definitions have a value moment', () => {
		fc.assert(
			fc.property(arithmetic(), (form) => {
				const outcomes = run(`(define x ${form.text}) x`);
				const valuesSeen = outcomes.filter(
					(outcome) => outcome.kind === 'value',
				);
				expect(valuesSeen).toHaveLength(1);
				expect(valuesSeen[0]).toMatchObject({
					formIndex: 1,
					value: { type: 'exact-integer', value: form.value },
				});
			}),
		);
	});

	it('across a run the form index never falls and no store shrinks', () => {
		fc.assert(
			fc.property(
				fc.array(arithmetic(), { minLength: 1, maxLength: 3 }),
				(forms) => {
					const { sizes } = runMeasured(
						forms.map((form) => form.text).join(' '),
					);
					const falls = sizes.filter(
						(now, index) =>
							index > 0 && now.some((size, at) => size < sizes[index - 1][at]),
					);
					expect(falls).toStrictEqual([]);
				},
			),
		);
	});
});
