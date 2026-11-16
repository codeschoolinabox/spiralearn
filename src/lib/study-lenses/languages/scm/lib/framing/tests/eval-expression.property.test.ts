import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { Datum, ReadSuccess } from '../../reading/types.js';
import evalExpression from '../eval-expression.js';
import type ContinuationStack from '../types/continuation-stack.js';
import type EnvironmentValue from '../types/environment-value.js';
import type Frame from '../types/frame.js';
import type LocatedDatum from '../types/located-datum.js';
import type MachineState from '../types/machine-state.js';

// WHY a grammar of well-shaped forms: eval-expression is only handed what
// check-form passes, so a random datum would mostly be a defect.
const expression = () =>
	fc.letrec<{ e: string }>((tie) => ({
		e: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			{
				weight: 3,
				arbitrary: fc.constantFrom(
					'1',
					'2.5',
					'"s"',
					'#t',
					'x',
					'y',
					'car',
					'nope',
					"'(1 2)",
					"'a",
				),
			},
			{
				weight: 2,
				arbitrary: fc
					.tuple(
						fc.constantFrom(
							'(if A A A)',
							'(if A A)',
							'(f A A)',
							'(A)',
							'(lambda (p) A)',
							'(let ((a A) (b A)) A)',
							'(let () A A)',
							'(delay A)',
							'(cond (A A) (else A))',
							'(cond)',
							'(and A A)',
							'(or A)',
							'(begin A A)',
							'(set! x A)',
							'(define x A)',
							'(define (g p) A)',
							'(cons-stream A A)',
							'(force A)',
							'(apply f A)',
						),
						tie('e'),
						tie('e'),
						tie('e'),
					)
					.map(([template, a, b, c]) => {
						const fills = [a, b, c];
						let next = 0;
						return template.replaceAll('A', () => {
							const fill = fills[next % fills.length];
							next += 1;
							return fill;
						});
					}),
			},
		),
	})).e;

const int = (value: number): EnvironmentValue => ({
	type: 'exact-integer',
	value: BigInt(value),
});

/** `value`, and every object reachable from it, frozen. */
function deepFreeze<T>(value: T): T {
	const pending: unknown[] = [value];
	while (pending.length > 0) {
		const next = pending.pop();
		if (typeof next !== 'object' || next === null || Object.isFrozen(next)) {
			continue;
		}
		Object.freeze(next);
		pending.push(...(Object.values(next) as unknown[]));
	}
	return value;
}

/**
 * Frames 0 to 2, a chain, binding `x` in the global frame and `y` in 1; every
 * cell deep-frozen, as the machine builds them, the stores themselves not.
 */
function stateOf(): MachineState {
	const frames: Frame[] = [
		{ id: 0, parent: null, bindings: { x: int(1) } },
		{ id: 1, parent: 0, bindings: { y: int(2) } },
		{ id: 2, parent: 1, bindings: {} },
	].map(deepFreeze);
	return Object.freeze({
		program: deepFreeze([]),
		formIndex: 0,
		control: null,
		stack: null,
		frames,
		promises: [deepFreeze({ forced: true, value: int(3) } as const)],
		heap: [deepFreeze({ car: int(4), cdr: { type: 'empty-list' } } as const)],
		nextProcedureId: 5,
	});
}

/** Every object reachable from `value`, through own properties. */
function isDeepFrozen(value: unknown): boolean {
	const seen = new Set<unknown>();
	const pending: unknown[] = [value];
	while (pending.length > 0) {
		const next = pending.pop();
		if (typeof next !== 'object' || next === null || seen.has(next)) continue;
		seen.add(next);
		if (!Object.isFrozen(next)) return false;
		pending.push(...(Object.values(next) as unknown[]));
	}
	return true;
}

const run = (source: string, frameId: number) => {
	const state = stateOf();
	const before = {
		frames: [...state.frames],
		promises: [...state.promises],
		heap: [...state.heap],
	};
	const outcome = evalExpression(
		state,
		{ datum: (read(source) as ReadSuccess).datums[0], path: '$.0' },
		frameId,
	);
	return { state, before, outcome };
};

describe('evalExpression — properties', () => {
	it('it never applies: every outcome is a move, a lookup, a procedure, a let, a delay or an error', () => {
		fc.assert(
			fc.property(expression(), fc.constantFrom(0, 1, 2), (source, frameId) => {
				expect([
					'move',
					'lookup',
					'procedure',
					'let',
					'delay',
					'error',
				]).toContain(run(source, frameId).outcome.kind);
			}),
		);
	});

	it('the stores only grow — at most one frame, one promise — and no cell already in one is replaced', () => {
		fc.assert(
			fc.property(expression(), fc.constantFrom(0, 1, 2), (source, frameId) => {
				const { state, before } = run(source, frameId);
				expect(state.frames.length - before.frames.length).toBeLessThanOrEqual(
					1,
				);
				expect(
					state.promises.length - before.promises.length,
				).toBeLessThanOrEqual(1);
				expect(state.heap.length).toBeGreaterThanOrEqual(before.heap.length);
				for (const store of ['frames', 'promises', 'heap'] as const) {
					before[store].forEach((cell, id) => {
						expect(state[store][id]).toBe(cell);
					});
				}
			}),
		);
	});

	it('the state after keeps the program, the form index and the stores; nextProcedureId moves only with a procedure', () => {
		fc.assert(
			fc.property(expression(), fc.constantFrom(0, 1, 2), (source, frameId) => {
				const { state, outcome } = run(source, frameId);
				const after = outcome.state;
				expect(after.program).toBe(state.program);
				expect(after.formIndex).toBe(state.formIndex);
				expect(after.frames).toBe(state.frames);
				expect(after.promises).toBe(state.promises);
				expect(after.heap).toBe(state.heap);
				expect(after.nextProcedureId).toBe(
					outcome.kind === 'procedure' ? 6 : 5,
				);
			}),
		);
	});

	it('a push makes one node on state.stack, a rule that pushes nothing keeps it; every located datum held is the datum the reader put at its path', () => {
		const waiting: ContinuationStack = Object.freeze({
			head: Object.freeze({
				kind: 'top',
				formIndex: 0,
				definition: false,
			} as const),
			tail: null,
		});
		fc.assert(
			fc.property(expression(), fc.constantFrom(0, 1, 2), (source, frameId) => {
				const datum = (read(source) as ReadSuccess).datums[0];
				const state = Object.freeze({ ...stateOf(), stack: waiting });
				const outcome = evalExpression(state, { datum, path: '$.0' }, frameId);
				const { stack, control } = outcome.state;
				expect(stack === state.stack ? stack : stack?.tail).toBe(state.stack);
				const held = [
					...(control?.kind === 'evaluate' ? [control.expression] : []),
					...(stack === state.stack ? [] : locatedIn(stack?.head)),
				];
				for (const { datum: found, path } of held) {
					expect(found).toBe(datumAt(datum, path));
				}
			}),
		);
	});

	it('the outcome is deep-frozen but for the three stores', () => {
		fc.assert(
			fc.property(expression(), fc.constantFrom(0, 1, 2), (source, frameId) => {
				const { outcome } = run(source, frameId);
				const { state, ...rest } = outcome;
				const { frames, promises, heap, ...fields } = state;
				expect(Object.isFrozen(outcome) && Object.isFrozen(state)).toBe(true);
				expect(
					Object.values(rest).every(isDeepFrozen) &&
						Object.values(fields).every(isDeepFrozen),
				).toBe(true);
				expect([frames, promises, heap].every(isDeepFrozenCells)).toBe(true);
			}),
		);
	});
});

/** A store's cells are each deep-frozen; the store itself is the run's own. */
function isDeepFrozenCells(store: readonly unknown[]): boolean {
	return store.every((cell) => isDeepFrozen(cell));
}

/** Every located datum a continuation holds, in its fields and their arrays. */
function locatedIn(value: unknown): readonly LocatedDatum[] {
	if (Array.isArray(value)) return value.flatMap(locatedIn);
	if (typeof value !== 'object' || value === null) return [];
	if ('datum' in value && 'path' in value) return [value as LocatedDatum];
	return Object.values(value).flatMap(locatedIn);
}

/** The datum at `path` (`$.0` then `.0`/`.1` steps) below the form `datum`. */
function datumAt(datum: Datum, path: string): Datum {
	let at = datum;
	for (const step of path.split('.').slice(2)) {
		at = (at as readonly [Datum, Datum])[step === '0' ? 0 : 1];
	}
	return at;
}
