import { describe, expect, it, vi } from 'vitest';

import read from '../../../lib/reading/read.js';
import type { ReadSuccess } from '../../../lib/reading/types.js';
import type MachineState from '../../../lib/substituting/types/machine-state.js';
import type StepOutcome from '../../../lib/substituting/types/step-outcome.js';
import type StreamingSource from '../../lib/execution-handle/types/streaming-source.js';
import createSource from '../create-source.js';
import resolveOptions from '../resolve-options.js';
import type ResolvedSubstitutionOptions from '../types/resolved-substitution-options.js';
import type RunBounds from '../types/run-bounds.js';
import type SubstitutionEvent from '../types/substitution-event.js';
import type SubstitutionOptions from '../types/substitution-options.js';
import type SubstitutionResult from '../types/substitution-result.js';
import type SubstitutionSpec from '../types/substitution-spec.js';

// WHY the cast: every source here reads.
const specOf = (source: string): SubstitutionSpec => ({
	source,
	read: read(source) as ReadSuccess,
});

// WHY the cast: every options object here is a valid one.
const optionsOf = (
	options?: SubstitutionOptions,
): ResolvedSubstitutionOptions =>
	resolveOptions(options) as ResolvedSubstitutionOptions;

const BOUNDS: RunBounds = { seconds: 30, steps: 10_000 };

type Source = StreamingSource<SubstitutionEvent, SubstitutionResult>;

/** Pulls every event of a started source, then awaits its result. */
async function drain(
	source: Source,
): Promise<{ events: SubstitutionEvent[]; result: SubstitutionResult }> {
	const events: SubstitutionEvent[] = [];
	for (;;) {
		const pulled = await source.events.next();
		if (pulled.done === true) break;
		events.push(pulled.value);
	}
	return { events, result: await source.result };
}

const run = async (
	program: string,
	options?: SubstitutionOptions,
	bounds: RunBounds = BOUNDS,
) => {
	const source = createSource(specOf(program), optionsOf(options), bounds);
	source.start('iterate');
	return drain(source);
};

/** One line per event: its name and the text a learner would read. */
const summaryOf = (event: SubstitutionEvent): string => {
	if (event.event === 'form') return `form ${event.text}`;
	if (event.event === 'rewrite') {
		return `${event.rule} ${event.beforeText} → ${event.afterText}`;
	}
	if (event.event === 'define') return `define ${event.name} ${event.text}`;
	if (event.event === 'value') return `value ${event.text}`;
	if (event.event === 'modelBreak') return `modelBreak ${event.cause}`;
	return `error ${event.failure.kind}`;
};

const summaries = async (program: string, options?: SubstitutionOptions) =>
	(await run(program, options)).events.map(summaryOf);

const rewritesOf = (events: readonly SubstitutionEvent[]) =>
	events.filter(
		(event): event is Extract<SubstitutionEvent, { event: 'rewrite' }> =>
			event.event === 'rewrite',
	);

const maxDepth = async (program: string) =>
	Math.max(...rewritesOf((await run(program)).events).map((e) => e.depth));

const LOOP = '(define (loop) (loop))\n(loop)';
const SQUARE = '(define (square x) (* x x))\n(square (+ 2 3))';
const RECURSIVE = (n: number) =>
	`(define (f n) (if (= n 0) 1 (* n (f (- n 1)))))\n(f ${String(n)})`;
const ITERATIVE = (n: number) =>
	`(define (g p c n) (if (> c n) p (g (* c p) (+ c 1) n)))\n(g 1 1 ${String(n)})`;

describe('createSource', () => {
	describe('zero — nothing to run', () => {
		it('the empty program completes at its first step, with no events and no value', async () => {
			const { events, result } = await run('');
			expect(events).toStrictEqual([]);
			expect(result).toMatchObject({
				outcome: 'complete',
				ok: true,
				events: [],
				stepsTaken: 1,
				value: null,
				text: null,
				error: null,
				modelBreak: null,
			});
		});
	});

	describe('one — a program of one value', () => {
		it('5 → a form and a value event, three steps, the value 5', async () => {
			const { events, result } = await run('5');
			expect(events.map(summaryOf)).toStrictEqual(['form 5', 'value 5']);
			expect(result).toMatchObject({
				outcome: 'complete',
				ok: true,
				stepsTaken: 3,
				value: { type: 'exact-integer', value: 5n },
				text: '5',
			});
		});

		it('the form event carries its index, its expression and the top-level path', async () => {
			const { events } = await run('5');
			expect(events[0]).toMatchObject({
				step: 1,
				event: 'form',
				formIndex: 0,
				expression: { kind: 'value' },
				datumPath: '$.0',
			});
		});

		it('the value event carries the form index and the top-level path', async () => {
			const { events } = await run('1\n2');
			expect(events[3]).toMatchObject({
				step: 4,
				event: 'value',
				formIndex: 1,
				datumPath: '$.1',
				text: '2',
			});
		});
	});

	describe('many — the twin’s worked example and its rules', () => {
		it('square: define, form, then each rewrite, then the value', async () => {
			expect(await summaries(SQUARE)).toStrictEqual([
				'define square #[compound-procedure 0 square]',
				'form (square (+ 2 3))',
				'primitive (+ 2 3) → 5',
				'compound (square 5) → (* 5 5)',
				'primitive (* 5 5) → 25',
				'value 25',
			]);
		});

		it('a rewrite carries its rule, path, terms and the whole expression after the step', async () => {
			const { events } = await run('(* 2 (+ 1 1))');
			expect(events[1]).toMatchObject({
				step: 2,
				event: 'rewrite',
				rule: 'primitive',
				path: [2],
				depth: 1,
				beforeText: '(+ 1 1)',
				afterText: '2',
				datumPath: '$.0.1.1.0',
			});
			const rewrite = rewritesOf(events)[0];
			expect(rewrite?.expression).toMatchObject({
				kind: 'form',
				items: [
					{ kind: 'name', name: '*' },
					{ kind: 'value', value: { type: 'exact-integer', value: 2n } },
					{ kind: 'value', value: { type: 'exact-integer', value: 2n } },
				],
			});
		});

		it('a quotation’s after-text is bare while the whole expression quotes it', async () => {
			const { events, result } = await run("(car '(1 2))");
			const [quote] = rewritesOf(events);
			expect(quote).toMatchObject({
				rule: 'quote',
				beforeText: "'(1 2)",
				afterText: '(1 2)',
			});
			expect(result.text).toBe('1');
		});

		it('apply does not check its procedure: (apply 5 (list 1)) steps to (5 1), then an error', async () => {
			const lines = await summaries('(apply 5 (list 1))');
			expect(lines).toContain("apply (apply 5 '(1)) → (5 1)");
			expect(lines.at(-1)).toBe('error not-a-procedure');
		});

		it('a value define: form of its expression, its rewrites, then the define', async () => {
			expect(await summaries('(define x (+ 1 2))')).toStrictEqual([
				'form (+ 1 2)',
				'primitive (+ 1 2) → 3',
				'define x 3',
			]);
		});

		it('a define event carries the top-level path and a value text never quoted', async () => {
			const { events } = await run("(define x 'a)");
			expect(events.at(-1)).toMatchObject({
				event: 'define',
				name: 'x',
				text: 'a',
				datumPath: '$.0',
			});
		});
	});

	describe('depth — combinations enclosing the redex', () => {
		it('a redex at the root has depth 0', async () => {
			const [rewrite] = rewritesOf((await run('(+ 1 2)')).events);
			expect(rewrite?.depth).toBe(0);
		});

		it('a special form’s positions are not counted', async () => {
			const [rewrite] = rewritesOf((await run('(if (= 1 1) 2 3)')).events);
			expect(rewrite).toMatchObject({ beforeText: '(= 1 1)', depth: 0 });
		});

		it('a combination inside a special form inside a combination counts once', async () => {
			const [rewrite] = rewritesOf(
				(await run('(+ 1 (if (= 1 1) (* 2 (- 3 1)) 0))')).events,
			);
			expect(rewrite).toMatchObject({ beforeText: '(= 1 1)', depth: 1 });
		});

		it('a cond clause and a let binding are not combinations', async () => {
			const [inCond] = rewritesOf((await run('(cond ((= 1 1) 2))')).events);
			expect(inCond).toMatchObject({ beforeText: '(= 1 1)', depth: 0 });
			const [inLet] = rewritesOf(
				(await run('(+ 1 (let ((x (+ 1 2))) x))')).events,
			);
			expect(inLet).toMatchObject({ beforeText: '(+ 1 2)', depth: 1 });
		});

		it('and, or and begin are special forms: a redex inside one is under no combination of its own', async () => {
			const programs = [
				'(and (+ 1 2) 3)',
				'(or (+ 1 2) 3)',
				'(begin (+ 1 2) 3)',
			];
			const first = await Promise.all(
				programs.map(
					async (program) => rewritesOf((await run(program)).events)[0],
				),
			);
			for (const rewrite of first) {
				expect(rewrite).toMatchObject({ beforeText: '(+ 1 2)', depth: 0 });
			}
		});

		it('a combination inside a cond clause or a let binding counts, the clause and the binding not', async () => {
			const [inClause] = rewritesOf(
				(await run('(cond ((= (+ 1 1) 2) 3))')).events,
			);
			expect(inClause).toMatchObject({ beforeText: '(+ 1 1)', depth: 1 });
			const [inBinding] = rewritesOf(
				(await run('(let ((x (* 2 (+ 1 2)))) x)')).events,
			);
			expect(inBinding).toMatchObject({ beforeText: '(+ 1 2)', depth: 1 });
		});

		it('each enclosing combination counts once: a redex under two combinations has depth 2', async () => {
			const [rewrite] = rewritesOf((await run('(* 2 (+ 1 (+ 2 3)))')).events);
			expect(rewrite).toMatchObject({ beforeText: '(+ 2 3)', depth: 2 });
		});

		it('a combination whose operator is itself a form counts, whether the redex is the operator or an operand', async () => {
			const rewrites = rewritesOf(
				(await run('((lambda (x) x) (+ 1 2))')).events,
			);
			expect(rewrites.slice(0, 2)).toMatchObject([
				{ rule: 'lambda', depth: 1 },
				{ beforeText: '(+ 1 2)', depth: 1 },
			]);
		});

		it('a linear recursion deepens with n; an iterative process stays level', async () => {
			expect(await maxDepth(RECURSIVE(6))).toBeGreaterThan(
				await maxDepth(RECURSIVE(3)),
			);
			expect(await maxDepth(ITERATIVE(6))).toBe(await maxDepth(ITERATIVE(3)));
			expect(await maxDepth(RECURSIVE(3))).toBeGreaterThan(
				await maxDepth(ITERATIVE(3)),
			);
		});
	});

	describe('the program’s value', () => {
		it('a last form that is a definition leaves no value', async () => {
			const { result } = await run('1\n(define x 2)');
			expect(result).toMatchObject({
				outcome: 'complete',
				value: null,
				text: null,
			});
		});

		it('a definition then a name: the name’s value', async () => {
			const { result } = await run('(define x 2)\nx');
			expect(result.value).toStrictEqual({ type: 'exact-integer', value: 2n });
			expect(result.text).toBe('2');
		});

		it('a pair: its text read from the run’s heap, which the result carries', async () => {
			const { result } = await run('(cons 1 2)');
			expect(result.text).toBe('(1 . 2)');
			expect(result.heap).toHaveLength(1);
			expect(Object.isFrozen(result.heap)).toBe(false);
		});

		it('the empty list’s text is never quoted', async () => {
			expect((await run("'()")).result.text).toBe('()');
		});
	});

	describe('gates — events minted after their gates', () => {
		it('every gate off: no events, the same steps taken and the same value', async () => {
			const off = {
				form: false,
				rewrite: false,
				define: false,
				value: false,
				modelBreak: false,
				error: false,
			};
			const gated = await run(SQUARE, off);
			const open = await run(SQUARE);
			expect(gated.events).toStrictEqual([]);
			expect(gated.result.stepsTaken).toBe(open.result.stepsTaken);
			expect(gated.result.text).toBe('25');
		});

		it('one rule off: its rewrites are gone and step stays contiguous from 1', async () => {
			const { events } = await run(SQUARE, { rewrite: { primitive: false } });
			expect(events.map(summaryOf)).toStrictEqual([
				'define square #[compound-procedure 0 square]',
				'form (square (+ 2 3))',
				'compound (square 5) → (* 5 5)',
				'value 25',
			]);
			expect(events.map((event) => event.step)).toStrictEqual([1, 2, 3, 4]);
		});

		it('form off: no form events; the rest numbered from 1', async () => {
			const { events } = await run('5', { form: false });
			expect(events).toHaveLength(1);
			expect(events[0]).toMatchObject({ step: 1, event: 'value' });
		});
	});

	describe('boundaries — the model breaks', () => {
		it('a set! ends the run with a modelBreak event and the outcome', async () => {
			const { events, result } = await run('(define c 0)\n(set! c 1)');
			expect(events.map(summaryOf)).toStrictEqual([
				'form 0',
				'define c 0',
				'form (set! c 1)',
				'modelBreak set!',
			]);
			expect(events.at(-1)?.datumPath).toBe('$.1');
			expect(result).toMatchObject({
				outcome: 'model-break',
				ok: false,
				value: null,
				text: null,
				error: null,
				modelBreak: { cause: 'set!', datumPath: '$.1' },
			});
		});

		it('modelBreak off: the outcome is the same, with no event', async () => {
			const { events, result } = await run('(define c 0)\n(set! c 1)', {
				modelBreak: false,
			});
			expect(events.map(summaryOf)).toStrictEqual([
				'form 0',
				'define c 0',
				'form (set! c 1)',
			]);
			expect(result.outcome).toBe('model-break');
		});
	});

	describe('boundaries — the cap and the budget', () => {
		it('5 completes under a cap of 3, its ending step counted', async () => {
			const { result } = await run('5', undefined, { seconds: 30, steps: 3 });
			expect(result).toMatchObject({ outcome: 'complete', stepsTaken: 3 });
		});

		it('5 under a cap of 2 → iteration-limit after two steps, no value', async () => {
			const { result } = await run('5', undefined, { seconds: 30, steps: 2 });
			expect(result).toMatchObject({
				outcome: 'iteration-limit',
				ok: false,
				stepsTaken: 2,
				value: null,
				text: null,
			});
		});

		it('a loop that never ends → iteration-limit at the cap exactly', async () => {
			const { result } = await run(LOOP, undefined, { seconds: 30, steps: 50 });
			expect(result).toMatchObject({
				outcome: 'iteration-limit',
				stepsTaken: 50,
			});
		});

		it('a loop that never ends under a short budget and a huge cap → timeout before the cap', async () => {
			const { result } = await run(
				LOOP,
				{ rewrite: false, form: false, define: false },
				{ seconds: 0.05, steps: 1e12 },
			);
			expect(result).toMatchObject({ outcome: 'timeout', ok: false });
			expect(result.stepsTaken).toBeGreaterThan(0);
			expect(result.stepsTaken).toBeLessThan(1e12);
		});

		it('the budget counts from ignition: a clock far from zero does not time a short run out', async () => {
			const clock = vi.spyOn(performance, 'now').mockReturnValue(1e9);
			try {
				const { result } = await run('5', undefined, {
					seconds: 30,
					steps: 10_000,
				});
				expect(result.outcome).toBe('complete');
			} finally {
				clock.mockRestore();
			}
		});

		it('a run whose own time equals its budget exactly has timed out', async () => {
			const clock = vi
				.spyOn(performance, 'now')
				.mockReturnValueOnce(1000)
				.mockReturnValue(3000);
			try {
				const { result } = await run('5', undefined, {
					seconds: 2,
					steps: 10_000,
				});
				expect(result).toMatchObject({ outcome: 'timeout', stepsTaken: 1 });
			} finally {
				clock.mockRestore();
			}
		});

		it('an ending step wins over the budget: the empty program completes on any budget', async () => {
			const { result } = await run('', undefined, {
				seconds: 1e-12,
				steps: 1_000_000,
			});
			expect(result.outcome).toBe('complete');
		});
	});

	describe("boundaries — the budget is the run's own time", () => {
		it('the time an emitted event waits to be pulled is not counted', async () => {
			let now = 0;
			const clock = vi.spyOn(performance, 'now').mockImplementation(() => now);
			try {
				const source = createSource(specOf('(+ 1 2)'), optionsOf(), {
					seconds: 2,
					steps: 10_000,
				});
				source.start('iterate');
				await source.events.next();
				now = 10_000;
				const { result } = await drain(source);
				expect(result.outcome).toBe('complete');
			} finally {
				clock.mockRestore();
			}
		});

		it('the time the run spends stepping is counted, across pulls', async () => {
			let now = 0;
			const clock = vi.spyOn(performance, 'now').mockImplementation(() => {
				now += 700;
				return now;
			});
			try {
				const { result } = await run(LOOP, undefined, {
					seconds: 2,
					steps: 1_000,
				});
				expect(result.outcome).toBe('timeout');
			} finally {
				clock.mockRestore();
			}
		});

		it('stretches each under the budget time out once their sum reaches it', async () => {
			let now = 0;
			const clock = vi.spyOn(performance, 'now').mockImplementation(() => {
				now += 700;
				return now;
			});
			try {
				const { result } = await run(LOOP, undefined, {
					seconds: 3,
					steps: 1_000,
				});
				expect(result.outcome).toBe('timeout');
			} finally {
				clock.mockRestore();
			}
		});
	});

	describe('interfaces — cancel', () => {
		it('stop() between pulls ends the run as cancel: the next pull answers done', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			const first = await source.events.next();
			source.stop();
			const { events, result } = await drain(source);
			expect(first.done).toBe(false);
			expect(events).toStrictEqual([]);
			expect(result).toMatchObject({ outcome: 'cancel', ok: false });
			expect(result.events).toHaveLength(1);
		});

		it('stop() while an event awaits its pull settles cancel at once, with no further pull', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			await source.events.next();
			source.stop();
			const result = await source.result;
			expect(result).toMatchObject({
				outcome: 'cancel',
				ok: false,
				stepsTaken: 1,
			});
			expect(result.events).toHaveLength(1);
			expect(await source.events.next()).toMatchObject({ done: true });
		});

		it('stop() before the first step: cancel, no step taken', async () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			source.start('iterate');
			source.stop();
			const { events, result } = await drain(source);
			expect(events).toStrictEqual([]);
			expect(result).toMatchObject({ outcome: 'cancel', stepsTaken: 0 });
		});

		it('a timer’s stop() is seen while a long run is drained: the run yields', async () => {
			const source = createSource(
				specOf(LOOP),
				optionsOf({ rewrite: false, form: false, define: false }),
				{ seconds: 5, steps: 50_000_000 },
			);
			source.start('batch');
			setTimeout(() => {
				source.stop();
			}, 0);
			const { result } = await drain(source);
			expect(result.outcome).toBe('cancel');
			expect(result.stepsTaken).toBeLessThan(50_000_000);
			// WHY a multiple of 100: the stop lands during a turn, and a turn comes after every 100th step.
			expect(result.stepsTaken % 100).toBe(0);
		});

		it('a stop made while the run gives the event loop a turn is seen at its next step, not at once', async () => {
			const source = createSource(
				specOf(LOOP),
				optionsOf({ rewrite: false, form: false, define: false }),
				{ seconds: 5, steps: 50_000_000 },
			);
			source.start('batch');
			const seen: { settledAtStop: boolean | null } = { settledAtStop: null };
			setTimeout(() => {
				source.stop();
				void Promise.race([
					source.result.then(() => true),
					Promise.resolve().then(() => false),
				]).then((settled) => {
					seen.settledAtStop = settled;
				});
			}, 0);
			await drain(source);
			expect(seen.settledAtStop).toBe(false);
		});

		it('stop() between pulls, after the run has given the event loop a turn, settles cancel at once', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			for (let pulled = 0; pulled < 150; pulled += 1) {
				await source.events.next();
			}
			source.stop();
			expect(await source.result).toMatchObject({
				outcome: 'cancel',
				stepsTaken: 150,
			});
		});

		it('a stop made while the 100th step’s event waits: the next pull answers done without another turn', async () => {
			const source = createSource(specOf(LOOP), optionsOf(), {
				seconds: 30,
				steps: 1_000_000,
			});
			source.start('iterate');
			for (let pulled = 0; pulled < 100; pulled += 1) {
				await source.events.next();
			}
			source.stop();
			const seen = { answered: false };
			void source.events.next().then(() => {
				seen.answered = true;
			});
			// A turn on the event loop is a macrotask; twenty microtask ticks are far fewer than a turn takes.
			for (let tick = 0; tick < 20; tick += 1) {
				await Promise.resolve();
			}
			expect(seen.answered).toBe(true);
		});

		it('stop() after the run ended changes nothing', async () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			source.start('iterate');
			const { result } = await drain(source);
			source.stop();
			expect(await source.result).toBe(result);
			expect(result.outcome).toBe('complete');
		});
	});

	describe('exceptions — the learner’s error and the machine’s defect', () => {
		it('a primitive given the wrong type → an error event and the outcome, the same failure', async () => {
			const { events, result } = await run('(car 1)');
			const last = events.at(-1);
			expect(last).toMatchObject({ event: 'error' });
			expect(result).toMatchObject({
				outcome: 'error',
				ok: false,
				error: { kind: 'wrong-type' },
				value: null,
			});
			if (last?.event !== 'error') throw new Error('no error event');
			expect(result.error).toBe(last.failure);
			expect(last.datumPath).toBe(last.failure.origin);
		});

		it('an unbound name → error, kind unbound-name', async () => {
			expect((await run('x')).result.error).toMatchObject({
				kind: 'unbound-name',
			});
		});

		it('a datum the reader does not produce → a defect: error outcome, no error event', async () => {
			const spec: SubstitutionSpec = {
				source: '?',
				read: {
					ok: true,
					// WHY the cast: a shape the reader never produces is the case under test.
					datums: [{ k: 'bogus', l: 'x' }] as unknown as ReadSuccess['datums'],
					byPath: {},
					byOffset: [],
				},
			};
			const source = createSource(spec, optionsOf(), BOUNDS);
			source.start('iterate');
			const { events, result } = await drain(source);
			expect(events.some((event) => event.event === 'error')).toBe(false);
			expect(result).toMatchObject({
				outcome: 'error',
				ok: false,
				error: { kind: 'defect' },
			});
			expect(result.error?.message).toBe(
				'parseNumber: a bogus atom is not a number',
			);
			expect(result.stepsTaken).toBe(0);
		});

		it('a path the reader holds no span for → a defect, never a default span', async () => {
			const spec = specOf('5');
			const source = createSource(
				{ ...spec, read: { ...spec.read, byPath: {} } },
				optionsOf(),
				BOUNDS,
			);
			source.start('iterate');
			const { result } = await drain(source);
			expect(result).toMatchObject({
				outcome: 'error',
				error: { kind: 'defect' },
				stepsTaken: 1,
			});
			expect(result.error?.message).toContain('$.0');
		});
	});

	describe('interfaces — stamps, spans and the record', () => {
		it('an event’s span is the reader’s own span for its path', async () => {
			const spec = specOf('(+ 1 2)');
			const source = createSource(spec, optionsOf(), BOUNDS);
			source.start('iterate');
			const { events } = await drain(source);
			expect(events[0]?.span).toBe(spec.read.byPath['$.0']);
		});

		it('an event about no written datum has its path and its span null together', async () => {
			// WHY a stand-in machine: over the reader's datums no step has a null origin, so only a step that says so reaches the case.
			vi.resetModules();
			vi.doMock('../../../lib/substituting/step.js', () => ({
				default: (state: MachineState): StepOutcome => ({
					kind: 'model-break',
					state,
					cause: 'set!',
					origin: null,
				}),
			}));
			try {
				const { default: createStandInSource } =
					await import('../create-source.js');
				const source = createStandInSource(specOf('5'), optionsOf(), BOUNDS);
				source.start('iterate');
				const { events, result } = await drain(source);
				expect(events).toMatchObject([
					{ event: 'modelBreak', cause: 'set!', datumPath: null, span: null },
				]);
				expect(result.modelBreak).toStrictEqual({
					cause: 'set!',
					datumPath: null,
				});
			} finally {
				vi.doUnmock('../../../lib/substituting/step.js');
				vi.resetModules();
			}
		});

		it('a begin a compound rewrite made carries its call’s path and span', async () => {
			const spec = specOf('(define (f) 1 2)\n(f)');
			const source = createSource(spec, optionsOf(), BOUNDS);
			source.start('iterate');
			const { events } = await drain(source);
			const begin = rewritesOf(events).find((e) => e.rule === 'begin');
			expect(begin?.datumPath).toBe('$.1');
			expect(begin?.span).toBe(spec.read.byPath['$.1']);
		});

		it('the result’s events are the iterator’s own objects, in order, all frozen', async () => {
			const { events, result } = await run(SQUARE);
			expect(result.events).toHaveLength(events.length);
			for (const [index, event] of events.entries()) {
				expect(result.events[index]).toBe(event);
				expect(Object.isFrozen(event)).toBe(true);
			}
			expect(Object.isFrozen(result)).toBe(true);
			expect(Object.isFrozen(result.events)).toBe(true);
		});

		it('batch and iterate give the same run', async () => {
			const batch = createSource(specOf(SQUARE), optionsOf(), BOUNDS);
			batch.start('batch');
			const a = await drain(batch);
			const b = await run(SQUARE);
			expect(a.events.map(summaryOf)).toStrictEqual(b.events.map(summaryOf));
			expect(a.result.stepsTaken).toBe(b.result.stepsTaken);
		});

		it('the spec, the options and the bounds are not changed', async () => {
			const spec = specOf(SQUARE);
			const bounds = { seconds: 30, steps: 10_000 };
			const options = optionsOf();
			const before = structuredClone({ spec, options, bounds });
			const source = createSource(spec, options, bounds);
			source.start('iterate');
			await drain(source);
			// WHY toEqual: the reader's byPath has a null prototype, which structuredClone drops.
			expect({ spec, options, bounds }).toEqual(before);
		});
	});

	describe('the source’s own settles', () => {
		it('inertCancelResult: cancel, no events, no steps, an empty heap', () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			expect(source.inertCancelResult()).toStrictEqual({
				outcome: 'cancel',
				ok: false,
				events: [],
				stepsTaken: 0,
				value: null,
				text: null,
				error: null,
				modelBreak: null,
				heap: [],
			});
		});

		it('sourceDefectResult of an Error: a defect with its message', () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			expect(source.sourceDefectResult(new Error('boom'))).toMatchObject({
				outcome: 'error',
				ok: false,
				error: { kind: 'defect', message: 'boom' },
			});
		});

		it('sourceDefectResult carries the events emitted and the steps taken so far', async () => {
			const source = createSource(specOf(SQUARE), optionsOf(), BOUNDS);
			source.start('iterate');
			const first = await source.events.next();
			expect(source.sourceDefectResult(new Error('boom'))).toMatchObject({
				outcome: 'error',
				events: [first.value],
				stepsTaken: 1,
			});
		});

		it('a defect result taken mid-run copies the events: the run goes on unchanged', async () => {
			const source = createSource(specOf(SQUARE), optionsOf(), BOUNDS);
			source.start('iterate');
			await source.events.next();
			const early = source.sourceDefectResult(new Error('boom'));
			const { result } = await drain(source);
			expect(early.events).toHaveLength(1);
			expect(result.outcome).toBe('complete');
		});

		it('sourceDefectResult of a non-Error: its String', () => {
			const source = createSource(specOf('5'), optionsOf(), BOUNDS);
			expect(source.sourceDefectResult(42).error).toStrictEqual({
				kind: 'defect',
				message: '42',
			});
		});
	});
});
