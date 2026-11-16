import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { Datum, ReadSuccess } from '../../reading/types.js';
import evalExpression from '../eval-expression.js';
import type ContinuationStack from '../types/continuation-stack.js';
import type Continuation from '../types/continuation.js';
import type EnvironmentValue from '../types/environment-value.js';
import type Frame from '../types/frame.js';
import type LocatedDatum from '../types/located-datum.js';
import type MachineState from '../types/machine-state.js';
import type StepOutcome from '../types/step-outcome.js';

// WHY read the source: datums written out by hand as nested pairs hide the
// expression a row is about; every source here reads, so the cast holds.
const datums = (source: string): readonly Datum[] =>
	(read(source) as ReadSuccess).datums;

/** The path of the item at index `k` of the list at `path`. */
const item = (path: string, k: number): string => `${path}${'.1'.repeat(k)}.0`;

/** The located datum at `path` (`$.<n>` then `.0`/`.1` steps) of `source`. */
function locate(source: string, path = '$.0'): LocatedDatum {
	const [, index, ...steps] = path.split('.');
	let datum: Datum = datums(source)[Number(index)];
	for (const step of steps) {
		datum = (datum as readonly [Datum, Datum])[step === '0' ? 0 : 1];
	}
	return { datum, path };
}

const int = (value: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(value),
});

const global = (bindings: Record<string, EnvironmentValue> = {}): Frame => ({
	id: 0,
	parent: null,
	bindings,
});

/** A state with every field but those given at a neutral value. */
function stateOf(fields: Partial<MachineState> = {}): MachineState {
	return {
		program: [],
		formIndex: 0,
		control: null,
		stack: null,
		frames: [global()],
		promises: [],
		heap: [],
		nextProcedureId: 0,
		...fields,
	};
}

const push = (
	head: Continuation,
	tail: ContinuationStack = null,
): ContinuationStack => ({ head, tail });

/** Step `source`'s first datum, at `$.0`, in frame `frameId`. */
function step(
	source: string,
	state: MachineState = stateOf(),
	frameId = 0,
): StepOutcome {
	return evalExpression(state, locate(source), frameId);
}

const evaluate = (source: string, path: string, frameId = 0) => ({
	kind: 'evaluate',
	expression: locate(source, path),
	frameId,
});

describe('evalExpression', () => {
	describe('zero — the forms with nothing to evaluate', () => {
		it('an integer → a move handing on its value, nothing pushed', () => {
			const state = stateOf();
			const outcome = step('5', state);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: int(5),
			});
			expect(outcome.state.stack).toBe(state.stack);
		});

		it('(cond) → a move handing on the unspecified value', () => {
			const outcome = step('(cond)');
			expect(outcome.kind).toBe('move');
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: { type: 'unspecified' },
			});
		});

		it('(and) → #t, (or) → #f', () => {
			expect(step('(and)').state.control).toStrictEqual({
				kind: 'continue',
				value: { type: 'boolean', value: true },
			});
			expect(step('(or)').state.control).toStrictEqual({
				kind: 'continue',
				value: { type: 'boolean', value: false },
			});
		});

		it('a name no frame binds → unbound-name at the name, the state given', () => {
			const state = stateOf();
			const outcome = step('x', state);
			expect(outcome).toStrictEqual({
				kind: 'error',
				failure: {
					kind: 'unbound-name',
					message: 'Unbound variable: x',
					origin: '$.0',
				},
				state,
			});
			expect(outcome.state).toBe(state);
		});

		it('apply or force as a name → unbound, the message saying it is an operator only', () => {
			expect(step('apply')).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'unbound-name',
					message:
						'Unbound variable: apply (the machine knows apply only as an operator)',
					origin: '$.0',
				},
			});
			expect(step('force')).toMatchObject({
				failure: {
					message:
						'Unbound variable: force (the machine knows force only as an operator)',
				},
			});
		});

		it('(let () 1) → a let moment: a frame with no binding, then its body there', () => {
			const state = stateOf();
			const outcome = step('(let () 1)', state);
			expect(outcome).toMatchObject({
				kind: 'let',
				frameId: 1,
				parent: 0,
				names: [],
				values: [],
				origin: '$.0',
			});
			expect(state.frames).toHaveLength(2);
			expect(state.frames[1]).toStrictEqual({
				id: 1,
				parent: 0,
				bindings: Object.create(null),
			});
			expect(outcome.state.control).toStrictEqual(
				evaluate('(let () 1)', item('$.0', 2), 1),
			);
			expect(outcome.state.stack).toBe(state.stack);
		});

		it('(force) and (apply) → an arity failure at the combination', () => {
			expect(step('(force)')).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'arity',
					message: 'force: given 0 arguments but needs 1',
					origin: '$.0',
				},
			});
			expect(step('(apply)')).toMatchObject({
				kind: 'error',
				failure: {
					kind: 'arity',
					message: 'apply: given 0 arguments but needs at least 2',
					origin: '$.0',
				},
			});
		});
	});

	describe('one — each rule once', () => {
		it('a decimal, a string, a boolean → each its value', () => {
			expect(step('1.5').state.control).toStrictEqual({
				kind: 'continue',
				value: { type: 'inexact-real', value: 1.5 },
			});
			expect(step('"hi"').state.control).toStrictEqual({
				kind: 'continue',
				value: { type: 'string', value: 'hi' },
			});
			expect(step('#f').state.control).toStrictEqual({
				kind: 'continue',
				value: { type: 'boolean', value: false },
			});
		});

		it('a name bound in the frame → a lookup moment, 0 hops, the value itself', () => {
			const value = int(1);
			const outcome = step('x', stateOf({ frames: [global({ x: value })] }));
			expect(outcome).toMatchObject({
				kind: 'lookup',
				name: 'x',
				value,
				frameId: 0,
				foundIn: 0,
				hops: 0,
				origin: '$.0',
			});
			expect(outcome.kind === 'lookup' && outcome.value).toBe(value);
			expect(outcome.state.control).toStrictEqual({ kind: 'continue', value });
			expect(
				outcome.state.control?.kind === 'continue' &&
					outcome.state.control.value,
			).toBe(value);
		});

		it('a name bound one frame up → looked up in 1, found in 0, 1 hop', () => {
			const outcome = step(
				'n',
				stateOf({
					frames: [global({ n: int(5) }), { id: 1, parent: 0, bindings: {} }],
				}),
				1,
			);
			expect(outcome).toMatchObject({
				kind: 'lookup',
				frameId: 1,
				foundIn: 0,
				hops: 1,
			});
		});

		it('a primitive → found in null, the frames on the chain as hops', () => {
			expect(step('car')).toMatchObject({
				kind: 'lookup',
				name: 'car',
				value: { type: 'primitive', name: 'car' },
				frameId: 0,
				foundIn: null,
				hops: 1,
			});
		});

		it("'(1 2) → a move handing on a new list on the heap", () => {
			const state = stateOf();
			const outcome = step("'(1 2)", state);
			expect(outcome.kind).toBe('move');
			expect(state.heap).toHaveLength(2);
			const control = outcome.state.control;
			expect(control?.kind).toBe('continue');
			const value = control?.kind === 'continue' ? control.value : null;
			expect(value).toMatchObject({ type: 'pair' });
			const id = (value as { id: number }).id;
			expect(state.heap[id]).toMatchObject({ car: int(1) });
		});

		it("'a → the symbol a", () => {
			expect(step("'a").state.control).toStrictEqual({
				kind: 'continue',
				value: { type: 'symbol', name: 'a' },
			});
		});

		it('(lambda (x) x) → a procedure moment: an anonymous closure, handed on', () => {
			const source = '(lambda (x) x)';
			const outcome = step(source);
			const closure = {
				type: 'closure',
				id: 0,
				name: null,
				parameters: ['x'],
				body: [locate(source, item('$.0', 2))],
				frameId: 0,
				origin: '$.0',
			};
			expect(outcome).toMatchObject({
				kind: 'procedure',
				closure,
				origin: '$.0',
			});
			expect(outcome.state.nextProcedureId).toBe(1);
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: closure,
			});
			expect(
				outcome.kind === 'procedure' &&
					outcome.state.control?.kind === 'continue' &&
					outcome.state.control.value,
			).toBe(outcome.kind === 'procedure' && outcome.closure);
		});

		it('a lambda takes the id state.nextProcedureId, and the next is one more', () => {
			const outcome = step('(lambda () 1)', stateOf({ nextProcedureId: 7 }));
			expect(outcome).toMatchObject({ kind: 'procedure', closure: { id: 7 } });
			expect(outcome.state.nextProcedureId).toBe(8);
		});

		it("a lambda that is a define's value expression → named by it", () => {
			const source = '(define f (lambda (x) x))';
			const lambda = locate(source, item('$.0', 2));
			const state = stateOf({
				stack: push({ kind: 'define', frameId: 0, name: 'f', origin: '$.0' }),
			});
			expect(evalExpression(state, lambda, 0)).toMatchObject({
				kind: 'procedure',
				closure: { name: 'f', origin: item('$.0', 2) },
				origin: item('$.0', 2),
			});
		});

		it('(define (sq x) (* x x)) → a procedure moment named sq, its define pushed', () => {
			const source = '(define (sq x) (* x x))';
			const state = stateOf({
				stack: push({ kind: 'top', formIndex: 0, definition: true }),
			});
			const outcome = step(source, state);
			const closure = {
				type: 'closure',
				id: 0,
				name: 'sq',
				parameters: ['x'],
				body: [locate(source, item('$.0', 2))],
				frameId: 0,
				origin: '$.0',
			};
			expect(outcome).toMatchObject({
				kind: 'procedure',
				closure,
				origin: '$.0',
			});
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'define', frameId: 0, name: 'sq', origin: '$.0' },
				tail: state.stack,
			});
			expect(outcome.state.stack?.tail).toBe(state.stack);
			expect(outcome.state.control).toStrictEqual({
				kind: 'continue',
				value: closure,
			});
			expect(outcome.state.nextProcedureId).toBe(1);
		});

		it('(define x 5) → a move: its define pushed, its expression next', () => {
			const source = '(define x 5)';
			const outcome = step(source);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual(
				push({ kind: 'define', frameId: 0, name: 'x', origin: '$.0' }),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 2)),
			);
		});

		it('(set! x 5) → a move: its assign pushed, its expression next', () => {
			const source = '(set! x 5)';
			const outcome = step(source);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual(
				push({ kind: 'assign', frameId: 0, name: 'x', origin: '$.0' }),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 2)),
			);
		});

		it('(if p c) → its if pushed, no alternative; the test next', () => {
			const source = '(if p c)';
			const outcome = step(source);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'if',
					frameId: 0,
					consequent: locate(source, item('$.0', 2)),
					alternative: null,
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 1)),
			);
		});

		it('(if p c a) → the alternative held', () => {
			const source = '(if p c a)';
			expect(step(source).state.stack?.head).toStrictEqual({
				kind: 'if',
				frameId: 0,
				consequent: locate(source, item('$.0', 2)),
				alternative: locate(source, item('$.0', 3)),
			});
		});

		it('(cond (else 7)) → its one expression next, nothing pushed', () => {
			const source = '(cond (else 7))';
			const state = stateOf();
			const outcome = step(source, state);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toBe(state.stack);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item(item('$.0', 1), 1)),
			);
		});

		it('(cond (p 1) (else 2)) → its cond pushed, the first test next', () => {
			const source = '(cond (p 1) (else 2))';
			const outcome = step(source);
			const clause = item('$.0', 1);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'cond',
					frameId: 0,
					body: [locate(source, item(clause, 1))],
					remaining: [locate(source, item('$.0', 2))],
					origin: '$.0',
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item(clause, 0)),
			);
		});

		it('(cond (p)) → a clause of a test alone: an empty body', () => {
			expect(step('(cond (p))').state.stack?.head).toMatchObject({
				kind: 'cond',
				body: [],
				remaining: [],
			});
		});

		it('(and a) and (or a) → the one operand next, nothing pushed', () => {
			for (const source of ['(and a)', '(or a)']) {
				const state = stateOf();
				const outcome = step(source, state);
				expect(outcome.kind).toBe('move');
				expect(outcome.state.stack).toBe(state.stack);
				expect(outcome.state.control).toStrictEqual(
					evaluate(source, item('$.0', 1)),
				);
			}
		});

		it('(begin 1) → its one expression next, nothing pushed', () => {
			const state = stateOf();
			const outcome = step('(begin 1)', state);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toBe(state.stack);
			expect(outcome.state.control).toStrictEqual(
				evaluate('(begin 1)', item('$.0', 1)),
			);
		});

		it('(let ((a 1)) a) → its let pushed, the binding expression next', () => {
			const source = '(let ((a 1)) a)';
			const outcome = step(source);
			const bindings = item('$.0', 1);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'let',
					frameId: 0,
					names: ['a'],
					evaluated: [],
					remaining: [],
					body: [locate(source, item('$.0', 2))],
					origin: '$.0',
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item(item(bindings, 0), 1)),
			);
		});

		it('(delay (* 6 7)) → a delay moment: a new promise of its expression, handed on', () => {
			const source = '(delay (* 6 7))';
			const state = stateOf();
			const outcome = step(source, state);
			expect(outcome).toMatchObject({
				kind: 'delay',
				promise: { type: 'promise', id: 0 },
				frameId: 0,
				pair: null,
				origin: '$.0',
			});
			expect(state.promises).toStrictEqual([
				{
					forced: false,
					expression: locate(source, item('$.0', 1)),
					frameId: 0,
				},
			]);
			expect(
				outcome.kind === 'delay' &&
					outcome.state.control?.kind === 'continue' &&
					outcome.state.control.value,
			).toBe(outcome.kind === 'delay' && outcome.promise);
		});

		it('(cons-stream 1 (f)) → its cons-stream pushed, the car next', () => {
			const source = '(cons-stream 1 (f))';
			const outcome = step(source);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'cons-stream',
					frameId: 0,
					cdr: locate(source, item('$.0', 2)),
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 1)),
			);
		});

		it('(f 1 2) → its operands pushed, rule call, the operator next', () => {
			const source = '(f 1 2)';
			const outcome = step(source);
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'operands',
					frameId: 0,
					rule: 'call',
					evaluated: [],
					remaining: [
						locate(source, item('$.0', 1)),
						locate(source, item('$.0', 2)),
					],
					origin: '$.0',
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 0)),
			);
		});

		it('(force p), force unbound → rule force, the operand next, the operator never evaluated', () => {
			const source = '(force p)';
			const outcome = step(source);
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'operands',
					frameId: 0,
					rule: 'force',
					evaluated: [],
					remaining: [],
					origin: '$.0',
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 1)),
			);
		});
	});

	describe('many — several items, frames and stacks', () => {
		it('(begin 1 2 3) → a sequence of the rest pushed, the first next', () => {
			const source = '(begin 1 2 3)';
			const outcome = step(source);
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'sequence',
					frameId: 0,
					remaining: [
						locate(source, item('$.0', 2)),
						locate(source, item('$.0', 3)),
					],
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 1)),
			);
		});

		it('(cond (else 1 2)) → the else body as a sequence', () => {
			const source = '(cond (else 1 2))';
			const clause = item('$.0', 1);
			const outcome = step(source);
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'sequence',
					frameId: 0,
					remaining: [locate(source, item(clause, 2))],
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item(clause, 1)),
			);
		});

		it('(cond (p 1 2) (q 3) (else 4)) → the body and every later clause held', () => {
			const source = '(cond (p 1 2) (q 3) (else 4))';
			const clause = item('$.0', 1);
			expect(step(source).state.stack?.head).toStrictEqual({
				kind: 'cond',
				frameId: 0,
				body: [
					locate(source, item(clause, 1)),
					locate(source, item(clause, 2)),
				],
				remaining: [
					locate(source, item('$.0', 2)),
					locate(source, item('$.0', 3)),
				],
				origin: '$.0',
			});
		});

		it('(and a b c), (or a b c) → the rest held, the first next', () => {
			for (const kind of ['and', 'or'] as const) {
				const source = `(${kind} a b c)`;
				const outcome = step(source);
				expect(outcome.state.stack).toStrictEqual(
					push({
						kind,
						frameId: 0,
						remaining: [
							locate(source, item('$.0', 2)),
							locate(source, item('$.0', 3)),
						],
					}),
				);
				expect(outcome.state.control).toStrictEqual(
					evaluate(source, item('$.0', 1)),
				);
			}
		});

		it('(let () 1 2) → the new frame, the body as a sequence in it', () => {
			const source = '(let () 1 2)';
			const outcome = step(source);
			expect(outcome.state.stack).toStrictEqual(
				push({
					kind: 'sequence',
					frameId: 1,
					remaining: [locate(source, item('$.0', 3))],
				}),
			);
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 2), 1),
			);
		});

		it('(let ((a 1) (b 2)) a b) → every name, the later expressions, the whole body', () => {
			const source = '(let ((a 1) (b 2)) a b)';
			const bindings = item('$.0', 1);
			expect(step(source).state.stack?.head).toStrictEqual({
				kind: 'let',
				frameId: 0,
				names: ['a', 'b'],
				evaluated: [],
				remaining: [locate(source, item(item(bindings, 1), 1))],
				body: [locate(source, item('$.0', 2)), locate(source, item('$.0', 3))],
				origin: '$.0',
			});
		});

		it('(define (f a b) 1 2) → every parameter, the whole body', () => {
			const source = '(define (f a b) 1 2)';
			expect(step(source)).toMatchObject({
				kind: 'procedure',
				closure: {
					name: 'f',
					parameters: ['a', 'b'],
					body: [
						locate(source, item('$.0', 2)),
						locate(source, item('$.0', 3)),
					],
				},
			});
		});

		it('(apply f 1 l), apply unbound → rule apply, the operands after the first held', () => {
			const source = '(apply f 1 l)';
			const outcome = step(source);
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'operands',
				frameId: 0,
				rule: 'apply',
				evaluated: [],
				remaining: [
					locate(source, item('$.0', 2)),
					locate(source, item('$.0', 3)),
				],
				origin: '$.0',
			});
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 1)),
			);
		});

		it('force a program binds → rule call: the operator evaluated like any name', () => {
			const source = '(force p)';
			const outcome = step(
				source,
				stateOf({ frames: [global({ force: int(1) })] }),
			);
			expect(outcome.state.stack?.head).toMatchObject({
				kind: 'operands',
				rule: 'call',
				remaining: [locate(source, item('$.0', 1))],
			});
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 0)),
			);
		});

		it('apply bound one frame up → rule call', () => {
			const outcome = step(
				'(apply f l)',
				stateOf({
					frames: [
						global({ apply: int(1) }),
						{ id: 1, parent: 0, bindings: {} },
					],
				}),
				1,
			);
			expect(outcome.state.stack?.head).toMatchObject({ rule: 'call' });
		});

		it('((lambda (x) x) 1) → rule call, the lambda form next', () => {
			const source = '((lambda (x) x) 1)';
			const outcome = step(source);
			expect(outcome.state.stack?.head).toMatchObject({
				kind: 'operands',
				rule: 'call',
			});
			expect(outcome.state.control).toStrictEqual(
				evaluate(source, item('$.0', 0)),
			);
		});

		it('every continuation names the frame it was evaluated in', () => {
			const frames: Frame[] = [
				global(),
				{ id: 1, parent: 0, bindings: {} },
				{ id: 2, parent: 1, bindings: {} },
			];
			for (const source of [
				'(define x 1)',
				'(set! x 1)',
				'(if p 1)',
				'(cond (p 1))',
				'(and a b)',
				'(or a b)',
				'(begin 1 2)',
				'(let ((a 1)) a)',
				'(cons-stream 1 2)',
				'(f 1)',
				'(force p)',
				'(apply f l)',
			]) {
				const outcome = step(source, stateOf({ frames: [...frames] }), 2);
				expect(outcome.state.stack?.head).toMatchObject({ frameId: 2 });
				expect(outcome.state.control).toMatchObject({ frameId: 2 });
			}
		});

		it('a lambda and a delay in frame 2 → made in frame 2', () => {
			const frames: Frame[] = [
				global(),
				{ id: 1, parent: 0, bindings: {} },
				{ id: 2, parent: 1, bindings: {} },
			];
			expect(
				step('(lambda () 1)', stateOf({ frames: [...frames] }), 2),
			).toMatchObject({ closure: { frameId: 2 } });
			const state = stateOf({ frames: [...frames] });
			expect(step('(delay 1)', state, 2)).toMatchObject({ frameId: 2 });
			expect(state.promises[0]).toMatchObject({ frameId: 2 });
		});

		it('(let () 1) in frame 2 → the new frame extends frame 2', () => {
			const state = stateOf({
				frames: [
					global(),
					{ id: 1, parent: 0, bindings: {} },
					{ id: 2, parent: 1, bindings: {} },
				],
			});
			expect(step('(let () 1)', state, 2)).toMatchObject({
				kind: 'let',
				frameId: 3,
				parent: 2,
			});
			expect(state.frames[3]).toMatchObject({ id: 3, parent: 2 });
		});

		it('a name bound in two frames → the nearer binding', () => {
			const near = int(2);
			const outcome = step(
				'x',
				stateOf({
					frames: [
						global({ x: int(1) }),
						{ id: 1, parent: 0, bindings: { x: near } },
					],
				}),
				1,
			);
			expect(outcome).toMatchObject({ kind: 'lookup', foundIn: 1, hops: 0 });
			expect(outcome.kind === 'lookup' && outcome.value).toBe(near);
		});

		it('a second delay → id the store’s length; the first cell untouched', () => {
			const first = {
				forced: true,
				value: int(1),
			} as const;
			const state = stateOf({ promises: [first] });
			expect(step('(delay 2)', state)).toMatchObject({
				promise: { type: 'promise', id: 1 },
			});
			expect(state.promises).toHaveLength(2);
			expect(state.promises[0]).toBe(first);
		});

		it('a push onto work already waiting keeps the rest of the stack', () => {
			const stack = push({ kind: 'top', formIndex: 3, definition: false });
			const outcome = step('(f 1)', stateOf({ stack }));
			expect(outcome.state.stack?.tail).toBe(stack);
		});

		it('a lambda under a define of another path → anonymous', () => {
			const lambda = locate('(define f (lambda (x) x))', item('$.0', 2));
			const elsewhere = stateOf({
				stack: push({ kind: 'define', frameId: 0, name: 'f', origin: '$.1' }),
			});
			expect(evalExpression(elsewhere, lambda, 0)).toMatchObject({
				closure: { name: null },
			});
		});

		it("a lambda that is a set!'s value expression → anonymous", () => {
			const lambda = locate('(set! f (lambda (x) x))', item('$.0', 2));
			const state = stateOf({
				stack: push({ kind: 'assign', frameId: 0, name: 'f', origin: '$.0' }),
			});
			expect(evalExpression(state, lambda, 0)).toMatchObject({
				closure: { name: null },
			});
		});

		it('a lambda under other work, or none → anonymous', () => {
			const lambda = locate('(define f (lambda (x) x))', item('$.0', 2));
			const underLet = stateOf({
				stack: push({
					kind: 'let',
					frameId: 0,
					names: ['f'],
					evaluated: [],
					remaining: [],
					body: [lambda],
					origin: '$.0',
				}),
			});
			expect(evalExpression(underLet, lambda, 0)).toMatchObject({
				closure: { name: null },
			});
			expect(evalExpression(stateOf(), lambda, 0)).toMatchObject({
				closure: { name: null },
			});
		});

		it('a define work under the top waiting → the lambda named all the same', () => {
			const lambda = locate('(define g (lambda () 1))', item('$.0', 2));
			const state = stateOf({
				stack: push(
					{ kind: 'define', frameId: 0, name: 'g', origin: '$.0' },
					push({ kind: 'top', formIndex: 0, definition: true }),
				),
			});
			expect(evalExpression(state, lambda, 0)).toMatchObject({
				closure: { name: 'g' },
			});
		});
	});

	describe('boundaries — size, depth and spelling', () => {
		it('a combination of ten thousand operands → every operand held', () => {
			const source = `(f ${Array.from({ length: 10_000 }, () => '1').join(' ')})`;
			const outcome = step(source);
			const head = outcome.state.stack?.head;
			expect(head?.kind === 'operands' && head.remaining).toHaveLength(10_000);
		});

		it('a begin of ten thousand expressions → nine thousand nine hundred and ninety-nine held', () => {
			const source = `(begin ${Array.from({ length: 10_000 }, () => '1').join(' ')})`;
			const head = step(source).state.stack?.head;
			expect(head?.kind === 'sequence' && head.remaining).toHaveLength(9999);
		});

		it('a name bound ten thousand frames up → found, ten thousand hops', () => {
			const frames: Frame[] = [global({ x: int(1) })];
			for (let id = 1; id <= 10_000; id += 1) {
				frames.push({ id, parent: id - 1, bindings: {} });
			}
			expect(step('x', stateOf({ frames }), 10_000)).toMatchObject({
				kind: 'lookup',
				foundIn: 0,
				hops: 10_000,
			});
		});

		it('IF and Define are no keywords → names, combinations', () => {
			expect(step('IF')).toMatchObject({
				kind: 'error',
				failure: { kind: 'unbound-name' },
			});
			expect(step('(Define x 1)').state.stack?.head).toMatchObject({
				kind: 'operands',
				rule: 'call',
			});
		});

		it('(Force p) → rule call: only force as written is the rule', () => {
			expect(step('(Force p)').state.stack?.head).toMatchObject({
				rule: 'call',
			});
		});

		it('an unsupported keyword at the head → a combination here', () => {
			expect(step('(when 1 2)').state.stack?.head).toMatchObject({
				kind: 'operands',
				rule: 'call',
			});
		});

		it('a string that spells a keyword at the head → a combination: only a symbol is a keyword', () => {
			for (const source of ['("if" 1)', '("else" 1)', '("apply" f)']) {
				const outcome = step(source);
				expect(outcome.state.stack?.head).toMatchObject({
					kind: 'operands',
					rule: 'call',
				});
				expect(outcome.state.control).toStrictEqual(
					evaluate(source, item('$.0', 0)),
				);
			}
		});

		it('a cond clause headed by the string "else" → an ordinary clause, its cond pushed', () => {
			const source = '(cond ("else" 1))';
			expect(step(source).state.stack?.head).toMatchObject({
				kind: 'cond',
				body: [locate(source, item(item('$.0', 1), 1))],
			});
		});

		it('an empty list as the operator, or as a cond test → not checked again: gone on with', () => {
			const combination = '(() 1)';
			expect(step(combination).state.control).toStrictEqual(
				evaluate(combination, item('$.0', 0)),
			);
			const clause = '(cond (() 1))';
			expect(step(clause).state.control).toStrictEqual(
				evaluate(clause, item(item('$.0', 1), 0)),
			);
		});

		it('(apply f), one operand → rule apply, nothing more held', () => {
			expect(step('(apply f)').state.stack?.head).toMatchObject({
				rule: 'apply',
				remaining: [],
			});
		});

		it('(force 1 2) → rule force, the second operand held', () => {
			const source = '(force 1 2)';
			expect(step(source).state.stack?.head).toMatchObject({
				rule: 'force',
				remaining: [locate(source, item('$.0', 2))],
			});
		});
	});

	describe('interfaces — the state after, purity, freezing', () => {
		it('a new state keeps the program, the form index and the three stores', () => {
			for (const source of [
				'1',
				'x',
				'(f 1)',
				'(delay 1)',
				'(let () 1)',
				"'(1)",
			]) {
				const state = stateOf({
					program: datums('1 2'),
					formIndex: 1,
					frames: [global({ x: int(1) })],
				});
				const after = step(source, state).state;
				expect(after).not.toBe(state);
				expect(after.program).toBe(state.program);
				expect(after.formIndex).toBe(1);
				expect(after.frames).toBe(state.frames);
				expect(after.promises).toBe(state.promises);
				expect(after.heap).toBe(state.heap);
			}
		});

		it('only a closure moves nextProcedureId', () => {
			for (const source of [
				'1',
				'(f 1)',
				'(delay 1)',
				'(let () 1)',
				'(define x 1)',
			]) {
				expect(
					step(source, stateOf({ nextProcedureId: 4 })).state.nextProcedureId,
				).toBe(4);
			}
		});

		it('the outcome, the state, the control, the stack node, the continuation and its arrays are frozen', () => {
			const outcome = step('(f 1 2)');
			const head = outcome.state.stack?.head;
			expect(
				[
					outcome,
					outcome.state,
					outcome.state.control,
					outcome.state.stack,
					head,
					head?.kind === 'operands' && head.evaluated,
					head?.kind === 'operands' && head.remaining,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});

		it('a procedure moment: the closure and its arrays frozen', () => {
			const outcome = step('(lambda (x) x)');
			const closure = outcome.kind === 'procedure' ? outcome.closure : null;
			expect(
				[closure, closure?.parameters, closure?.body].every((part) =>
					Object.isFrozen(part),
				),
			).toBe(true);
		});

		it('a delay moment: the cell and the reference frozen', () => {
			const state = stateOf();
			const outcome = step('(delay 1)', state);
			expect(Object.isFrozen(state.promises[0])).toBe(true);
			expect(outcome.kind === 'delay' && Object.isFrozen(outcome.promise)).toBe(
				true,
			);
		});

		it('a let and a cond continuation: their arrays frozen', () => {
			const letWork = step('(let ((a 1) (b 2)) a)').state.stack?.head;
			const condWork = step('(cond (p 1) (else 2))').state.stack?.head;
			expect(
				[
					letWork?.kind === 'let' && letWork.names,
					letWork?.kind === 'let' && letWork.evaluated,
					letWork?.kind === 'let' && letWork.remaining,
					letWork?.kind === 'let' && letWork.body,
					condWork?.kind === 'cond' && condWork.body,
					condWork?.kind === 'cond' && condWork.remaining,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});

		it('the values a rule builds are frozen', () => {
			for (const source of ['(cond)', '(and)', '(or)']) {
				const control = step(source).state.control;
				expect(
					control?.kind === 'continue' && Object.isFrozen(control.value),
				).toBe(true);
			}
		});

		it('an error: the failure frozen, nothing written', () => {
			const state = stateOf();
			const outcome = step('x', state);
			expect(outcome.kind === 'error' && Object.isFrozen(outcome.failure)).toBe(
				true,
			);
			expect(state.frames).toHaveLength(1);
			expect(state.promises).toHaveLength(0);
			expect(state.heap).toHaveLength(0);
		});

		it('a quotation appends to the heap alone, no existing cell replaced', () => {
			const cell = { car: int(9), cdr: { type: 'empty-list' } } as const;
			const state = stateOf({ heap: [cell] });
			step("'(1 2 3)", state);
			expect(state.heap).toHaveLength(4);
			expect(state.heap[0]).toBe(cell);
			expect(state.frames).toHaveLength(1);
			expect(state.promises).toHaveLength(0);
		});

		it('a move that pushes writes no store', () => {
			const state = stateOf();
			for (const source of [
				'(f 1)',
				'(if 1 2)',
				'(define x 1)',
				'(cons-stream 1 2)',
			]) {
				step(source, state);
			}
			expect(state.frames).toHaveLength(1);
			expect(state.promises).toHaveLength(0);
			expect(state.heap).toHaveLength(0);
		});

		it('the located datums held are the program’s own datums', () => {
			const source = '(if p c a)';
			const expression = locate(source);
			const outcome = evalExpression(stateOf(), expression, 0);
			const head = outcome.state.stack?.head;
			const [, rest] = expression.datum as readonly [Datum, Datum];
			const [, afterTest] = rest as readonly [Datum, Datum];
			expect(head?.kind === 'if' && head.consequent.datum).toBe(
				(afterTest as readonly [Datum, Datum])[0],
			);
		});
	});

	describe('exceptions — defects throw, writing nothing', () => {
		it('() → a RangeError', () => {
			expect(() =>
				evalExpression(stateOf(), { datum: null, path: '$.0' }, 0),
			).toThrow(RangeError);
		});

		it('a list that does not end in () → a RangeError', () => {
			expect(() => step('(f . 1)')).toThrow(RangeError);
		});

		it('a list headed by else → a RangeError', () => {
			expect(() => step('(else 1)')).toThrow(RangeError);
		});

		it('a reserved keyword as a name → a RangeError', () => {
			for (const keyword of ['if', 'define', 'else', 'cons-stream']) {
				expect(() => step(keyword)).toThrow(RangeError);
			}
		});

		it('a reserved keyword where a form names a variable, a parameter or a binding → a RangeError', () => {
			for (const source of [
				'(define if 1)',
				'(set! define 1)',
				'(lambda (if) 1)',
				'(define (f else) 1)',
				'(let ((cond 1)) 1)',
			]) {
				const state = stateOf();
				expect(() => step(source, state)).toThrow(RangeError);
				expect(state.frames).toHaveLength(1);
			}
		});

		it('a special form missing an item its rule reads → a RangeError', () => {
			for (const source of [
				'(if)',
				'(quote)',
				'(define)',
				'(set! x)',
				'(delay)',
				'(begin)',
				'(lambda (x))',
				'(define (f))',
				'(let ((a 1)))',
				'(cons-stream 1)',
			]) {
				const state = stateOf();
				expect(() => step(source, state)).toThrow(RangeError);
				expect(state.frames).toHaveLength(1);
			}
		});

		it('(let ()) with no body → a RangeError, no frame appended', () => {
			const state = stateOf();
			expect(() => step('(let ())', state)).toThrow(RangeError);
			expect(state.frames).toHaveLength(1);
		});

		it('an apply or force operator, or a let with no bindings, in a frame the store lacks → throws, writing nothing', () => {
			for (const source of ['(apply f l)', '(force p)', '(let () 1)']) {
				const state = stateOf();
				expect(() => step(source, state, 5)).toThrow();
				expect(state.frames).toHaveLength(1);
			}
		});

		it('a name looked up in a frame the store lacks → throws', () => {
			expect(() => step('x', stateOf(), 5)).toThrow();
		});
	});
});
