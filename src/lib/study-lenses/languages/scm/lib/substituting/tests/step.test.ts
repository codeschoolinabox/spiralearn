import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import loadProgram from '../load-program.js';
import step from '../step.js';
import type MachineState from '../types/machine-state.js';
import type StepOutcome from '../types/step-outcome.js';
import writeTerm from '../write-term.js';

// WHY the cast: every source here reads.
const stateOf = (source: string): MachineState =>
	loadProgram((read(source) as ReadSuccess).datums);

/** Every outcome of a run, its last the one that ends it. */
const run = (source: string, limit = 10_000): StepOutcome[] => {
	const outcomes: StepOutcome[] = [];
	let state = stateOf(source);
	for (let index = 0; index < limit; index += 1) {
		const outcome = step(state);
		outcomes.push(outcome);
		if (['done', 'model-break', 'error'].includes(outcome.kind)) break;
		({ state } = outcome);
	}
	return outcomes;
};

const kinds = (source: string): string[] =>
	run(source).map((outcome) => outcome.kind);

const textOf = (outcome: StepOutcome): string => {
	const { heap } = outcome.state;
	if (outcome.kind === 'form') {
		return `form ${writeTerm(outcome.expression, heap)}`;
	}
	if (outcome.kind === 'rewrite') {
		const { rule, before, after } = outcome.rewrite;
		return `${rule} ${writeTerm(before, heap)} → ${writeTerm(after, heap)}`;
	}
	if (outcome.kind === 'define') return `define ${outcome.name}`;
	if (outcome.kind === 'value') {
		const term = { kind: 'value', value: outcome.value, origin: null } as const;
		return `value ${writeTerm(term, heap)}`;
	}
	if (outcome.kind === 'model-break') {
		return `model-break ${outcome.cause} at ${String(outcome.origin)}`;
	}
	if (outcome.kind === 'error') return `error ${outcome.failure.kind}`;
	return outcome.kind;
};

/** The text of each step, as a lens would print it. */
const trace = (source: string): string[] =>
	run(source).map((outcome) => textOf(outcome));

const last = (source: string): StepOutcome => {
	const outcomes = run(source);
	const final = outcomes.at(-1);
	if (final === undefined) throw new Error('no step');
	return final;
};

/** The outcome before the one that ends the run. */
const penultimate = (source: string): StepOutcome => {
	const outcome = run(source).at(-2);
	if (outcome === undefined) throw new Error('fewer than two steps');
	return outcome;
};

describe('step', () => {
	describe('zero — the empty program and the program end', () => {
		it('a program of no forms is done at its first step', () => {
			expect(kinds('')).toStrictEqual(['done']);
		});

		it('done carries the state it was given, the same object', () => {
			const state = stateOf('');
			const outcome = step(state);
			expect(outcome.state).toBe(state);
		});

		it('after the last form, done', () => {
			expect(kinds('1')).toStrictEqual(['form', 'value', 'done']);
		});
	});

	describe('one — a form of one value', () => {
		it('5 → form 5, value 5', () => {
			expect(trace('5')).toStrictEqual(['form 5', 'value 5', 'done']);
		});

		it('the form takes up the datum at formIndex + 1, at its path', () => {
			const outcome = step(stateOf('7'));
			if (outcome.kind !== 'form') throw new Error(outcome.kind);
			expect(outcome.state.formIndex).toBe(0);
			expect(outcome.expression.origin).toBe('$.0');
			expect(outcome.state.expression).toBe(outcome.expression);
			expect(outcome.state.defining).toBeNull();
		});

		it('settling a value leaves no current expression', () => {
			const [, value] = run('7');
			expect(value?.kind).toBe('value');
			expect(value?.state.expression).toBeNull();
			expect(value?.state.defining).toBeNull();
			expect(value?.state.formIndex).toBe(0);
		});
	});

	describe('many — rewrites, one per step', () => {
		it('(+ 1 2) → one primitive rewrite at the root', () => {
			expect(trace('(+ 1 2)')).toStrictEqual([
				'form (+ 1 2)',
				'primitive (+ 1 2) → 3',
				'value 3',
				'done',
			]);
		});

		it('the rewrite carries the redex path, the redex itself as before', () => {
			const [form, rewrite] = run('(+ (* 2 3) 1)');
			if (form?.kind !== 'form' || rewrite?.kind !== 'rewrite') {
				throw new Error('not form then rewrite');
			}
			expect(rewrite.rewrite.path).toStrictEqual([1]);
			const redex =
				form.expression.kind === 'form' ? form.expression.items[1] : null;
			expect(rewrite.rewrite.before).toBe(redex);
		});

		it('the next expression is the old one with the replacement at the path', () => {
			const [, rewrite] = run('(+ (* 2 3) 1)');
			if (rewrite?.kind !== 'rewrite') throw new Error('not a rewrite');
			const { expression } = rewrite.state;
			if (expression?.kind !== 'form') throw new Error('not a form');
			expect(expression.items[1]).toBe(rewrite.rewrite.after);
		});

		it('SICP §1.1.5: (square (+ 2 3)) steps as the machine at a glance draws it', () => {
			expect(
				trace('(define (square x) (* x x)) (square (+ 2 3))'),
			).toStrictEqual([
				'define square',
				'form (square (+ 2 3))',
				'primitive (+ 2 3) → 5',
				'compound (square 5) → (* 5 5)',
				'primitive (* 5 5) → 25',
				'value 25',
				'done',
			]);
		});

		it('a program of several forms takes them up in order, each to its value', () => {
			const values = run('1 (+ 1 1) 3').flatMap((outcome) =>
				outcome.kind === 'value' ? [outcome.state.formIndex] : [],
			);
			expect(values).toStrictEqual([0, 1, 2]);
		});

		it('SICP §1.2.1 factorial: (factorial 6) runs to 720', () => {
			const outcome = penultimate(
				`(define (factorial n) (if (= n 1) 1 (* n (factorial (- n 1)))))
				 (factorial 6)`,
			);
			expect(outcome).toMatchObject({
				kind: 'value',
				value: { type: 'exact-integer', value: 720n },
			});
		});
	});

	describe('define', () => {
		it('a procedure definition binds at once, with no form step', () => {
			expect(trace('(define (square x) (* x x))')).toStrictEqual([
				'define square',
				'done',
			]);
		});

		it('the procedure bound: the next id, its name, parameters, body and origin', () => {
			const outcome = step(stateOf('(define (f x y) (+ x y) y)'));
			if (outcome.kind !== 'define') throw new Error(outcome.kind);
			expect(outcome.name).toBe('f');
			expect(outcome.value).toMatchObject({
				type: 'lambda',
				id: 0,
				name: 'f',
				parameters: ['x', 'y'],
				rest: null,
				origin: '$.0',
			});
			if (outcome.value.type !== 'lambda') throw new Error('not a lambda');
			expect(outcome.value.body).toHaveLength(2);
			expect(outcome.state.globals.f).toBe(outcome.value);
			expect(outcome.state.nextProcedureId).toBe(1);
			expect(outcome.state.formIndex).toBe(0);
			expect(outcome.state.expression).toBeNull();
		});

		it('a second procedure takes the next id', () => {
			const outcomes = run('(define (f) 1) (define (g) 2)');
			const ids = outcomes.flatMap((outcome) =>
				outcome.kind === 'define' && outcome.value.type === 'lambda'
					? [outcome.value.id]
					: [],
			);
			expect(ids).toStrictEqual([0, 1]);
		});

		it("a lambda a rewrite makes takes the next id, and the next state carries the rewrite's", () => {
			const outcomes = run(
				'(define f (lambda (x) x)) (define g (lambda (y) y))',
			);
			const ids = outcomes.flatMap((outcome) =>
				outcome.kind === 'define' && outcome.value.type === 'lambda'
					? [outcome.value.id]
					: [],
			);
			expect(ids).toStrictEqual([0, 1]);
			expect(outcomes.at(-1)?.state.nextProcedureId).toBe(2);
		});

		it('(define x e): the form is e, defining x, then x bound to its value', () => {
			expect(trace('(define x (+ 1 2))')).toStrictEqual([
				'form (+ 1 2)',
				'primitive (+ 1 2) → 3',
				'define x',
				'done',
			]);
		});

		it("(define x e): the form's expression is e's term, at e's own origin", () => {
			const outcome = step(stateOf('(define x (+ 1 2))'));
			if (outcome.kind !== 'form') throw new Error(outcome.kind);
			expect(outcome.expression.origin).toBe('$.0.1.1.0');
			expect(outcome.state.defining).toBe('x');
		});

		it('a value definition binds the value, and clears defining and the expression', () => {
			const outcome = penultimate('(define x 5)');
			if (outcome.kind !== 'define') throw new Error(outcome.kind);
			expect(outcome.value).toStrictEqual({ type: 'exact-integer', value: 5n });
			expect(outcome.state.globals.x).toBe(outcome.value);
			expect(outcome.state.defining).toBeNull();
			expect(outcome.state.expression).toBeNull();
		});

		it('a lambda written as a definition is named by it', () => {
			const outcome = penultimate('(define f (lambda (x) x))');
			expect(outcome).toMatchObject({
				kind: 'define',
				value: { type: 'lambda', name: 'f' },
			});
		});

		it('a later form reads a global a define bound', () => {
			expect(trace('(define x 2) (* x x)')).toStrictEqual([
				'form 2',
				'define x',
				'form (* x x)',
				'name x → 2',
				'name x → 2',
				'primitive (* 2 2) → 4',
				'value 4',
				'done',
			]);
		});

		it('a new globals record per binding: the old one unchanged, a null prototype, frozen', () => {
			const before = stateOf('(define (f) 1)');
			const outcome = step(before);
			expect(Object.keys(before.globals)).toStrictEqual([]);
			expect(outcome.state.globals).not.toBe(before.globals);
			expect(Object.getPrototypeOf(outcome.state.globals)).toBeNull();
			expect(Object.isFrozen(outcome.state.globals)).toBe(true);
		});

		it('a program may define a name the shelf supplies, and its own wins', () => {
			expect(penultimate('(define (car x) x) (car 5)')).toMatchObject({
				kind: 'value',
				value: { type: 'exact-integer', value: 5n },
			});
		});
	});

	describe('boundaries — where the model breaks', () => {
		it('a second define of a global name breaks when it is taken up', () => {
			expect(trace('(define x 1) (define x 2)')).toStrictEqual([
				'form 1',
				'define x',
				'model-break redefinition at $.1',
			]);
		});

		it('a second procedure definition of one name breaks too', () => {
			expect(last('(define (f) 1) (define (f) 2)')).toMatchObject({
				kind: 'model-break',
				cause: 'redefinition',
				origin: '$.1',
			});
		});

		it('a value definition of a procedure name breaks, before its expression is rewritten', () => {
			expect(trace('(define (f) 1) (define f (+ 1 2))')).toStrictEqual([
				'define f',
				'model-break redefinition at $.1',
			]);
		});

		it('a break from a rewrite is at the redex origin, after every step before it', () => {
			expect(trace('(define x 1) (+ 1 (set! x 2))')).toStrictEqual([
				'form 1',
				'define x',
				'form (+ 1 (set! x 2))',
				'model-break set! at $.1.1.1.0',
			]);
		});

		it('a model break carries the state it was given, the same object', () => {
			const outcomes = run('(set! x 1)');
			const [form, broken] = outcomes;
			expect(broken?.kind).toBe('model-break');
			expect(broken?.state).toBe(form?.state);
		});

		it('a define in a body breaks when it is reached', () => {
			expect(last('((lambda (x) (define y 1) (+ x y)) 1)')).toMatchObject({
				kind: 'model-break',
				cause: 'internal-define',
			});
		});
	});

	describe('interfaces — errors are outcomes', () => {
		it('a form the machine refuses when it is taken up is a syntax error', () => {
			expect(last('(if)')).toMatchObject({
				kind: 'error',
				failure: { kind: 'syntax', origin: '$.0' },
			});
		});

		it('a form with no rule is a syntax error when taken up, before any step', () => {
			expect(kinds('(when #t 1)')).toStrictEqual(['error']);
		});

		it('a take-up error carries the state it was given', () => {
			const state = stateOf('1 (if)');
			const first = step(state);
			const second = step(first.kind === 'form' ? first.state : state);
			const third = step(second.state);
			expect(third.kind).toBe('error');
			expect(third.state).toBe(second.state);
		});

		it("a rewrite's failure is an error carrying it, and the state it was given", () => {
			const [form, failed] = run('(car 1)');
			expect(failed).toMatchObject({
				kind: 'error',
				failure: { kind: 'wrong-type' },
			});
			expect(failed?.state).toBe(form?.state);
		});

		it('an unbound name is an error', () => {
			expect(last('(+ zz 1)')).toMatchObject({
				kind: 'error',
				failure: { kind: 'unbound-name' },
			});
		});
	});

	describe('exercise — purity, sharing and freezing', () => {
		it('a step never changes the state it was given', () => {
			const state = stateOf('(define x (+ 1 2)) x');
			const snapshot = JSON.stringify(state, (_key, field: unknown) =>
				typeof field === 'bigint' ? String(field) : field,
			);
			step(state);
			step(step(state).state);
			expect(
				JSON.stringify(state, (_key, field: unknown) =>
					typeof field === 'bigint' ? String(field) : field,
				),
			).toBe(snapshot);
		});

		it('every state of a run shares one heap array, appended to as it allocates', () => {
			const source = "(car '(1 2))";
			const loaded = stateOf(source);
			expect(step(loaded).state.heap).toBe(loaded.heap);
			const outcomes = run(source);
			const [first] = outcomes;
			expect(outcomes.at(-1)?.kind).toBe('done');
			for (const outcome of outcomes) {
				expect(outcome.state.heap).toBe(first?.state.heap);
			}
			expect(first?.state.heap.length).toBeGreaterThan(0);
		});

		it('the outcome, the rewrite and the next state are frozen', () => {
			const [form, rewrite] = run('(+ 1 2)');
			expect(Object.isFrozen(form)).toBe(true);
			expect(Object.isFrozen(form?.state)).toBe(true);
			expect(Object.isFrozen(rewrite)).toBe(true);
			if (rewrite?.kind !== 'rewrite') throw new Error('not a rewrite');
			expect(Object.isFrozen(rewrite.rewrite)).toBe(true);
			expect(Object.isFrozen(rewrite.state)).toBe(true);
		});

		it.each(['(if)', '(car 1)', '(define x 1) (define x 2)', '(set! x 1)'])(
			'an error or model-break outcome, at take-up or from a rewrite, is frozen and carries the state it was given: %s',
			(source) => {
				let given = stateOf(source);
				for (let count = 0; count < 100; count += 1) {
					const outcome = step(given);
					if (outcome.kind === 'error' || outcome.kind === 'model-break') {
						expect(Object.isFrozen(outcome)).toBe(true);
						expect(outcome.state).toBe(given);
						return;
					}
					given = outcome.state;
				}
				throw new Error('the run did not end');
			},
		);

		it('a procedure a definition makes is frozen, with its parameter and body arrays', () => {
			const outcome = step(stateOf('(define (f x) x)'));
			if (outcome.kind !== 'define' || outcome.value.type !== 'lambda') {
				throw new Error('not a procedure definition');
			}
			expect(Object.isFrozen(outcome.value)).toBe(true);
			expect(Object.isFrozen(outcome.value.parameters)).toBe(true);
			expect(Object.isFrozen(outcome.value.body)).toBe(true);
		});

		it('an expression ten thousand forms deep is stepped without growing the stack', () => {
			const depth = 10_000;
			const source = `${'(+ 1 '.repeat(depth)}1${')'.repeat(depth)}`;
			const [form, rewrite] = run(source, 2);
			expect(form?.kind).toBe('form');
			expect(rewrite).toMatchObject({
				kind: 'rewrite',
				rewrite: { rule: 'primitive' },
			});
			if (rewrite?.kind !== 'rewrite') throw new Error('not a rewrite');
			expect(rewrite.rewrite.path).toHaveLength(depth - 1);
		});
	});
});

// The corpus is globbed when the file loads, never named program by program, so
// a program added or moved between its directories is checked with no edit here.
const CORPUS = new URL(
	'../../../../../../../../spiralearn/scheming/',
	import.meta.url,
);
const PROGRAMS = readdirSync(CORPUS, { withFileTypes: true })
	.filter((entry) => entry.isDirectory())
	.flatMap((entry) =>
		readdirSync(new URL(`${entry.name}/`, CORPUS))
			.filter((file) => file.endsWith('.scm'))
			.map((file) => `${entry.name}/${file}`),
	)
	.toSorted((left, right) => left.localeCompare(right));

/**
 * Whether every object reachable through `Object.values` is frozen, walked on
 * its own stack. `seen` is shared across calls (a frozen object stays frozen);
 * `skip` is passed over, not walked.
 */
const isDeepFrozen = (
	root: unknown,
	seen: Set<unknown>,
	skip: unknown,
): boolean => {
	const stack: unknown[] = [root];
	while (stack.length > 0) {
		const next = stack.pop();
		if (typeof next !== 'object' || next === null) continue;
		if (next === skip || seen.has(next)) continue;
		if (!Object.isFrozen(next)) return false;
		seen.add(next);
		for (const child of Object.values(next)) stack.push(child);
	}
	return true;
};

describe.skip('step — every corpus run deep-frozen', () => {
	it('the corpus has programs', () => {
		expect(PROGRAMS.length).toBeGreaterThan(0);
	});

	it.each(PROGRAMS)(
		'%s: every outcome deep-frozen but for the heap array, whose cells are',
		(program) => {
			const outcomes = run(
				readFileSync(new URL(program, CORPUS), 'utf8'),
				10_000,
			);
			const seen = new Set<unknown>();
			const { heap } = outcomes[0]?.state ?? { heap: [] };
			for (const outcome of outcomes) {
				expect(isDeepFrozen(outcome, seen, heap)).toBe(true);
			}
			expect(heap.every((cell) => isDeepFrozen(cell, seen, heap))).toBe(true);
		},
	);
});
