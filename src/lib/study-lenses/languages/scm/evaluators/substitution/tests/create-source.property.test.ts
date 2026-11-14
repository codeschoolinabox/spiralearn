import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../../lib/reading/read.js';
import type { ReadSuccess } from '../../../lib/reading/types.js';
import createSource from '../create-source.js';
import resolveOptions from '../resolve-options.js';
import type ResolvedSubstitutionOptions from '../types/resolved-substitution-options.js';
import type SubstitutionEvent from '../types/substitution-event.js';
import type SubstitutionOptions from '../types/substitution-options.js';
import type SubstitutionResult from '../types/substitution-result.js';

const RULES = [
	'primitive',
	'compound',
	'apply',
	'name',
	'lambda',
	'quote',
	'if',
	'cond',
	'and',
	'or',
	'let',
	'begin',
] as const;

/** Programs that reach every outcome the machine itself ends on, and every rule. */
const PROGRAMS = [
	'(define (square x) (* x x))\n(square (+ 2 3))',
	'(define (f n) (if (= n 0) 1 (* n (f (- n 1)))))\n(f 3)',
	'(define (g p c n) (if (> c n) p (g (* c p) (+ c 1) n)))\n(g 1 1 3)',
	'(define c 0)\n(set! c 1)',
	'(car 1)',
	"(car '(1 2))",
	'(cond (#f 1) (else 2))',
	'(let ((x 1)) (and x (or #f x)))',
	'(define (h) 1 2)\n(h)',
	'(apply + (list 1 2))',
	'((lambda (x) x) 3)',
	'',
] as const;

const gates = () =>
	fc.record({
		form: fc.boolean(),
		define: fc.boolean(),
		value: fc.boolean(),
		modelBreak: fc.boolean(),
		error: fc.boolean(),
		rewrite: fc.record(
			Object.fromEntries(RULES.map((rule) => [rule, fc.boolean()])),
		),
	});

async function runOf(
	program: string,
	options?: SubstitutionOptions,
): Promise<SubstitutionResult> {
	const source = createSource(
		// WHY the cast: every program in the pool reads.
		{ source: program, read: read(program) as ReadSuccess },
		resolveOptions(options) as ResolvedSubstitutionOptions,
		{ seconds: 30, steps: 10_000 },
	);
	source.start('iterate');
	for (;;) {
		const pulled = await source.events.next();
		if (pulled.done === true) break;
	}
	return source.result;
}

const isOn = (
	event: SubstitutionEvent,
	options: ResolvedSubstitutionOptions,
): boolean =>
	event.event === 'rewrite'
		? options.rewrite[event.rule]
		: options[event.event];

/** An event without its place among the emitted ones. */
const unstamped = ({ step: _step, ...rest }: SubstitutionEvent) => rest;

describe.skip('createSource — properties', () => {
	it('a gated run emits exactly the open run’s events its gates allow, in order', async () => {
		await fc.assert(
			fc.asyncProperty(
				fc.constantFrom(...PROGRAMS),
				gates(),
				async (program, options) => {
					const resolved = resolveOptions(
						options,
					) as ResolvedSubstitutionOptions;
					const open = await runOf(program);
					const gated = await runOf(program, options);
					expect(gated.events.map(unstamped)).toStrictEqual(
						open.events.filter((event) => isOn(event, resolved)).map(unstamped),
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

	it('the gates change no step taken, no outcome and no value', async () => {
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
					}).toStrictEqual({
						outcome: open.outcome,
						stepsTaken: open.stepsTaken,
						text: open.text,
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
});
