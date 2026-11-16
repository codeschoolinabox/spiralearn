import { assert, describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { Datum, ReadSuccess } from '../../reading/types.js';
import continueWith from '../continue-with.js';
import evalExpression from '../eval-expression.js';
import loadProgram from '../load-program.js';
import step from '../step.js';
import type EnvironmentValue from '../types/environment-value.js';
import type MachineState from '../types/machine-state.js';
import type StepOutcome from '../types/step-outcome.js';
import writeEnvironmentValue from '../write-environment-value.js';

/** The path of the item at index `k` of the list at `path`. */
const item = (path: string, k: number): string => `${path}${'.1'.repeat(k)}.0`;

const program = (source: string) => (read(source) as ReadSuccess).datums;

/** The datum at `path` (`$.<n>` then `.0`/`.1` steps) of `source`. */
function datumAt(source: string, path: string): Datum {
	const [, index, ...steps] = path.split('.');
	let datum: Datum = program(source)[Number(index)];
	for (const at of steps) {
		datum = (datum as readonly [Datum, Datum])[at === '0' ? 0 : 1];
	}
	return datum;
}

const int = (value: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(value),
});

/** Every outcome of stepping `source` from its first state until done or error. */
function run(source: string, limit = 100_000): StepOutcome[] {
	const outcomes: StepOutcome[] = [];
	let state: MachineState = loadProgram(program(source));
	for (let count = 0; count < limit; count += 1) {
		const outcome = step(state);
		outcomes.push(outcome);
		if (outcome.kind === 'done' || outcome.kind === 'error') return outcomes;
		state = outcome.state;
	}
	throw new Error(`no end within ${limit} steps`);
}

/** The text of every `value` moment of a run, in order. */
function values(source: string, limit = 100_000): string[] {
	const outcomes = run(source, limit);
	const last = outcomes.at(-1)?.state;
	return outcomes
		.filter((outcome) => outcome.kind === 'value')
		.map((outcome) =>
			outcome.kind === 'value' && last !== undefined
				? writeEnvironmentValue(outcome.value, last.heap, last.promises)
				: '',
		);
}

describe('step', () => {
	describe('zero — no form, nothing left', () => {
		it('a program of no form → done at once, the state given', () => {
			const state = loadProgram([]);
			const outcome = step(state);
			expect(outcome).toStrictEqual({ kind: 'done', state });
			expect(outcome.state).toBe(state);
		});

		it('after the last form → done', () => {
			const state = { ...loadProgram(program('1')), formIndex: 0 };
			expect(step(state)).toMatchObject({ kind: 'done' });
		});
	});

	describe('one — taking up a form', () => {
		it('an expression form → a form moment, its top pushed, the form next in frame 0', () => {
			const source = '(+ 1 2)';
			const state = loadProgram(program(source));
			const outcome = step(state);
			expect(outcome).toMatchObject({
				kind: 'form',
				formIndex: 0,
				expression: { datum: datumAt(source, '$.0'), path: '$.0' },
				origin: '$.0',
			});
			expect(outcome.state.formIndex).toBe(0);
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'top', formIndex: 0, definition: false },
				tail: null,
			});
			expect(outcome.state.control).toStrictEqual({
				kind: 'evaluate',
				expression: { datum: datumAt(source, '$.0'), path: '$.0' },
				frameId: 0,
			});
		});

		it('(define x e) → a form moment of e, its top and its define pushed, e next', () => {
			const source = '(define x (* 6 7))';
			const outcome = step(loadProgram(program(source)));
			const e = {
				datum: datumAt(source, item('$.0', 2)),
				path: item('$.0', 2),
			};
			expect(outcome).toMatchObject({
				kind: 'form',
				formIndex: 0,
				expression: e,
				origin: '$.0',
			});
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'define', frameId: 0, name: 'x', origin: '$.0' },
				tail: {
					head: { kind: 'top', formIndex: 0, definition: true },
					tail: null,
				},
			});
			expect(outcome.state.control).toStrictEqual({
				kind: 'evaluate',
				expression: e,
				frameId: 0,
			});
		});

		it('(define (f x) …) → a move: its top pushed, the whole form next, no form moment', () => {
			const source = '(define (f x) x)';
			const outcome = step(loadProgram(program(source)));
			expect(outcome.kind).toBe('move');
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'top', formIndex: 0, definition: true },
				tail: null,
			});
			expect(outcome.state.control).toStrictEqual({
				kind: 'evaluate',
				expression: { datum: datumAt(source, '$.0'), path: '$.0' },
				frameId: 0,
			});
		});

		it('a form whose shape is refused → an error carrying check-form’s failure, the state given', () => {
			const state = loadProgram(program('(if)'));
			const outcome = step(state);
			expect(outcome).toMatchObject({
				kind: 'error',
				failure: { kind: 'syntax', origin: '$.0' },
			});
			expect(outcome.state).toBe(state);
		});

		it('an evaluate control → eval-expression’s outcome', () => {
			const source = '(f 1)';
			const state: MachineState = {
				...loadProgram(program(source)),
				formIndex: 0,
				control: {
					kind: 'evaluate',
					expression: { datum: datumAt(source, '$.0'), path: '$.0' },
					frameId: 1,
				},
				stack: {
					head: { kind: 'top', formIndex: 0, definition: false },
					tail: null,
				},
			};
			expect(step(state)).toStrictEqual(
				evalExpression(
					state,
					{ datum: datumAt(source, '$.0'), path: '$.0' },
					1,
				),
			);
		});

		it('a continue control → continue-with’s outcome', () => {
			const state: MachineState = {
				...loadProgram(program('1')),
				formIndex: 0,
				control: { kind: 'continue', value: int(1) },
				stack: {
					head: { kind: 'top', formIndex: 0, definition: false },
					tail: null,
				},
			};
			expect(step(state)).toStrictEqual(continueWith(state, int(1)));
		});
	});

	describe('many — the second form, whole programs', () => {
		it('the second form → index 1, its path $.1', () => {
			const source = '1 (g 2)';
			const state = { ...loadProgram(program(source)), formIndex: 0 };
			const outcome = step(state);
			expect(outcome).toMatchObject({
				kind: 'form',
				formIndex: 1,
				expression: { path: '$.1' },
				origin: '$.1',
			});
			expect(outcome.state.formIndex).toBe(1);
		});

		it('(define f (lambda …)) as the second form → form 1, e at $.1.1.1.0, its define and top at form 1', () => {
			const source = '1 (define f (lambda (x) x))';
			const outcome = step({ ...loadProgram(program(source)), formIndex: 0 });
			expect(outcome).toMatchObject({
				kind: 'form',
				formIndex: 1,
				expression: { path: item('$.1', 2) },
				origin: '$.1',
			});
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'define', frameId: 0, name: 'f', origin: '$.1' },
				tail: {
					head: { kind: 'top', formIndex: 1, definition: true },
					tail: null,
				},
			});
		});

		it('(define (f x) x) as the second form → its top at form 1', () => {
			const outcome = step({
				...loadProgram(program('1 (define (f x) x)')),
				formIndex: 0,
			});
			expect(outcome.state.stack).toStrictEqual({
				head: { kind: 'top', formIndex: 1, definition: true },
				tail: null,
			});
		});

		it('(define f (lambda …)) as a later form → the closure named f', () => {
			expect(
				run('1 (define f (lambda (x) x))').find(
					(outcome) => outcome.kind === 'procedure',
				),
			).toMatchObject({ closure: { name: 'f' } });
		});

		it('a program of literals → each form’s value, in order, then done', () => {
			expect(values('1 "a" #t')).toStrictEqual(['1', '"a"', '#t']);
			expect(run('1 2').at(-1)?.kind).toBe('done');
		});

		it('a definition and a call → the call’s value', () => {
			expect(values('(define (sq x) (* x x)) (sq 5)')).toStrictEqual(['25']);
		});

		it('(define f (lambda …)) → the closure named f', () => {
			const procedure = run('(define f (lambda (x) x))').find(
				(outcome) => outcome.kind === 'procedure',
			);
			expect(procedure).toMatchObject({ closure: { name: 'f' } });
		});

		it('make-counter: state kept in a let’s frame → 1, 2, 1', () => {
			const source = `
				(define (make-counter)
				  (let ((count 0))
				    (lambda () (set! count (+ count 1)) count)))
				(define c1 (make-counter))
				(define c2 (make-counter))
				(c1)
				(c1)
				(c2)`;
			expect(values(source)).toStrictEqual(['1', '2', '1']);
		});

		it('an iterative process in tail position → one return for many calls', () => {
			const source = `
				(define (loop n acc) (if (= n 0) acc (loop (- n 1) (+ acc n))))
				(loop 100 0)`;
			const outcomes = run(source);
			expect(values(source)).toStrictEqual(['5050']);
			expect(
				outcomes.filter((outcome) => outcome.kind === 'return'),
			).toHaveLength(1);
			expect(
				outcomes.filter((outcome) => outcome.kind === 'call' && outcome.tail),
			).toHaveLength(100);
		});

		it('delay and force → forced once, remembered', () => {
			const source = '(define p (delay (* 6 7))) (force p) (force p)';
			const outcomes = run(source);
			expect(values(source)).toStrictEqual(['42', '42']);
			expect(
				outcomes
					.filter((outcome) => outcome.kind === 'force')
					.map((outcome) => outcome.kind === 'force' && outcome.memoized),
			).toStrictEqual([false, true]);
		});

		it('a learner’s error ends the run at its datum', () => {
			const last = run('1 (car 5) 3').at(-1);
			expect(last).toMatchObject({
				kind: 'error',
				failure: { kind: 'wrong-type', origin: '$.1' },
			});
		});

		it('a refused form after good ones → the earlier values, then the syntax error', () => {
			const outcomes = run('7 (let*) 8');
			expect(outcomes.at(-1)).toMatchObject({
				kind: 'error',
				failure: { kind: 'syntax', origin: '$.1' },
			});
			expect(
				outcomes.filter((outcome) => outcome.kind === 'value'),
			).toHaveLength(1);
		});

		it('block-structure.scm’s program, verbatim → 1.4142156862745097, as MIT 12.1 prints it (spike Q7)', () => {
			const source = `
				(define (abs x)
				  (cond ((> x 0) x)
				        ((= x 0) 0)
				        ((< x 0) (- x))))
				(define (average x y)
				  (/ (+ x y) 2))
				(define (sqrt x)
				  (define (good-enough? guess)
				    (< (abs (- (square guess) x)) 0.001))
				  (define (improve guess)
				    (average guess (/ x guess)))
				  (define (sqrt-iter guess)
				    (if (good-enough? guess)
				        guess
				        (sqrt-iter (improve guess))))
				  (sqrt-iter 1.0))
				(define (square x) (* x x))
				(sqrt 2)`;
			expect(values(source)).toStrictEqual(['1.4142156862745097']);
		});
	});

	describe('boundaries — spelling, depth', () => {
		it('(Define x 1) is no definition → an ordinary form, top not a definition', () => {
			const outcome = step(loadProgram(program('(Define x 1)')));
			expect(outcome).toMatchObject({ kind: 'form' });
			expect(outcome.state.stack?.head).toStrictEqual({
				kind: 'top',
				formIndex: 0,
				definition: false,
			});
		});

		it('("define" x 1) is no definition → top not a definition', () => {
			expect(
				step(loadProgram(program('("define" x 1)'))).state.stack?.head,
			).toStrictEqual({
				kind: 'top',
				formIndex: 0,
				definition: false,
			});
		});

		it('a recursion ten thousand calls deep → its value, the JavaScript stack untouched', () => {
			const source = `
				(define (count n) (if (= n 0) 0 (+ 1 (count (- n 1)))))
				(count 10000)`;
			expect(values(source, 1_000_000)).toStrictEqual(['10000']);
		});
	});

	describe('interfaces — the state after a take-up, freezing', () => {
		it('a take-up keeps the stores and nextProcedureId, moves formIndex, writes nothing', () => {
			const state = {
				...loadProgram(program('1 (f 2)')),
				formIndex: 0,
				nextProcedureId: 3,
			};
			const after = step(state).state;
			expect(after).not.toBe(state);
			expect(after.program).toBe(state.program);
			expect(after.frames).toBe(state.frames);
			expect(after.promises).toBe(state.promises);
			expect(after.heap).toBe(state.heap);
			expect(after.nextProcedureId).toBe(3);
			expect(after.formIndex).toBe(1);
			expect(state.frames).toHaveLength(1);
			expect(state.promises).toHaveLength(0);
			expect(state.heap).toHaveLength(0);
		});

		it('the outcome, the state, the control, the nodes, the continuations and the located datum are frozen', () => {
			const outcome = step(loadProgram(program('(define x 1)')));
			const stack = outcome.state.stack;
			assert(outcome.kind === 'form');
			assert(stack?.tail);
			expect(
				[
					outcome,
					outcome.state,
					outcome.state.control,
					outcome.expression,
					stack,
					stack.head,
					stack.tail,
					stack.tail.head,
				].every((part) => Object.isFrozen(part)),
			).toBe(true);
		});

		it.each([
			['done', ''],
			['error', '(if)'],
			['form', '(+ 1 2)'],
			['move', '(define (f) 1)'],
		])(
			'a %s outcome, its state, stack and control are frozen',
			(_kind, source) => {
				const outcome = step(loadProgram(program(source)));
				expect(
					[
						outcome,
						outcome.state,
						outcome.state.stack,
						outcome.state.control,
					].every((part) => Object.isFrozen(part)),
				).toBe(true);
			},
		);
	});

	describe('exceptions — defects throw', () => {
		it('a null control with work on the stack → throws', () => {
			const state: MachineState = {
				...loadProgram(program('1')),
				stack: {
					head: { kind: 'top', formIndex: 0, definition: false },
					tail: null,
				},
			};
			expect(() => step(state)).toThrow();
		});

		it('a null control with work on the stack and no form left → throws', () => {
			const state: MachineState = {
				...loadProgram(program('1')),
				formIndex: 0,
				stack: {
					head: { kind: 'top', formIndex: 0, definition: false },
					tail: null,
				},
			};
			expect(() => step(state)).toThrow();
		});

		it('a control of no known kind with work on the stack → throws, not handed to continue-with', () => {
			const state = {
				...loadProgram(program('1')),
				formIndex: 0,
				control: { kind: 'jump', value: int(1) },
				stack: {
					head: { kind: 'top', formIndex: 0, definition: false },
					tail: null,
				},
			} as unknown as MachineState;
			expect(() => step(state)).toThrow();
		});

		it('a control of no known kind → throws', () => {
			const state = {
				...loadProgram(program('1')),
				control: { kind: 'jump' },
			} as unknown as MachineState;
			expect(() => step(state)).toThrow();
		});
	});
});
