import { describe, expect, it } from 'vitest';

import type HeapPair from '../../evaluating/types/heap-pair.js';
import read from '../../reading/read.js';
import type { Datum, ReadSuccess } from '../../reading/types.js';
import continueWith from '../continue-with.js';
import type Closure from '../types/closure.js';
import type ContinuationStack from '../types/continuation-stack.js';
import type Continuation from '../types/continuation.js';
import type EnvironmentValue from '../types/environment-value.js';
import type Frame from '../types/frame.js';
import type LocatedDatum from '../types/located-datum.js';
import type MachineState from '../types/machine-state.js';
import type PromiseReference from '../types/promise-reference.js';

type Cell = HeapPair<Closure | PromiseReference>;

/** The path of the item at index `k` of the list at `path`. */
const item = (path: string, k: number): string => `${path}${'.1'.repeat(k)}.0`;

/** The located datum at `path` (`$.<n>` then `.0`/`.1` steps) of `source`. */
function locate(source: string, path = '$.0'): LocatedDatum {
	const [, index, ...steps] = path.split('.');
	let datum: Datum = (read(source) as ReadSuccess).datums[Number(index)];
	for (const step of steps) {
		datum = (datum as readonly [Datum, Datum])[step === '0' ? 0 : 1];
	}
	return { datum, path };
}

const int = (value: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(value),
});

const TRUE: EnvironmentValue = { type: 'boolean', value: true };
const FALSE: EnvironmentValue = { type: 'boolean', value: false };
const UNSPECIFIED: EnvironmentValue = { type: 'unspecified' };

const frame = (
	id: number,
	parent: number | null,
	bindings: Record<string, EnvironmentValue> = {},
): Frame => ({ id, parent, bindings });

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
		nextProcedureId: 4,
		...fields,
	};
}

const BELOW: ContinuationStack = {
	head: { kind: 'top', formIndex: 0, definition: false },
	tail: null,
};

/** A state whose stack is `head` on `tail` (by default `BELOW`). */
const on = (
	head: Continuation,
	fields: Partial<MachineState> = {},
	tail: ContinuationStack = BELOW,
): MachineState => stateOf({ stack: { head, tail }, ...fields });

const evaluate = (expression: LocatedDatum, frameId: number) => ({
	kind: 'evaluate',
	expression,
	frameId,
});

const handing = (value: EnvironmentValue) =>
	({ kind: 'continue', value }) as const;

const S = '(f 1 2 3)';
const E1 = locate(S, item('$.0', 1));
const E2 = locate(S, item('$.0', 2));
const E3 = locate(S, item('$.0', 3));

describe('continueWith', () => {
	describe('zero — the form ends, nothing left to evaluate', () => {
		it('top, not a definition → a value moment at the form, control null, the stack below it', () => {
			const state = stateOf({
				formIndex: 2,
				stack: {
					head: { kind: 'top', formIndex: 2, definition: false },
					tail: null,
				},
			});
			const outcome = continueWith(state, int(5));
			expect(outcome).toMatchObject({
				kind: 'value',
				formIndex: 2,
				value: int(5),
				origin: '$.2',
			});
			expect(outcome.state.control).toBeNull();
			expect(outcome.state.stack).toBeNull();
		});

		it('top, a definition → a move, control null', () => {
			const outcome = continueWith(
				stateOf({
					stack: {
						head: { kind: 'top', formIndex: 0, definition: true },
						tail: null,
					},
				}),
				{ type: 'symbol', name: 'x' },
			);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.control).toBeNull();
			expect(outcome.state.stack).toBeNull();
		});

		it('cond, a false test, no clause left → the unspecified value', () => {
			const outcome = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [E1],
					remaining: [],
					origin: '$.0',
				}),
				FALSE,
			);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.control).toStrictEqual(handing(UNSPECIFIED));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('and with nothing remaining → the value handed on', () => {
			const outcome = continueWith(
				on({ kind: 'and', frameId: 0, remaining: [] }),
				int(3),
			);
			expect(outcome.state.control).toStrictEqual(handing(int(3)));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('an if with no alternative, a false test → the unspecified value', () => {
			expect(
				continueWith(
					on({ kind: 'if', frameId: 0, consequent: E1, alternative: null }),
					FALSE,
				).state.control,
			).toStrictEqual(handing(UNSPECIFIED));
		});
	});

	describe('one — each work once', () => {
		it('operands with expressions remaining → the value joins, the next expression next', () => {
			const state = on({
				kind: 'operands',
				frameId: 0,
				rule: 'call',
				evaluated: [],
				remaining: [E1, E2],
				origin: '$.0',
			});
			const outcome = continueWith(state, int(9));
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual({
				head: {
					kind: 'operands',
					frameId: 0,
					rule: 'call',
					evaluated: [int(9)],
					remaining: [E2],
					origin: '$.0',
				},
				tail: BELOW,
			});
			expect(outcome.state.stack?.tail).toBe(BELOW);
			expect(outcome.state.control).toStrictEqual(evaluate(E1, 0));
		});

		it('operands, the last value in → applied: + of 1 and 2 → a primitive moment, 3', () => {
			const outcome = continueWith(
				on({
					kind: 'operands',
					frameId: 0,
					rule: 'call',
					evaluated: [{ type: 'primitive', name: '+' }, int(1)],
					remaining: [],
					origin: '$.2',
				}),
				int(2),
			);
			expect(outcome).toMatchObject({
				kind: 'primitive',
				name: '+',
				arguments: [int(1), int(2)],
				value: int(3),
				origin: '$.2',
			});
			expect(outcome.state.control).toStrictEqual(handing(int(3)));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('operands of rule force, its one value in → a force moment', () => {
			const reference: PromiseReference = { type: 'promise', id: 0 };
			expect(
				continueWith(
					on(
						{
							kind: 'operands',
							frameId: 0,
							rule: 'force',
							evaluated: [],
							remaining: [],
							origin: '$.0',
						},
						{ promises: [{ forced: true, value: int(42) }] },
					),
					reference,
				),
			).toMatchObject({ kind: 'force', memoized: true, value: int(42) });
		});

		it('if, a true test → the consequent next, in the work’s frame', () => {
			const outcome = continueWith(
				on(
					{ kind: 'if', frameId: 1, consequent: E1, alternative: E2 },
					{ frames: [frame(0, null), frame(1, 0)] },
				),
				int(0),
			);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.control).toStrictEqual(evaluate(E1, 1));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('if, #f → the alternative next', () => {
			expect(
				continueWith(
					on({ kind: 'if', frameId: 0, consequent: E1, alternative: E2 }),
					FALSE,
				).state.control,
			).toStrictEqual(evaluate(E2, 0));
		});

		it('cond, a true test, a body of one → that expression next', () => {
			expect(
				continueWith(
					on({
						kind: 'cond',
						frameId: 0,
						body: [E1],
						remaining: [],
						origin: '$.0',
					}),
					TRUE,
				).state.control,
			).toStrictEqual(evaluate(E1, 0));
		});

		it('cond, a true test, a clause of a test alone → the test’s value handed on', () => {
			expect(
				continueWith(
					on({
						kind: 'cond',
						frameId: 0,
						body: [],
						remaining: [],
						origin: '$.0',
					}),
					int(5),
				).state.control,
			).toStrictEqual(handing(int(5)));
		});

		it('cond, a false test, an else clause next → its body next', () => {
			const source = '(cond (p 1) (else 7))';
			const outcome = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [locate(source, item(item('$.0', 1), 1))],
					remaining: [locate(source, item('$.0', 2))],
					origin: '$.0',
				}),
				FALSE,
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(locate(source, item(item('$.0', 2), 1)), 0),
			);
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('cond, a false test, an ordinary clause next → its cond pushed, its test next', () => {
			const source = '(cond (p 1) (q 3) (else 4))';
			const second = item('$.0', 2);
			const outcome = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [locate(source, item(item('$.0', 1), 1))],
					remaining: [locate(source, second), locate(source, item('$.0', 3))],
					origin: '$.0',
				}),
				FALSE,
			);
			expect(outcome.state.stack).toStrictEqual({
				head: {
					kind: 'cond',
					frameId: 0,
					body: [locate(source, item(second, 1))],
					remaining: [locate(source, item('$.0', 3))],
					origin: '$.0',
				},
				tail: BELOW,
			});
			expect(outcome.state.control).toStrictEqual(
				evaluate(locate(source, item(second, 0)), 0),
			);
		});

		it('and, #f → #f handed on, the rest dropped', () => {
			const outcome = continueWith(
				on({ kind: 'and', frameId: 0, remaining: [E1, E2] }),
				FALSE,
			);
			expect(outcome.state.control).toStrictEqual(handing(FALSE));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('and, a true value, one expression remaining → it next, nothing pushed', () => {
			const outcome = continueWith(
				on({ kind: 'and', frameId: 0, remaining: [E1] }),
				int(1),
			);
			expect(outcome.state.control).toStrictEqual(evaluate(E1, 0));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('or, a true value → it handed on', () => {
			expect(
				continueWith(on({ kind: 'or', frameId: 0, remaining: [E1] }), int(3))
					.state.control,
			).toStrictEqual(handing(int(3)));
		});

		it('or, #f, one remaining → it next', () => {
			expect(
				continueWith(on({ kind: 'or', frameId: 0, remaining: [E1] }), FALSE)
					.state.control,
			).toStrictEqual(evaluate(E1, 0));
		});

		it('sequence, one remaining → the value dropped, it next', () => {
			const outcome = continueWith(
				on({ kind: 'sequence', frameId: 0, remaining: [E1] }),
				int(8),
			);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.control).toStrictEqual(evaluate(E1, 0));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('let, expressions remaining → the value joins, the next binding expression next', () => {
			const outcome = continueWith(
				on({
					kind: 'let',
					frameId: 0,
					names: ['a', 'b'],
					evaluated: [],
					remaining: [E2],
					body: [E3],
					origin: '$.0',
				}),
				int(1),
			);
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'let',
				frameId: 0,
				names: ['a', 'b'],
				evaluated: [int(1)],
				remaining: [],
				body: [E3],
				origin: '$.0',
			});
			expect(outcome.state.control).toStrictEqual(evaluate(E2, 0));
		});

		it('let, the last value in → a let moment: a frame binding each name, its body next there', () => {
			const state = on({
				kind: 'let',
				frameId: 0,
				names: ['a', 'b'],
				evaluated: [int(1)],
				remaining: [],
				body: [E3],
				origin: '$.0',
			});
			const outcome = continueWith(state, int(2));
			expect(outcome).toMatchObject({
				kind: 'let',
				frameId: 1,
				parent: 0,
				names: ['a', 'b'],
				values: [int(1), int(2)],
				origin: '$.0',
			});
			expect({
				...state.frames[1],
				bindings: { ...state.frames[1].bindings },
			}).toStrictEqual({
				id: 1,
				parent: 0,
				bindings: { a: int(1), b: int(2) },
			});
			expect(outcome.state.control).toStrictEqual(evaluate(E3, 1));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('define → a define moment in the work’s frame, the unspecified value handed on', () => {
			const value = int(5);
			const state = on({
				kind: 'define',
				frameId: 0,
				name: 'x',
				origin: '$.0',
			});
			const outcome = continueWith(state, value);
			expect(outcome).toMatchObject({
				kind: 'define',
				frameId: 0,
				name: 'x',
				value,
				origin: '$.0',
			});
			expect(state.frames[0].bindings.x).toBe(value);
			expect(outcome.state.control).toStrictEqual(handing(UNSPECIFIED));
			expect(outcome.state.stack).toBe(BELOW);
		});

		it('assign, bound one frame up → an assign moment there, the unspecified value handed on', () => {
			const state = on(
				{ kind: 'assign', frameId: 1, name: 'n', origin: '$.0' },
				{ frames: [frame(0, null, { n: int(0) }), frame(1, 0)] },
			);
			const outcome = continueWith(state, int(1));
			expect(outcome).toMatchObject({
				kind: 'assign',
				frameId: 0,
				name: 'n',
				value: int(1),
				origin: '$.0',
			});
			expect(state.frames[0].bindings.n).toStrictEqual(int(1));
			expect(outcome.state.control).toStrictEqual(handing(UNSPECIFIED));
		});

		it('assign, bound nowhere → unbound-name at the work’s origin, the state given', () => {
			const state = on({
				kind: 'assign',
				frameId: 0,
				name: 'zzz',
				origin: '$.3',
			});
			const outcome = continueWith(state, int(1));
			expect(outcome).toStrictEqual({
				kind: 'error',
				failure: {
					kind: 'unbound-name',
					message: 'Unbound variable: zzz',
					origin: '$.3',
				},
				state,
			});
			expect(outcome.state).toBe(state);
		});

		it('cons-stream → a delay moment: a promise of the cdr, a pair of the value and it, at the form', () => {
			const source = '(cons-stream 1 (f))';
			const cdr = locate(source, item('$.0', 2));
			const state = on({ kind: 'cons-stream', frameId: 0, cdr });
			const outcome = continueWith(state, int(1));
			expect(outcome).toMatchObject({
				kind: 'delay',
				promise: { type: 'promise', id: 0 },
				frameId: 0,
				pair: { type: 'pair', id: 0 },
				origin: '$.0',
			});
			expect(state.promises).toStrictEqual([
				{ forced: false, expression: cdr, frameId: 0 },
			]);
			expect(state.heap[0].car).toStrictEqual(int(1));
			expect(outcome.kind === 'delay' && state.heap[0].cdr).toBe(
				outcome.kind === 'delay' && outcome.promise,
			);
			expect(outcome.state.control).toStrictEqual(
				handing({ type: 'pair', id: 0 }),
			);
		});

		it('remember, an unforced cell → stored, a remember moment at the delayed expression, the value handed on', () => {
			const expression = locate('(* 6 7)');
			const value = int(42);
			const state = on(
				{ kind: 'remember', promiseId: 0 },
				{ promises: [{ forced: false, expression, frameId: 0 }] },
			);
			const outcome = continueWith(state, value);
			expect(outcome).toMatchObject({
				kind: 'remember',
				promise: { type: 'promise', id: 0 },
				value,
				origin: '$.0',
			});
			expect(state.promises[0]).toStrictEqual({ forced: true, value });
			expect(outcome.state.control).toStrictEqual(handing(value));
		});

		it('return → a return moment, origin null, the value handed on', () => {
			const outcome = continueWith(
				on({ kind: 'return', procedureId: 2, frameId: 5, callerFrameId: 1 }),
				int(7),
			);
			expect(outcome).toMatchObject({
				kind: 'return',
				procedureId: 2,
				frameId: 5,
				callerFrameId: 1,
				value: int(7),
				origin: null,
			});
			expect(outcome.state.control).toStrictEqual(handing(int(7)));
			expect(outcome.state.stack).toBe(BELOW);
		});
	});

	describe('many — several remaining, chained work', () => {
		it('operands, two remaining after a value in → the order kept', () => {
			const outcome = continueWith(
				on({
					kind: 'operands',
					frameId: 2,
					rule: 'apply',
					evaluated: [int(1)],
					remaining: [E1, E2, E3],
					origin: '$.0',
				}),
				int(2),
			);
			expect(outcome.state.stack?.head).toMatchObject({
				rule: 'apply',
				evaluated: [int(1), int(2)],
				remaining: [E2, E3],
				frameId: 2,
			});
			expect(outcome.state.control).toStrictEqual(evaluate(E1, 2));
		});

		it('a call applied with a return on top → in tail position', () => {
			const closure: Closure = {
				type: 'closure',
				id: 1,
				name: 'f',
				parameters: ['x'],
				body: [E1],
				frameId: 0,
				origin: '$.0',
			};
			const returning: ContinuationStack = {
				head: { kind: 'return', procedureId: 0, frameId: 1, callerFrameId: 0 },
				tail: BELOW,
			};
			const outcome = continueWith(
				on(
					{
						kind: 'operands',
						frameId: 1,
						rule: 'call',
						evaluated: [closure],
						remaining: [],
						origin: '$.0',
					},
					{ frames: [frame(0, null), frame(1, 0)] },
					returning,
				),
				int(3),
			);
			expect(outcome).toMatchObject({
				kind: 'call',
				tail: true,
				callerFrameId: 1,
			});
			expect(outcome.state.stack).toBe(returning);
		});

		it('an applying failure → apply-procedure’s error, its state a new frozen state, the work taken off, control kept', () => {
			const outcome = continueWith(
				on(
					{
						kind: 'operands',
						frameId: 0,
						rule: 'call',
						evaluated: [int(5)],
						remaining: [],
						origin: '$.0',
					},
					{ control: handing(int(1)) },
				),
				int(1),
			);
			expect(outcome).toMatchObject({
				kind: 'error',
				failure: { kind: 'not-a-procedure', origin: '$.0' },
			});
			expect(outcome.state.stack).toBe(BELOW);
			expect(outcome.state.control).toStrictEqual(handing(int(1)));
			expect(Object.isFrozen(outcome.state)).toBe(true);
		});

		it('cond, a true test, a body of two → a sequence pushed', () => {
			const outcome = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [E1, E2],
					remaining: [],
					origin: '$.0',
				}),
				TRUE,
			);
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'sequence', frameId: 0, remaining: [E2] },
				tail: BELOW,
			});
			expect(outcome.state.control).toStrictEqual(evaluate(E1, 0));
		});

		it('cond, false, an else clause of two next → a sequence pushed', () => {
			const source = '(cond (p 1) (else 7 8))';
			const elseClause = item('$.0', 2);
			const outcome = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [locate(source, item(item('$.0', 1), 1))],
					remaining: [locate(source, elseClause)],
					origin: '$.0',
				}),
				FALSE,
			);
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'sequence',
				frameId: 0,
				remaining: [locate(source, item(elseClause, 2))],
			});
			expect(outcome.state.control).toStrictEqual(
				evaluate(locate(source, item(elseClause, 1)), 0),
			);
		});

		it('cond, false, a clause of a test alone next → its cond pushed with an empty body', () => {
			const source = '(cond (p 1) (q))';
			expect(
				continueWith(
					on({
						kind: 'cond',
						frameId: 0,
						body: [locate(source, item(item('$.0', 1), 1))],
						remaining: [locate(source, item('$.0', 2))],
						origin: '$.0',
					}),
					FALSE,
				).state.stack?.head,
			).toMatchObject({ kind: 'cond', body: [], remaining: [] });
		});

		it('and, a true value, two remaining → its and pushed with the rest', () => {
			const outcome = continueWith(
				on({ kind: 'and', frameId: 0, remaining: [E1, E2] }),
				TRUE,
			);
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'and', frameId: 0, remaining: [E2] },
				tail: BELOW,
			});
			expect(outcome.state.control).toStrictEqual(evaluate(E1, 0));
		});

		it('or, #f, two remaining → its or pushed with the rest', () => {
			expect(
				continueWith(on({ kind: 'or', frameId: 0, remaining: [E1, E2] }), FALSE)
					.state.stack?.head,
			).toStrictEqual({ kind: 'or', frameId: 0, remaining: [E2] });
		});

		it('sequence, three remaining → the rest pushed', () => {
			expect(
				continueWith(
					on({ kind: 'sequence', frameId: 0, remaining: [E1, E2, E3] }),
					int(1),
				).state.stack?.head,
			).toStrictEqual({ kind: 'sequence', frameId: 0, remaining: [E2, E3] });
		});

		it('let, the last value in, a body of two → a sequence in the new frame', () => {
			const outcome = continueWith(
				on(
					{
						kind: 'let',
						frameId: 1,
						names: ['a'],
						evaluated: [],
						remaining: [],
						body: [E2, E3],
						origin: '$.0',
					},
					{ frames: [frame(0, null), frame(1, 0)] },
				),
				int(1),
			);
			expect(outcome).toMatchObject({ kind: 'let', frameId: 2, parent: 1 });
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'sequence',
				frameId: 2,
				remaining: [E3],
			});
			expect(outcome.state.control).toStrictEqual(evaluate(E2, 2));
		});

		it('define in a call’s frame → binds there, not in the global frame', () => {
			const state = on(
				{ kind: 'define', frameId: 1, name: 'x', origin: '$.0' },
				{ frames: [frame(0, null, { x: int(0) }), frame(1, 0)] },
			);
			expect(continueWith(state, int(9))).toMatchObject({ frameId: 1 });
			expect(state.frames[1].bindings.x).toStrictEqual(int(9));
			expect(state.frames[0].bindings.x).toStrictEqual(int(0));
		});

		it('remember, a cell already forced → the cell’s own value kept and handed on, origin null', () => {
			const inner = { type: 'symbol', name: 'inner' } as const;
			const cell = { forced: true, value: inner } as const;
			const state = on(
				{ kind: 'remember', promiseId: 0 },
				{ promises: [cell] },
			);
			const outcome = continueWith(state, { type: 'symbol', name: 'outer' });
			expect(outcome).toMatchObject({
				kind: 'remember',
				promise: { type: 'promise', id: 0 },
				value: inner,
				origin: null,
			});
			expect(state.promises[0]).toBe(cell);
			expect(outcome.state.control).toStrictEqual(handing(inner));
		});

		it('remember of the second promise → its own cell, its own id', () => {
			const state = on(
				{ kind: 'remember', promiseId: 1 },
				{
					promises: [
						{ forced: true, value: int(1) },
						{ forced: false, expression: E1, frameId: 0 },
					],
				},
			);
			expect(continueWith(state, int(2))).toMatchObject({
				promise: { type: 'promise', id: 1 },
				value: int(2),
				origin: E1.path,
			});
			expect(state.promises[1]).toStrictEqual({ forced: true, value: int(2) });
		});

		it('cons-stream with promises and pairs already made → the next ids; in its frame', () => {
			const source = '(cons-stream 1 (f))';
			const state = on(
				{
					kind: 'cons-stream',
					frameId: 1,
					cdr: locate(source, item('$.0', 2)),
				},
				{
					frames: [frame(0, null), frame(1, 0)],
					promises: [{ forced: true, value: int(0) }],
					heap: [{ car: int(0), cdr: { type: 'empty-list' } }],
				},
			);
			expect(continueWith(state, int(1))).toMatchObject({
				promise: { id: 1 },
				pair: { id: 1 },
				frameId: 1,
			});
			expect(state.promises[1]).toMatchObject({ frameId: 1 });
		});

		it('cons-stream deeper in a program → its origin the form’s own path', () => {
			const cdr = locate(
				'(define s (cons-stream 1 (f)))',
				item(item('$.0', 2), 2),
			);
			expect(
				continueWith(on({ kind: 'cons-stream', frameId: 0, cdr }), int(1)),
			).toMatchObject({ origin: item('$.0', 2) });
		});

		it('top, form 0, work below it → its origin $.0, the stack left at that work', () => {
			const below: ContinuationStack = {
				head: { kind: 'sequence', frameId: 0, remaining: [E1] },
				tail: null,
			};
			const outcome = continueWith(
				stateOf({
					stack: {
						head: { kind: 'top', formIndex: 0, definition: false },
						tail: below,
					},
				}),
				int(1),
			);
			expect(outcome).toMatchObject({
				kind: 'value',
				formIndex: 0,
				origin: '$.0',
			});
			expect(outcome.state.stack).toBe(below);
		});

		it('return of other ids → each carried as it is', () => {
			expect(
				continueWith(
					on({ kind: 'return', procedureId: 0, frameId: 3, callerFrameId: 2 }),
					int(1),
				),
			).toMatchObject({
				kind: 'return',
				procedureId: 0,
				frameId: 3,
				callerFrameId: 2,
			});
		});

		it('assign, bound in the work’s own frame → changed there', () => {
			const state = on(
				{ kind: 'assign', frameId: 1, name: 'm', origin: '$.1' },
				{ frames: [frame(0, null, { m: int(0) }), frame(1, 0, { m: int(5) })] },
			);
			expect(continueWith(state, int(6))).toMatchObject({
				kind: 'assign',
				frameId: 1,
				name: 'm',
				origin: '$.1',
			});
			expect(state.frames[1].bindings.m).toStrictEqual(int(6));
			expect(state.frames[0].bindings.m).toStrictEqual(int(0));
		});

		it('define of y at another origin → the moment names y there', () => {
			expect(
				continueWith(
					on({ kind: 'define', frameId: 0, name: 'y', origin: '$.4' }),
					int(2),
				),
			).toMatchObject({ kind: 'define', name: 'y', origin: '$.4' });
		});

		it('cond in frame 1 at $.4, an ordinary clause next → the pushed cond and its test carry both', () => {
			const source = '(cond (p 1) (q 3))';
			const second = item('$.0', 2);
			const outcome = continueWith(
				on(
					{
						kind: 'cond',
						frameId: 1,
						body: [locate(source, item(item('$.0', 1), 1))],
						remaining: [locate(source, second)],
						origin: '$.4',
					},
					{ frames: [frame(0, null), frame(1, 0)] },
				),
				FALSE,
			);
			expect(outcome.state.stack?.head).toMatchObject({
				kind: 'cond',
				frameId: 1,
				origin: '$.4',
			});
			expect(outcome.state.control).toStrictEqual(
				evaluate(locate(source, item(second, 0)), 1),
			);
		});

		it('the pushed arrays of a cond, a let, a sequence and an and, and a let moment’s values, are frozen', () => {
			const source = '(cond (p 1) (q 3 4) (else 5))';
			const cond = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [],
					remaining: [
						locate(source, item('$.0', 2)),
						locate(source, item('$.0', 3)),
					],
					origin: '$.0',
				}),
				FALSE,
			).state.stack?.head;
			const letWork = continueWith(
				on({
					kind: 'let',
					frameId: 0,
					names: ['a', 'b', 'c'],
					evaluated: [],
					remaining: [E2, E3],
					body: [E1],
					origin: '$.0',
				}),
				int(1),
			).state.stack?.head;
			const sequence = continueWith(
				on({ kind: 'sequence', frameId: 0, remaining: [E1, E2, E3] }),
				int(1),
			).state.stack?.head;
			const andWork = continueWith(
				on({ kind: 'and', frameId: 0, remaining: [E1, E2, E3] }),
				TRUE,
			).state.stack?.head;
			const letMoment = continueWith(
				on({
					kind: 'let',
					frameId: 0,
					names: ['a'],
					evaluated: [],
					remaining: [],
					body: [E1],
					origin: '$.0',
				}),
				int(1),
			);
			expect(cond?.kind).toBe('cond');
			expect(letWork?.kind).toBe('let');
			expect(sequence?.kind).toBe('sequence');
			expect(andWork?.kind).toBe('and');
			expect(letMoment.kind).toBe('let');
			expect(
				[
					cond?.kind === 'cond' && cond.body,
					cond?.kind === 'cond' && cond.remaining,
					letWork?.kind === 'let' && letWork.evaluated,
					letWork?.kind === 'let' && letWork.remaining,
					sequence?.kind === 'sequence' && sequence.remaining,
					andWork?.kind === 'and' && andWork.remaining,
					letMoment.kind === 'let' && letMoment.values,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});
	});

	describe('boundaries — truth, size', () => {
		it('cond, false, a clause headed by the string "else" next → an ordinary clause: its test next', () => {
			const source = '(cond (p 1) ("else" 7))';
			const second = item('$.0', 2);
			const outcome = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [locate(source, item(item('$.0', 1), 1))],
					remaining: [locate(source, second)],
					origin: '$.0',
				}),
				FALSE,
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(locate(source, item(second, 0)), 0),
			);
			expect(outcome.state.stack?.head.kind).toBe('cond');
		});

		it('only #f is false: 0, (), "" and the unspecified value are true', () => {
			for (const value of [
				int(0),
				{ type: 'empty-list' } as const,
				{ type: 'string', value: '' } as const,
				UNSPECIFIED,
			]) {
				expect(
					continueWith(
						on({ kind: 'if', frameId: 0, consequent: E1, alternative: E2 }),
						value,
					).state.control,
				).toStrictEqual(evaluate(E1, 0));
			}
		});

		it('#t is true for or: handed on', () => {
			expect(
				continueWith(on({ kind: 'or', frameId: 0, remaining: [E1] }), TRUE)
					.state.control,
			).toStrictEqual(handing(TRUE));
		});

		it('or with nothing remaining, #f → #f handed on', () => {
			expect(
				continueWith(on({ kind: 'or', frameId: 0, remaining: [] }), FALSE).state
					.control,
			).toStrictEqual(handing(FALSE));
		});

		it('a cond clause of a test and ten thousand expressions → all ten thousand held as its body', () => {
			const source = `(cond (p 1) (q ${Array.from({ length: 10_000 }, () => '1').join(' ')}))`;
			const head = continueWith(
				on({
					kind: 'cond',
					frameId: 0,
					body: [],
					remaining: [locate(source, item('$.0', 2))],
					origin: '$.0',
				}),
				FALSE,
			).state.stack?.head;
			expect(head?.kind === 'cond' && head.body).toHaveLength(10_000);
		});

		it('a let of no name, its value list empty, is never a let work: one name, one value', () => {
			const state = on({
				kind: 'let',
				frameId: 0,
				names: ['only'],
				evaluated: [],
				remaining: [],
				body: [E1],
				origin: '$.0',
			});
			expect(continueWith(state, FALSE)).toMatchObject({
				kind: 'let',
				names: ['only'],
				values: [FALSE],
			});
		});
	});

	describe('interfaces — the state after, purity, freezing', () => {
		it('a new state keeps the program, the form index, the stores and nextProcedureId', () => {
			for (const work of [
				{ kind: 'if', frameId: 0, consequent: E1, alternative: null },
				{ kind: 'sequence', frameId: 0, remaining: [E1] },
				{ kind: 'define', frameId: 0, name: 'x', origin: '$.0' },
				{ kind: 'return', procedureId: 0, frameId: 0, callerFrameId: 0 },
			] satisfies Continuation[]) {
				const state = on(work, {
					program: (read('1') as ReadSuccess).datums,
					formIndex: 3,
				});
				const after = continueWith(state, int(1)).state;
				expect(after).not.toBe(state);
				expect(after.program).toBe(state.program);
				expect(after.formIndex).toBe(3);
				expect(after.frames).toBe(state.frames);
				expect(after.promises).toBe(state.promises);
				expect(after.heap).toBe(state.heap);
				expect(after.nextProcedureId).toBe(4);
			}
		});

		it('the outcome, the state, the control, a pushed node and its continuation’s arrays are frozen', () => {
			const outcome = continueWith(
				on({
					kind: 'operands',
					frameId: 0,
					rule: 'call',
					evaluated: [],
					remaining: [E1, E2],
					origin: '$.0',
				}),
				int(1),
			);
			const stack = outcome.state.stack;
			expect(stack?.head.kind).toBe('operands');
			expect(
				[
					outcome,
					outcome.state,
					outcome.state.control,
					stack,
					stack?.head,
					stack?.head.kind === 'operands' && stack.head.evaluated,
					stack?.head.kind === 'operands' && stack.head.remaining,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});

		it('the values a rule builds are frozen', () => {
			const built = [
				continueWith(
					on({ kind: 'define', frameId: 0, name: 'x', origin: '$.0' }),
					int(1),
				),
				continueWith(
					on({ kind: 'if', frameId: 0, consequent: E1, alternative: null }),
					FALSE,
				),
				continueWith(
					on(
						{ kind: 'assign', frameId: 0, name: 'n', origin: '$.0' },
						{ frames: [frame(0, null, { n: int(0) })] },
					),
					int(1),
				),
			];
			for (const outcome of built) {
				const control = outcome.state.control;
				expect(control?.kind).toBe('continue');
				expect(
					control?.kind === 'continue' && Object.isFrozen(control.value),
				).toBe(true);
			}
		});

		it('a delay and a remember: the cell, the reference and the description frozen', () => {
			const delayState = on({
				kind: 'cons-stream',
				frameId: 0,
				cdr: locate('(cons-stream 1 2)', item('$.0', 2)),
			});
			const delay = continueWith(delayState, int(1));
			const remember = continueWith(
				on(
					{ kind: 'remember', promiseId: 0 },
					{ promises: [{ forced: false, expression: E1, frameId: 0 }] },
				),
				int(2),
			);
			expect(delay.kind).toBe('delay');
			expect(remember.kind).toBe('remember');
			expect(
				[
					delayState.promises[0],
					delay.kind === 'delay' && delay.promise,
					delay.kind === 'delay' && delay.pair,
					remember.kind === 'remember' && remember.promise,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});

		it('moves write no store', () => {
			const state = stateOf();
			for (const work of [
				{ kind: 'if', frameId: 0, consequent: E1, alternative: E2 },
				{ kind: 'and', frameId: 0, remaining: [E1, E2] },
				{ kind: 'sequence', frameId: 0, remaining: [E1] },
				{
					kind: 'operands',
					frameId: 0,
					rule: 'call',
					evaluated: [],
					remaining: [E1],
					origin: '$.0',
				},
			] satisfies Continuation[]) {
				continueWith({ ...state, stack: { head: work, tail: BELOW } }, int(1));
			}
			expect(state.frames).toHaveLength(1);
			expect(state.promises).toHaveLength(0);
			expect(state.heap).toHaveLength(0);
		});

		it('an assign failure writes nothing', () => {
			const frames = [frame(0, null)];
			const before = frames[0];
			continueWith(
				on(
					{ kind: 'assign', frameId: 0, name: 'zzz', origin: '$.0' },
					{ frames },
				),
				int(1),
			);
			expect(frames).toHaveLength(1);
			expect(frames[0]).toBe(before);
		});

		it('the remember description is a new object, not one the program holds', () => {
			const reference: PromiseReference = { type: 'promise', id: 0 };
			const heap: Cell[] = [{ car: reference, cdr: { type: 'empty-list' } }];
			const outcome = continueWith(
				on(
					{ kind: 'remember', promiseId: 0 },
					{ heap, promises: [{ forced: false, expression: E1, frameId: 0 }] },
				),
				int(1),
			);
			expect(outcome.kind).toBe('remember');
			expect(outcome.kind === 'remember' && outcome.promise).not.toBe(
				reference,
			);
		});
	});

	describe('exceptions — defects throw, writing nothing', () => {
		it('an empty stack → throws', () => {
			expect(() => continueWith(stateOf(), int(1))).toThrow();
		});

		it('a cond clause that is not a list ending in () → throws', () => {
			expect(() =>
				continueWith(
					on({
						kind: 'cond',
						frameId: 0,
						body: [],
						remaining: [locate('(cond (p . 1))', item('$.0', 1))],
						origin: '$.0',
					}),
					FALSE,
				),
			).toThrow();
		});

		it('an empty cond clause → throws', () => {
			expect(() =>
				continueWith(
					on({
						kind: 'cond',
						frameId: 0,
						body: [],
						remaining: [{ datum: null, path: '$.0.1.0' }],
						origin: '$.0',
					}),
					FALSE,
				),
			).toThrow();
		});

		it('an else clause with no expression → throws', () => {
			expect(() =>
				continueWith(
					on({
						kind: 'cond',
						frameId: 0,
						body: [],
						remaining: [locate('(cond (p 1) (else))', item('$.0', 2))],
						origin: '$.0',
					}),
					FALSE,
				),
			).toThrow();
		});

		it('a define in a frame the store lacks → throws, writing nothing', () => {
			const state = on({
				kind: 'define',
				frameId: 3,
				name: 'x',
				origin: '$.0',
			});
			expect(() => continueWith(state, int(1))).toThrow();
			expect(state.frames).toHaveLength(1);
		});

		it('a remember of a promise the store lacks → throws', () => {
			expect(() =>
				continueWith(on({ kind: 'remember', promiseId: 2 }), int(1)),
			).toThrow();
		});

		it('a let whose frame the store lacks → throws, no frame appended', () => {
			const state = on({
				kind: 'let',
				frameId: 4,
				names: ['a'],
				evaluated: [],
				remaining: [],
				body: [E1],
				origin: '$.0',
			});
			expect(() => continueWith(state, int(1))).toThrow();
			expect(state.frames).toHaveLength(1);
		});
	});
});
