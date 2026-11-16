import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../../lib/reading/read.js';
import type { ReadSuccess } from '../../../lib/reading/types.js';
import createSource from '../create-source.js';
import resolveOptions from '../resolve-options.js';
import type EnvironmentEvent from '../types/environment-event.js';
import type EnvironmentMoment from '../types/environment-moment.js';
import type EnvironmentOptions from '../types/environment-options.js';
import type EnvironmentResult from '../types/environment-result.js';
import type ResolvedEnvironmentOptions from '../types/resolved-environment-options.js';

const MOMENTS: readonly EnvironmentMoment[] = [
	'form',
	'lookup',
	'procedure',
	'call',
	'primitive',
	'mutate',
	'let',
	'define',
	'assign',
	'return',
	'delay',
	'force',
	'remember',
	'value',
	'error',
];

/** Programs that, together, reach every moment and every outcome the machine itself ends on. */
const PROGRAMS = [
	'(define (square x) (* x x))\n(square (+ 2 3))',
	'(define (f n) (if (= n 0) 1 (* n (f (- n 1)))))\n(f 3)',
	'(define (g p c n) (if (> c n) p (g (* c p) (+ c 1) n)))\n(g 1 1 3)',
	'(define c 0)\n(set! c 1)\nc',
	'(define p (cons 1 2))\n(set-car! p p)\np',
	'(define s (cons-stream 1 (/ 1 0)))\n(car s)',
	'(define d (delay (* 6 7)))\n(force d)\n(force d)',
	'(let ((x 1)) (and x (or #f x)))',
	'(define (h) (define y 2) y)\n(h)',
	'(cond (#f 1) (else 2))',
	'(apply + (list 1 2))',
	'(car 1)',
	'(let* ((x 1)) x)',
	'',
] as const;

const gates = () =>
	fc.record(
		Object.fromEntries(MOMENTS.map((moment) => [moment, fc.boolean()])),
	) as fc.Arbitrary<EnvironmentOptions>;

async function runOf(
	program: string,
	options?: EnvironmentOptions,
): Promise<EnvironmentResult> {
	const source = createSource(
		// WHY the cast: every program in the pool reads.
		{ source: program, read: read(program) as ReadSuccess },
		resolveOptions(options) as ResolvedEnvironmentOptions,
		{ seconds: 30, steps: 10_000 },
	);
	source.start('iterate');
	for (;;) {
		const pulled = await source.events.next();
		if (pulled.done === true) break;
	}
	return source.result;
}

/** An event without its place among the emitted ones. */
const unstamped = ({ step: _step, ...rest }: EnvironmentEvent) => rest;

describe.skip('createSource — properties', () => {
	it('the pool reaches every moment and every ending the machine gives', async () => {
		const results = await Promise.all(
			PROGRAMS.map((program) => runOf(program)),
		);
		const kinds = new Set(
			results.flatMap((result) => result.events.map((event) => event.event)),
		);
		expect(kinds).toStrictEqual(new Set(MOMENTS));
		expect(new Set(results.map((result) => result.outcome))).toStrictEqual(
			new Set(['complete', 'error']),
		);
	});

	it('a gated run emits exactly the open run’s events its gates allow, in order', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.constantFrom(...PROGRAMS),
				gates(),
				async (program, options) => {
					const resolved = resolveOptions(
						options,
					) as ResolvedEnvironmentOptions;
					const open = await runOf(program);
					const gated = await runOf(program, options);
					expect(gated.events.map(unstamped)).toStrictEqual(
						open.events.filter((event) => resolved[event.event]).map(unstamped),
					);
				},
			),
			{ numRuns: 60 },
		);
	});

	it('step numbers the emitted events from 1, without gaps, whatever the gates', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.constantFrom(...PROGRAMS),
				gates(),
				async (program, options) => {
					const { events } = await runOf(program, options);
					expect(events.map((event) => event.step)).toStrictEqual(
						events.map((_event, index) => index + 1),
					);
				},
			),
			{ numRuns: 60 },
		);
	});

	it('the gates change no step taken, no outcome, no value and no store', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.constantFrom(...PROGRAMS),
				gates(),
				async (program, options) => {
					const open = await runOf(program);
					const gated = await runOf(program, options);
					expect({
						outcome: gated.outcome,
						stepsTaken: gated.stepsTaken,
						text: gated.text,
						error: gated.error,
						frames: gated.frames.length,
						promises: gated.promises.length,
						heap: gated.heap.length,
					}).toStrictEqual({
						outcome: open.outcome,
						stepsTaken: open.stepsTaken,
						text: open.text,
						error: open.error,
						frames: open.frames.length,
						promises: open.promises.length,
						heap: open.heap.length,
					});
				},
			),
			{ numRuns: 60 },
		);
	});

	it('datumPath and span are null together, and a span is the reader’s for its path', async () => {
		await fc.assert(
			fc.asyncProperty(fc.constantFrom(...PROGRAMS), async (program) => {
				// WHY the cast: every program in the pool reads.
				const readOf = read(program) as ReadSuccess;
				const { events } = await runOf(program);
				for (const event of events) {
					// A second read of the same source: equal spans, not the same objects.
					expect(event.span).toStrictEqual(
						event.datumPath === null ? null : readOf.byPath[event.datumPath],
					);
				}
			}),
			{ numRuns: PROGRAMS.length },
		);
	});

	it('every frame and promise an event names is in the result’s stores', async () => {
		await fc.assert(
			fc.asyncProperty(fc.constantFrom(...PROGRAMS), async (program) => {
				const { events, frames, promises } = await runOf(program);
				const named = events.flatMap((event) => [
					...('frameId' in event ? [event.frameId] : []),
					...('parentFrameId' in event ? [event.parentFrameId] : []),
					...('callerFrameId' in event ? [event.callerFrameId] : []),
				]);
				for (const id of named) expect(frames[id]?.id).toBe(id);
				const promised = events.flatMap((event) =>
					'promiseId' in event ? [event.promiseId] : [],
				);
				for (const id of promised) expect(promises[id]).toBeDefined();
			}),
			{ numRuns: PROGRAMS.length },
		);
	});
});
