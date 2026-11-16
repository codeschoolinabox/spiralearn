import { describe, expect, it } from 'vitest';

import applyPrimitive from '../../evaluating/apply-primitive.js';
import type HeapPair from '../../evaluating/types/heap-pair.js';
import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import applyProcedure from '../apply-procedure.js';
import type Closure from '../types/closure.js';
import type ContinuationStack from '../types/continuation-stack.js';
import type Continuation from '../types/continuation.js';
import type EnvironmentValue from '../types/environment-value.js';
import type Frame from '../types/frame.js';
import type LocatedDatum from '../types/located-datum.js';
import type MachineState from '../types/machine-state.js';
import type PromiseReference from '../types/promise-reference.js';

type Cell = HeapPair<Closure | PromiseReference>;

const int = (value: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(value),
});

const NIL: EnvironmentValue = { type: 'empty-list' };
const UNSPECIFIED: EnvironmentValue = { type: 'unspecified' };

const primitive = (name: string): EnvironmentValue =>
	({ type: 'primitive', name }) as EnvironmentValue;

const pair = (id: number): EnvironmentValue => ({ type: 'pair', id });

const promise = (id: number): PromiseReference => ({ type: 'promise', id });

/** A body expression read from `source`, at `$.<index>`. */
const expr = (source: string, index = 0): LocatedDatum => ({
	datum: (read(source) as ReadSuccess).datums[index],
	path: `$.${index}`,
});

const closureOf = (fields: Partial<Closure> = {}): Closure => ({
	type: 'closure',
	id: 3,
	name: 'f',
	parameters: ['x'],
	body: [expr('x')],
	frameId: 0,
	origin: '$.9',
	...fields,
});

const frame = (id: number, parent: number | null): Frame => ({
	id,
	parent,
	bindings: {},
});

/** A state with every field but those given at a neutral value. */
function stateOf(fields: Partial<MachineState> = {}): MachineState {
	return {
		program: [],
		formIndex: 0,
		control: null,
		stack: null,
		frames: [frame(0, null)],
		promises: [],
		heap: [],
		nextProcedureId: 9,
		...fields,
	};
}

const push = (
	head: Continuation,
	tail: ContinuationStack = null,
): ContinuationStack => ({ head, tail });

const TOP: Continuation = { kind: 'top', formIndex: 0, definition: false };

const RETURN: Continuation = {
	kind: 'return',
	procedureId: 1,
	frameId: 4,
	callerFrameId: 0,
};

/** A proper list of `values` on `heap`, its last cell made first. */
function list(
	heap: Cell[],
	values: readonly EnvironmentValue[],
): EnvironmentValue {
	let rest: EnvironmentValue = NIL;
	for (const value of [...values].reverse()) {
		heap.push({ car: value, cdr: rest });
		rest = pair(heap.length - 1);
	}
	return rest;
}

const ORIGIN = '$.0';

describe('applyProcedure', () => {
	describe('zero — nothing to bind, nothing to spread', () => {
		it('a closure of no parameter, no argument → a call: a new frame with no binding, its return pushed, its body next', () => {
			const closure = closureOf({ parameters: [], body: [expr('1')] });
			const state = stateOf({ stack: push(TOP) });
			const outcome = applyProcedure(state, 'call', [closure], 0, ORIGIN);
			expect(outcome).toMatchObject({
				kind: 'call',
				closure,
				arguments: [],
				frameId: 1,
				callerFrameId: 0,
				tail: false,
				origin: ORIGIN,
			});
			expect({
				...state.frames[1],
				bindings: { ...state.frames[1].bindings },
			}).toStrictEqual({ id: 1, parent: 0, bindings: {} });
			expect(outcome.state.stack).toStrictEqual(
				push(
					{ kind: 'return', procedureId: 3, frameId: 1, callerFrameId: 0 },
					state.stack,
				),
			);
			expect(outcome.state.stack?.tail).toBe(state.stack);
			expect(outcome.state.control).toStrictEqual({
				kind: 'evaluate',
				expression: expr('1'),
				frameId: 1,
			});
		});

		it('+ of no argument → a primitive moment, 0 handed on', () => {
			const state = stateOf();
			const outcome = applyProcedure(
				state,
				'call',
				[primitive('+')],
				0,
				ORIGIN,
			);
			expect(outcome).toMatchObject({
				kind: 'primitive',
				name: '+',
				arguments: [],
				value: int(0),
				origin: ORIGIN,
			});
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: int(0),
			});
			expect(outcome.state.stack).toBe(state.stack);
		});

		it('apply of no value → an arity failure', () => {
			const state = stateOf();
			expect(applyProcedure(state, 'apply', [], 0, ORIGIN)).toStrictEqual({
				kind: 'error',
				failure: {
					kind: 'arity',
					message: 'apply: given 0 arguments but needs at least 2',
					origin: ORIGIN,
				},
				state,
			});
		});

		it('force of no value → an arity failure', () => {
			expect(applyProcedure(stateOf(), 'force', [], 0, ORIGIN)).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'arity',
					message: 'force: given 0 arguments but needs 1',
					origin: ORIGIN,
				},
			});
		});

		it("apply of + to '() → + of no argument", () => {
			expect(
				applyProcedure(stateOf(), 'apply', [primitive('+'), NIL], 0, ORIGIN),
			).toMatchObject({
				kind: 'primitive',
				name: '+',
				arguments: [],
				value: int(0),
			});
		});
	});

	describe('one — each rule once', () => {
		it('car of a pair → a primitive moment, the car handed on', () => {
			const heap: Cell[] = [{ car: int(1), cdr: NIL }];
			const outcome = applyProcedure(
				stateOf({ heap }),
				'call',
				[primitive('car'), pair(0)],
				0,
				ORIGIN,
			);
			expect(outcome).toMatchObject({
				kind: 'primitive',
				name: 'car',
				arguments: [pair(0)],
				value: int(1),
			});
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: int(1),
			});
		});

		it('set-car! → a mutate moment on the car, the unspecified value handed on', () => {
			const heap: Cell[] = [{ car: int(1), cdr: NIL }];
			const outcome = applyProcedure(
				stateOf({ heap }),
				'call',
				[primitive('set-car!'), pair(0), int(9)],
				0,
				ORIGIN,
			);
			expect(outcome).toMatchObject({
				kind: 'mutate',
				pair: pair(0),
				slot: 'car',
				value: int(9),
				origin: ORIGIN,
			});
			expect(heap[0]).toStrictEqual({ car: int(9), cdr: NIL });
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: UNSPECIFIED,
			});
		});

		it('set-cdr! → a mutate moment on the cdr', () => {
			const heap: Cell[] = [{ car: int(1), cdr: NIL }];
			expect(
				applyProcedure(
					stateOf({ heap }),
					'call',
					[primitive('set-cdr!'), pair(0), int(2)],
					0,
					ORIGIN,
				),
			).toMatchObject({ kind: 'mutate', slot: 'cdr', value: int(2) });
			expect(heap[0]).toStrictEqual({ car: int(1), cdr: int(2) });
		});

		it("a primitive's failure → an error of its kind and message, at the origin, the state given", () => {
			const state = stateOf();
			const expected = applyPrimitive('car', [int(1)], []);
			const outcome = applyProcedure(
				state,
				'call',
				[primitive('car'), int(1)],
				0,
				ORIGIN,
			);
			expect(expected.ok).toBe(false);
			expect(outcome).toStrictEqual({
				kind: 'error',
				failure: {
					...(expected.ok ? {} : expected.failure),
					origin: ORIGIN,
				},
				state,
			});
			expect(outcome.state).toBe(state);
		});

		it('set-car! of a number → its wrong-type failure, not a mutate', () => {
			const expected = applyPrimitive('set-car!', [int(1), int(2)], []);
			expect(
				applyProcedure(
					stateOf(),
					'call',
					[primitive('set-car!'), int(1), int(2)],
					0,
					ORIGIN,
				),
			).toMatchObject({
				kind: 'error',
				failure: expected.ok ? {} : { ...expected.failure, origin: ORIGIN },
			});
		});

		it('a closure of one parameter → its frame binds it to the argument itself', () => {
			const argument = int(5);
			const state = stateOf();
			const outcome = applyProcedure(
				state,
				'call',
				[closureOf(), argument],
				0,
				ORIGIN,
			);
			expect(outcome).toMatchObject({
				kind: 'call',
				arguments: [argument],
				frameId: 1,
			});
			expect({
				...state.frames[1],
				bindings: { ...state.frames[1].bindings },
			}).toStrictEqual({
				id: 1,
				parent: 0,
				bindings: { x: argument },
			});
			expect(state.frames[1].bindings.x).toBe(argument);
		});

		it('a closure given too many arguments → an arity failure, no frame made, no throw', () => {
			const state = stateOf();
			expect(
				applyProcedure(state, 'call', [closureOf(), int(1), int(2)], 0, ORIGIN),
			).toStrictEqual({
				kind: 'error',
				failure: {
					kind: 'arity',
					message: 'procedure f was given 2 arguments but takes 1 argument',
					origin: ORIGIN,
				},
				state,
			});
			expect(state.frames).toHaveLength(1);
		});

		it('an anonymous closure given too few → an arity failure naming it anonymous', () => {
			const state = stateOf();
			expect(
				applyProcedure(state, 'call', [closureOf({ name: null })], 0, ORIGIN),
			).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'arity',
					message:
						'an anonymous procedure was given 0 arguments but takes 1 argument',
				},
			});
			expect(state.frames).toHaveLength(1);
		});

		it('a number applied → not-a-procedure', () => {
			expect(
				applyProcedure(stateOf(), 'call', [int(5), int(1)], 0, ORIGIN),
			).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'not-a-procedure',
					message: 'Cannot apply a number: it is not a procedure',
					origin: ORIGIN,
				},
			});
		});

		it('a promise applied → not-a-procedure, a promise', () => {
			expect(
				applyProcedure(stateOf(), 'call', [promise(0)], 0, ORIGIN),
			).toMatchObject({
				failure: {
					kind: 'not-a-procedure',
					message: 'Cannot apply a promise: it is not a procedure',
				},
			});
		});

		it('force of a forced promise → memoized, its remembered value handed on, nothing pushed', () => {
			const remembered = int(42);
			const reference = promise(0);
			const state = stateOf({
				promises: [{ forced: true, value: remembered }],
				stack: push(TOP),
			});
			const outcome = applyProcedure(state, 'force', [reference], 0, ORIGIN);
			expect(outcome).toMatchObject({
				kind: 'force',
				promise: reference,
				memoized: true,
				value: remembered,
				origin: ORIGIN,
			});
			expect(outcome.kind === 'force' && outcome.promise).toBe(reference);
			expect(outcome.kind === 'force' && outcome.value).toBe(remembered);
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: remembered,
			});
			expect(outcome.state.stack).toBe(state.stack);
		});

		it('force of an unforced promise → not memoized, its remember pushed, its expression next in its frame', () => {
			const expression = expr('(* 6 7)');
			const state = stateOf({
				frames: [frame(0, null), frame(1, 0), frame(2, 1)],
				promises: [{ forced: false, expression, frameId: 2 }],
				stack: push(TOP),
			});
			const outcome = applyProcedure(state, 'force', [promise(0)], 1, ORIGIN);
			expect(outcome).toMatchObject({
				kind: 'force',
				promise: promise(0),
				memoized: false,
				value: null,
			});
			expect(outcome.state.stack).toStrictEqual(
				push({ kind: 'remember', promiseId: 0 }, state.stack),
			);
			expect(outcome.state.stack?.tail).toBe(state.stack);
			expect(outcome.state.control).toStrictEqual({
				kind: 'evaluate',
				expression,
				frameId: 2,
			});
		});

		it('force of the second promise → its own cell read, its own id remembered', () => {
			const state = stateOf({
				promises: [
					{ forced: true, value: int(1) },
					{ forced: false, expression: expr('2'), frameId: 0 },
				],
				stack: push(TOP),
			});
			const outcome = applyProcedure(state, 'force', [promise(1)], 0, ORIGIN);
			expect(outcome).toMatchObject({
				kind: 'force',
				memoized: false,
				value: null,
			});
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'remember',
				promiseId: 1,
			});
		});

		it('force of a number → not-a-promise', () => {
			expect(
				applyProcedure(stateOf(), 'force', [int(5)], 0, ORIGIN),
			).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'not-a-promise',
					message: 'Cannot force a number: it is not a promise',
					origin: ORIGIN,
				},
			});
		});

		it('force of a closure or a primitive → not-a-promise, a procedure', () => {
			for (const value of [closureOf(), primitive('car')]) {
				expect(
					applyProcedure(stateOf(), 'force', [value], 0, ORIGIN),
				).toMatchObject({
					failure: {
						kind: 'not-a-promise',
						message: 'Cannot force a procedure: it is not a promise',
					},
				});
			}
		});

		it("apply of + to 1 and '(2 3) → + of 1, 2, 3 in this one step", () => {
			const heap: Cell[] = [];
			const rest = list(heap, [int(2), int(3)]);
			expect(
				applyProcedure(
					stateOf({ heap }),
					'apply',
					[primitive('+'), int(1), rest],
					0,
					ORIGIN,
				),
			).toMatchObject({
				kind: 'primitive',
				name: '+',
				arguments: [int(1), int(2), int(3)],
				value: int(6),
				origin: ORIGIN,
			});
		});

		it('apply of a closure → its call, the spread arguments bound', () => {
			const heap: Cell[] = [];
			const args = list(heap, [int(7)]);
			const state = stateOf({ heap });
			expect(
				applyProcedure(state, 'apply', [closureOf(), args], 0, ORIGIN),
			).toMatchObject({ kind: 'call', arguments: [int(7)], frameId: 1 });
			expect({ ...state.frames[1].bindings }).toStrictEqual({ x: int(7) });
		});

		it('apply of one value → an arity failure', () => {
			expect(
				applyProcedure(stateOf(), 'apply', [primitive('+')], 0, ORIGIN),
			).toMatchObject({
				failure: {
					kind: 'arity',
					message: 'apply: given 1 argument but needs at least 2',
				},
			});
		});

		it('apply whose last value is a number → wrong-type', () => {
			expect(
				applyProcedure(stateOf(), 'apply', [primitive('+'), int(1)], 0, ORIGIN),
			).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'wrong-type',
					message: 'apply: its last argument is not a list',
					origin: ORIGIN,
				},
			});
		});

		it('apply of a number to a list → not-a-procedure, as a call of it', () => {
			expect(
				applyProcedure(stateOf(), 'apply', [int(5), NIL], 0, ORIGIN),
			).toMatchObject({
				failure: {
					kind: 'not-a-procedure',
					message: 'Cannot apply a number: it is not a procedure',
				},
			});
		});

		it('force of two values → an arity failure', () => {
			expect(
				applyProcedure(stateOf(), 'force', [promise(0), int(2)], 0, ORIGIN),
			).toMatchObject({
				failure: {
					kind: 'arity',
					message: 'force: given 2 arguments but needs 1',
				},
			});
		});
	});

	describe('many — bodies, frames, tail position', () => {
		it('a body of three expressions → a sequence of the last two pushed on its return, the first next', () => {
			const body: [LocatedDatum, ...LocatedDatum[]] = [
				expr('1 2 3', 0),
				expr('1 2 3', 1),
				expr('1 2 3', 2),
			];
			const state = stateOf({ stack: push(TOP) });
			const outcome = applyProcedure(
				state,
				'call',
				[closureOf({ parameters: [], body })],
				0,
				ORIGIN,
			);
			expect(outcome.state.stack).toStrictEqual(
				push(
					{ kind: 'sequence', frameId: 1, remaining: [body[1], body[2]] },
					push(
						{ kind: 'return', procedureId: 3, frameId: 1, callerFrameId: 0 },
						state.stack,
					),
				),
			);
			expect(outcome.state.control).toStrictEqual({
				kind: 'evaluate',
				expression: body[0],
				frameId: 1,
			});
		});

		it('two parameters → each bound to the argument at its position', () => {
			const state = stateOf();
			applyProcedure(
				state,
				'call',
				[closureOf({ parameters: ['a', 'b'] }), int(1), int(2)],
				0,
				ORIGIN,
			);
			expect({ ...state.frames[1].bindings }).toStrictEqual({
				a: int(1),
				b: int(2),
			});
		});

		it("the new frame extends the closure's frame, not the caller's", () => {
			const state = stateOf({
				frames: [frame(0, null), frame(1, 0), frame(2, 0)],
			});
			const outcome = applyProcedure(
				state,
				'call',
				[closureOf({ frameId: 1 }), int(1)],
				2,
				ORIGIN,
			);
			expect(outcome).toMatchObject({
				kind: 'call',
				frameId: 3,
				callerFrameId: 2,
			});
			expect(state.frames[3]).toMatchObject({ id: 3, parent: 1 });
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'return',
				procedureId: 3,
				frameId: 3,
				callerFrameId: 2,
			});
		});

		it('a return on top → in tail position: nothing pushed for it, its body next', () => {
			const state = stateOf({
				frames: [
					frame(0, null),
					frame(1, 0),
					frame(2, 0),
					frame(3, 0),
					frame(4, 0),
				],
				stack: push(RETURN, push(TOP)),
			});
			const outcome = applyProcedure(
				state,
				'call',
				[closureOf(), int(1)],
				4,
				ORIGIN,
			);
			expect(outcome).toMatchObject({ kind: 'call', tail: true, frameId: 5 });
			expect(outcome.state.stack).toBe(state.stack);
		});

		it('a return on top, a body of two → only the sequence pushed, on the return', () => {
			const body: [LocatedDatum, ...LocatedDatum[]] = [
				expr('1 2', 0),
				expr('1 2', 1),
			];
			const state = stateOf({ stack: push(RETURN) });
			const outcome = applyProcedure(
				state,
				'call',
				[closureOf({ parameters: [], body })],
				0,
				ORIGIN,
			);
			expect(outcome).toMatchObject({ tail: true });
			expect(outcome.state.stack).toStrictEqual(
				push(
					{ kind: 'sequence', frameId: 1, remaining: [body[1]] },
					state.stack,
				),
			);
			expect(outcome.state.stack?.tail).toBe(state.stack);
		});

		it('other work on top, a return below it → not in tail position', () => {
			for (const head of [
				TOP,
				{ kind: 'sequence', frameId: 0, remaining: [expr('1')] },
				{ kind: 'remember', promiseId: 0 },
				{ kind: 'define', frameId: 0, name: 'x', origin: '$.0' },
			] satisfies Continuation[]) {
				const outcome = applyProcedure(
					stateOf({ stack: push(head, push(RETURN)) }),
					'call',
					[closureOf(), int(1)],
					0,
					ORIGIN,
				);
				expect(outcome).toMatchObject({ kind: 'call', tail: false });
				expect(outcome.state.stack?.head).toMatchObject({ kind: 'return' });
			}
		});

		it('no work at all → not in tail position, a return pushed', () => {
			const outcome = applyProcedure(
				stateOf(),
				'call',
				[closureOf(), int(1)],
				0,
				ORIGIN,
			);
			expect(outcome).toMatchObject({ tail: false });
			expect(outcome.state.stack).toStrictEqual(
				push({ kind: 'return', procedureId: 3, frameId: 1, callerFrameId: 0 }),
			);
		});

		it('the new frame takes the next id of the store', () => {
			const state = stateOf({
				frames: [frame(0, null), frame(1, 0), frame(2, 1)],
			});
			expect(
				applyProcedure(state, 'call', [closureOf(), int(1)], 0, ORIGIN),
			).toMatchObject({ frameId: 3 });
			expect(state.frames).toHaveLength(4);
		});

		it('every kind of value applied, or forced, is named', () => {
			const kinds: [EnvironmentValue, string][] = [
				[{ type: 'inexact-real', value: 1.5 }, 'a number'],
				[{ type: 'string', value: 's' }, 'a string'],
				[{ type: 'boolean', value: true }, 'a boolean'],
				[{ type: 'symbol', name: 'a' }, 'a symbol'],
				[pair(0), 'a list'],
				[NIL, 'the empty list'],
				[UNSPECIFIED, 'the unspecified value'],
			];
			const heap: Cell[] = [{ car: int(1), cdr: NIL }];
			for (const [value, kind] of kinds) {
				expect(
					applyProcedure(stateOf({ heap }), 'call', [value], 0, ORIGIN),
				).toMatchObject({
					failure: { message: `Cannot apply ${kind}: it is not a procedure` },
				});
				expect(
					applyProcedure(stateOf({ heap }), 'force', [value], 0, ORIGIN),
				).toMatchObject({
					failure: { message: `Cannot force ${kind}: it is not a promise` },
				});
			}
		});

		it('apply of a closure of two to 1 and (2) → both bound', () => {
			const heap: Cell[] = [];
			const rest = list(heap, [int(2)]);
			const state = stateOf({ heap });
			applyProcedure(
				state,
				'apply',
				[closureOf({ parameters: ['a', 'b'] }), int(1), rest],
				0,
				ORIGIN,
			);
			expect({ ...state.frames[1].bindings }).toStrictEqual({
				a: int(1),
				b: int(2),
			});
		});

		it("apply in frame 2 → the call's caller frame is 2, as the call rule's", () => {
			const heap: Cell[] = [];
			const args = list(heap, [int(7)]);
			const state = stateOf({
				heap,
				frames: [frame(0, null), frame(1, 0), frame(2, 0)],
			});
			const outcome = applyProcedure(
				state,
				'apply',
				[closureOf(), args],
				2,
				ORIGIN,
			);
			expect(outcome).toMatchObject({
				kind: 'call',
				frameId: 3,
				callerFrameId: 2,
			});
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'return',
				procedureId: 3,
				frameId: 3,
				callerFrameId: 2,
			});
		});

		it('apply whose spread gives the wrong count → the closure’s arity failure', () => {
			const heap: Cell[] = [];
			const rest = list(heap, [int(1), int(2)]);
			expect(
				applyProcedure(
					stateOf({ heap }),
					'apply',
					[closureOf(), rest],
					0,
					ORIGIN,
				),
			).toMatchObject({
				failure: {
					kind: 'arity',
					message: 'procedure f was given 2 arguments but takes 1 argument',
				},
			});
		});
	});

	describe('boundaries — lists that do not end, long lists', () => {
		it('apply whose last value is an improper list → wrong-type', () => {
			const heap: Cell[] = [{ car: int(1), cdr: int(2) }];
			expect(
				applyProcedure(
					stateOf({ heap }),
					'apply',
					[primitive('+'), pair(0)],
					0,
					ORIGIN,
				),
			).toMatchObject({
				failure: {
					kind: 'wrong-type',
					message: 'apply: its last argument is not a list',
				},
			});
		});

		it('apply whose last value is a cyclic list → wrong-type, and it ends', () => {
			const heap: Cell[] = [
				{ car: int(1), cdr: pair(1) },
				{ car: int(2), cdr: pair(0) },
			];
			expect(
				applyProcedure(
					stateOf({ heap }),
					'apply',
					[primitive('+'), pair(0)],
					0,
					ORIGIN,
				),
			).toMatchObject({ failure: { kind: 'wrong-type' } });
		});

		it('a list whose tail loops back to a later pair → wrong-type', () => {
			const heap: Cell[] = [
				{ car: int(1), cdr: pair(1) },
				{ car: int(2), cdr: pair(2) },
				{ car: int(3), cdr: pair(1) },
			];
			expect(
				applyProcedure(
					stateOf({ heap }),
					'apply',
					[primitive('+'), pair(0)],
					0,
					ORIGIN,
				),
			).toMatchObject({ failure: { kind: 'wrong-type' } });
		});

		it('a list that holds one pair twice as an element is proper → spread', () => {
			const heap: Cell[] = [{ car: int(1), cdr: NIL }];
			const rest = list(heap, [pair(0), pair(0)]);
			expect(
				applyProcedure(
					stateOf({ heap }),
					'apply',
					[primitive('list'), rest],
					0,
					ORIGIN,
				),
			).toMatchObject({ kind: 'primitive', arguments: [pair(0), pair(0)] });
		});

		it('apply of + to a list of ten thousand ones → 10000', () => {
			const heap: Cell[] = [];
			const rest = list(
				heap,
				Array.from({ length: 10_000 }, () => int(1)),
			);
			expect(
				applyProcedure(
					stateOf({ heap }),
					'apply',
					[primitive('+'), rest],
					0,
					ORIGIN,
				),
			).toMatchObject({ kind: 'primitive', value: int(10_000) });
		});

		it('one argument is singular, none and two are plural', () => {
			expect(
				applyProcedure(
					stateOf(),
					'call',
					[closureOf({ name: 'g', parameters: ['a', 'b'] }), int(1)],
					0,
					ORIGIN,
				),
			).toMatchObject({
				failure: {
					message: 'procedure g was given 1 argument but takes 2 arguments',
				},
			});
			expect(
				applyProcedure(
					stateOf(),
					'call',
					[closureOf({ parameters: [] }), int(1)],
					0,
					ORIGIN,
				),
			).toMatchObject({
				failure: {
					message: 'procedure f was given 1 argument but takes 0 arguments',
				},
			});
		});

		it('force of a promise forced to #f → memoized, #f handed on', () => {
			const no: EnvironmentValue = { type: 'boolean', value: false };
			expect(
				applyProcedure(
					stateOf({ promises: [{ forced: true, value: no }] }),
					'force',
					[promise(0)],
					0,
					ORIGIN,
				).state.control,
			).toStrictEqual({ kind: 'continue', value: no });
		});
	});

	describe('interfaces — the state after, what it writes, freezing', () => {
		it('a new state keeps the program, the form index, the stores and nextProcedureId', () => {
			const heap: Cell[] = [{ car: int(1), cdr: NIL }];
			const cases: [MachineState, 'call' | 'force', EnvironmentValue[]][] = [];
			const base = (): MachineState =>
				stateOf({
					program: (read('1') as ReadSuccess).datums,
					formIndex: 2,
					heap,
					promises: [{ forced: true, value: int(1) }],
				});
			cases.push([base(), 'call', [primitive('car'), pair(0)]]);
			cases.push([base(), 'call', [closureOf(), int(1)]]);
			cases.push([base(), 'force', [promise(0)]]);
			for (const [state, rule, values] of cases) {
				const after = applyProcedure(state, rule, values, 0, ORIGIN).state;
				expect(after).not.toBe(state);
				expect(after.program).toBe(state.program);
				expect(after.formIndex).toBe(2);
				expect(after.frames).toBe(state.frames);
				expect(after.promises).toBe(state.promises);
				expect(after.heap).toBe(state.heap);
				expect(after.nextProcedureId).toBe(9);
			}
		});

		it('a call: the outcome, the state, the control, the stack nodes, the continuations and the arguments frozen', () => {
			const outcome = applyProcedure(
				stateOf(),
				'call',
				[closureOf({ body: [expr('1 2', 0), expr('1 2', 1)] }), int(1)],
				0,
				ORIGIN,
			);
			const stack = outcome.state.stack;
			expect(stack?.head.kind).toBe('sequence');
			expect(stack?.tail?.head.kind).toBe('return');
			expect(
				[
					outcome,
					outcome.state,
					outcome.state.control,
					stack,
					stack?.head,
					stack?.head.kind === 'sequence' && stack.head.remaining,
					stack?.tail,
					stack?.tail?.head,
					outcome.kind === 'call' && outcome.arguments,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});

		it('a primitive, a force and an error: frozen', () => {
			const primitiveOutcome = applyProcedure(
				stateOf(),
				'call',
				[primitive('+'), int(1)],
				0,
				ORIGIN,
			);
			const forceOutcome = applyProcedure(
				stateOf({
					promises: [{ forced: false, expression: expr('1'), frameId: 0 }],
				}),
				'force',
				[promise(0)],
				0,
				ORIGIN,
			);
			const errorOutcome = applyProcedure(
				stateOf(),
				'call',
				[int(1)],
				0,
				ORIGIN,
			);
			expect(
				[
					primitiveOutcome,
					primitiveOutcome.kind === 'primitive' && primitiveOutcome.arguments,
					primitiveOutcome.state,
					forceOutcome,
					forceOutcome.state.stack,
					forceOutcome.state.stack?.head,
					errorOutcome,
					errorOutcome.kind === 'error' && errorOutcome.failure,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});

		it('force writes no promise, forced or not', () => {
			const cell = {
				forced: false,
				expression: expr('1'),
				frameId: 0,
			} as const;
			const state = stateOf({ promises: [cell] });
			applyProcedure(state, 'force', [promise(0)], 0, ORIGIN);
			expect(state.promises).toHaveLength(1);
			expect(state.promises[0]).toBe(cell);
			expect(state.frames).toHaveLength(1);
		});

		it("a primitive's failure leaves the heap as it was", () => {
			const cell: Cell = { car: int(1), cdr: NIL };
			const heap: Cell[] = [cell];
			applyProcedure(
				stateOf({ heap }),
				'call',
				[primitive('set-car!'), int(1), int(2)],
				0,
				ORIGIN,
			);
			expect(heap).toStrictEqual([cell]);
			expect(heap[0]).toBe(cell);
		});

		it('every error writes no frame and is the state given', () => {
			const state = stateOf();
			for (const [rule, values] of [
				['call', [int(1)]],
				['call', [closureOf()]],
				['apply', [primitive('+'), int(1)]],
				['force', [int(1)]],
			] as const) {
				const outcome = applyProcedure(state, rule, values, 0, ORIGIN);
				expect(outcome.kind).toBe('error');
				expect(outcome.state).toBe(state);
			}
			expect(state.frames).toHaveLength(1);
		});

		it('a call shares the closure and the arguments it was handed', () => {
			const closure = closureOf();
			const argument = int(1);
			const outcome = applyProcedure(
				stateOf(),
				'call',
				[closure, argument],
				0,
				ORIGIN,
			);
			expect(outcome.kind === 'call' && outcome.closure).toBe(closure);
			expect(outcome.kind === 'call' && outcome.arguments[0]).toBe(argument);
		});
	});

	describe('exceptions — defects throw, writing nothing', () => {
		it('a call of no value → throws', () => {
			expect(() => applyProcedure(stateOf(), 'call', [], 0, ORIGIN)).toThrow();
		});

		it('a promise whose id names no cell → throws', () => {
			expect(() =>
				applyProcedure(stateOf(), 'force', [promise(4)], 0, ORIGIN),
			).toThrow();
		});

		it('a closure whose frame the store lacks → throws, no frame appended', () => {
			const state = stateOf();
			expect(() =>
				applyProcedure(
					state,
					'call',
					[closureOf({ frameId: 7 }), int(1)],
					0,
					ORIGIN,
				),
			).toThrow();
			expect(state.frames).toHaveLength(1);
		});
	});
});
