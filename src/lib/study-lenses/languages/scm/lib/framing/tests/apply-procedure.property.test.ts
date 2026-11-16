import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type HeapPair from '../../evaluating/types/heap-pair.js';
import applyProcedure from '../apply-procedure.js';
import type Closure from '../types/closure.js';
import type EnvironmentValue from '../types/environment-value.js';
import type MachineState from '../types/machine-state.js';
import type PromiseReference from '../types/promise-reference.js';

type Cell = HeapPair<Closure | PromiseReference>;

const int = (value: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(value),
});

function stateOf(heap: Cell[] = []): MachineState {
	return {
		program: [],
		formIndex: 0,
		control: null,
		stack: null,
		frames: [{ id: 0, parent: null, bindings: {} }],
		promises: [],
		heap,
		nextProcedureId: 0,
	};
}

/** A proper list of `values` on `heap`. */
function list(
	heap: Cell[],
	values: readonly EnvironmentValue[],
): EnvironmentValue {
	let rest: EnvironmentValue = { type: 'empty-list' };
	for (const value of [...values].reverse()) {
		heap.push({ car: value, cdr: rest });
		rest = { type: 'pair', id: heap.length - 1 };
	}
	return rest;
}

const closure = (parameters: readonly string[]): Closure => ({
	type: 'closure',
	id: 0,
	name: 'f',
	parameters,
	body: [{ datum: { k: 'integer', l: '1' }, path: '$.0' }],
	frameId: 0,
	origin: '$.0',
});

describe.skip('applyProcedure — properties', () => {
	it('apply of p to a… and a list of e… is the call of p on a… then e…, in one step', () => {
		fc.assert(
			fc.property(
				fc.constantFrom('+', '*', '-', 'list', '<'),
				fc.array(fc.integer({ min: -9, max: 9 }), { maxLength: 3 }),
				fc.array(fc.integer({ min: -9, max: 9 }), { maxLength: 4 }),
				(name, before, spread) => {
					const operator = { type: 'primitive', name } as EnvironmentValue;
					const leading = before.map(int);
					const elements = spread.map(int);
					const applyHeap: Cell[] = [];
					const last = list(applyHeap, elements);
					const callHeap = [...applyHeap];
					const viaApply = applyProcedure(
						stateOf(applyHeap),
						'apply',
						[operator, ...leading, last],
						0,
						'$.0',
					);
					const viaCall = applyProcedure(
						stateOf(callHeap),
						'call',
						[operator, ...leading, ...elements],
						0,
						'$.0',
					);
					const { state: _applyState, ...applied } = viaApply;
					const { state: _callState, ...called } = viaCall;
					expect(applied).toStrictEqual(called);
				},
			),
		);
	});

	it('a closure of n parameters given m arguments: a call binding each when m is n, else an arity failure and no frame', () => {
		fc.assert(
			fc.property(fc.nat({ max: 5 }), fc.nat({ max: 5 }), (n, m) => {
				const parameters = Array.from({ length: n }, (_, index) => `p${index}`);
				const args = Array.from({ length: m }, (_, index) => int(index));
				const state = stateOf();
				const outcome = applyProcedure(
					state,
					'call',
					[closure(parameters), ...args],
					0,
					'$.0',
				);
				if (n === m) {
					expect(outcome.kind).toBe('call');
					expect(state.frames).toHaveLength(2);
					expect({ ...state.frames[1].bindings }).toStrictEqual(
						Object.fromEntries(parameters.map((p, index) => [p, args[index]])),
					);
				} else {
					expect(outcome).toMatchObject({
						kind: 'error',
						failure: { kind: 'arity' },
					});
					expect(state.frames).toHaveLength(1);
					expect(outcome.state).toBe(state);
				}
			}),
		);
	});

	it('a list read along its cdrs is spread only when it ends in () without returning to a pair', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 1, max: 6 }),
				fc.option(fc.nat({ max: 5 }), { nil: null }),
				(length, loopTo) => {
					const heap: Cell[] = Array.from({ length }, (_, id) => ({
						car: int(id),
						cdr:
							id < length - 1
								? { type: 'pair', id: id + 1 }
								: loopTo === null
									? { type: 'empty-list' }
									: { type: 'pair', id: loopTo % length },
					}));
					const outcome = applyProcedure(
						stateOf(heap),
						'apply',
						[
							{ type: 'primitive', name: 'list' } as EnvironmentValue,
							{ type: 'pair', id: 0 },
						],
						0,
						'$.0',
					);
					expect(outcome.kind).toBe(loopTo === null ? 'primitive' : 'error');
				},
			),
		);
	});
});
