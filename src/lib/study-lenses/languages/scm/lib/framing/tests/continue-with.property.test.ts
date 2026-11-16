import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import continueWith from '../continue-with.js';
import type ContinuationStack from '../types/continuation-stack.js';
import type EnvironmentValue from '../types/environment-value.js';
import type LocatedDatum from '../types/located-datum.js';
import type MachineState from '../types/machine-state.js';

const int = (value: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(value),
});

const FALSE: EnvironmentValue = { type: 'boolean', value: false };

/** A value: `#f`, or one of several true ones. */
const value = () =>
	fc.oneof(
		fc.constant(FALSE),
		fc.integer({ min: -3, max: 3 }).map(int),
		fc.constant<EnvironmentValue>({ type: 'boolean', value: true }),
		fc.constant<EnvironmentValue>({ type: 'empty-list' }),
	);

/** `n` distinct located expressions. */
const expressions = (n: number): LocatedDatum[] =>
	Array.from({ length: n }, (_, index) => ({
		datum: { k: 'integer', l: String(index) },
		path: `$.0${'.1'.repeat(index + 1)}.0`,
	}));

const BELOW: ContinuationStack = Object.freeze({
	head: Object.freeze({
		kind: 'top',
		formIndex: 0,
		definition: false,
	} as const),
	tail: null,
});

function stateOf(stack: ContinuationStack): MachineState {
	return {
		program: [],
		formIndex: 0,
		control: null,
		stack,
		frames: [{ id: 0, parent: null, bindings: {} }],
		promises: [],
		heap: [],
		nextProcedureId: 0,
	};
}

describe.skip('continueWith — properties', () => {
	it('a let fed its values one step at a time binds each name to the value at its position', () => {
		fc.assert(
			fc.property(
				fc.array(value(), { minLength: 1, maxLength: 6 }),
				(values) => {
					const names = values.map((_, index) => `n${index}`);
					const [first, ...rest] = expressions(values.length + 1);
					let state = stateOf({
						head: {
							kind: 'let',
							frameId: 0,
							names,
							evaluated: [],
							remaining: rest.slice(0, values.length - 1),
							body: [first],
							origin: '$.0',
						},
						tail: BELOW,
					});
					let outcome = continueWith(state, values[0]);
					for (const next of values.slice(1)) {
						state = outcome.state;
						outcome = continueWith(state, next);
					}
					expect(outcome).toMatchObject({
						kind: 'let',
						names,
						values,
						parent: 0,
					});
					expect({ ...state.frames[1].bindings }).toStrictEqual(
						Object.fromEntries(
							names.map((name, index) => [name, values[index]]),
						),
					);
					expect(outcome.state.stack).toBe(BELOW);
				},
			),
		);
	});

	it('and hands its value on exactly when it is #f or nothing remains; or exactly when it is true or nothing remains', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('and', 'or'),
				value(),
				fc.nat({ max: 4 }),
				(kind, given, count) => {
					const remaining = expressions(count);
					const outcome = continueWith(
						stateOf({ head: { kind, frameId: 0, remaining }, tail: BELOW }),
						given,
					);
					const isFalse = given === FALSE;
					const stops = count === 0 || (kind === 'and' ? isFalse : !isFalse);
					expect(outcome.state.control).toStrictEqual(
						stops
							? { kind: 'continue', value: given }
							: { kind: 'evaluate', expression: remaining[0], frameId: 0 },
					);
					expect(outcome.state.stack === BELOW).toBe(stops || count === 1);
				},
			),
		);
	});

	it('operands with expressions remaining keep every value in order and hold the rest', () => {
		fc.assert(
			fc.property(
				fc.array(value(), { maxLength: 4 }),
				value(),
				fc.integer({ min: 1, max: 4 }),
				(evaluated, given, count) => {
					const remaining = expressions(count);
					const outcome = continueWith(
						stateOf({
							head: {
								kind: 'operands',
								frameId: 0,
								rule: 'call',
								evaluated,
								remaining,
								origin: '$.0',
							},
							tail: BELOW,
						}),
						given,
					);
					expect(outcome.state.stack).toStrictEqual({
						head: {
							kind: 'operands',
							frameId: 0,
							rule: 'call',
							evaluated: [...evaluated, given],
							remaining: remaining.slice(1),
							origin: '$.0',
						},
						tail: BELOW,
					});
					expect(outcome.state.stack?.tail).toBe(BELOW);
				},
			),
		);
	});
});
