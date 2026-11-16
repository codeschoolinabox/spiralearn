import { readdirSync, readFileSync } from 'node:fs';

import { assert, describe, expect, it } from 'vitest';

import read from '../../../lib/reading/read.js';
import type { ReadSuccess } from '../../../lib/reading/types.js';
import DEFAULT_SECONDS from '../../default-seconds.js';
import DEFAULT_STEPS from '../../default-steps.js';
import substitution from '../../substitution/index.js';
import type SubstitutionEvent from '../../substitution/types/substitution-event.js';
import type EvaluatorRefusal from '../../types/evaluator-refusal.js';
import environment from '../index.js';
import resolveOptions from '../resolve-options.js';
import type EnvironmentEvent from '../types/environment-event.js';
import type EnvironmentExecution from '../types/environment-execution.js';
import type EnvironmentSpec from '../types/environment-spec.js';
import type ResolvedEnvironmentOptions from '../types/resolved-environment-options.js';

// WHY the casts: every source here reads; the extra fields are a spec's own,
// some of them wrong on purpose, so they are not held to its types here.
const specOf = (
	source: string,
	extra: Readonly<Record<string, unknown>> = {},
): EnvironmentSpec =>
	({
		source,
		read: read(source) as ReadSuccess,
		...extra,
	}) as EnvironmentSpec;

const ALL_GATES = resolveOptions({}) as ResolvedEnvironmentOptions;

const isRefusal = (
	answer: EnvironmentExecution | EvaluatorRefusal,
): answer is EvaluatorRefusal => 'refused' in answer;

/** The handle `main` answers; fails the test on a refusal. */
const handleOf = (spec: EnvironmentSpec): EnvironmentExecution => {
	const answer = environment.main(spec);
	if (isRefusal(answer)) throw new Error(`refused: ${answer.reason}`);
	return answer;
};

const reasonOf = (spec: EnvironmentSpec): string => {
	const answer = environment.main(spec);
	if (!isRefusal(answer)) throw new Error('not refused');
	return answer.reason;
};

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

const sourceOf = (program: string): string =>
	readFileSync(new URL(program, CORPUS), 'utf8');

/** The program's `;; value:` line's text, or `null` where it has none. */
const valueLineOf = (source: string): string | null =>
	/^;; value: (.*)$/mu.exec(source)?.[1] ?? null;

/** The corpus programs that carry a value line, with it. */
const WITH_VALUE_LINE = PROGRAMS.flatMap((program) => {
	const line = valueLineOf(sourceOf(program));
	return line === null ? [] : [[program, line] as const];
});

// WHY a wide budget: count-change takes 780,487 steps; the step cap still bounds
// a runaway, and a loaded or coverage run must not end it as 'timeout'.
const CORPUS_SECONDS = 120;

/** Every gate off but `value` and `define`: the two the agreement reads. */
const AGREEMENT_GATES = Object.freeze({
	form: false,
	lookup: false,
	procedure: false,
	call: false,
	primitive: false,
	mutate: false,
	let: false,
	assign: false,
	return: false,
	delay: false,
	force: false,
	remember: false,
	error: false,
});

const SUBSTITUTION_AGREEMENT_GATES = Object.freeze({
	form: false,
	rewrite: false,
	modelBreak: false,
	error: false,
});

/** A text naming an id its machine mints for itself: not compared. */
const NAMES_AN_ID = /#\[(?:compound-procedure|promise) /u;

/** What a top-level form gave, as the agreement compares it. */
type FormRecord = {
	readonly formIndex: number;
	readonly name: string | null;
	readonly text: string | null;
};

const comparedText = (text: string): string | null =>
	NAMES_AN_ID.test(text) ? null : text;

const formIndexOf = (datumPath: string | null): number =>
	Number(datumPath?.split('.')[1]);

/** Each top-level form's value, or its global definition, in order. */
function environmentForms(events: readonly EnvironmentEvent[]): FormRecord[] {
	return events.flatMap((event): FormRecord[] => {
		if (event.event === 'value') {
			return [
				{
					formIndex: event.formIndex,
					name: null,
					text: comparedText(event.text),
				},
			];
		}
		if (event.event === 'define' && event.frameId === 0) {
			return [
				{
					formIndex: formIndexOf(event.datumPath),
					name: event.name,
					text: comparedText(event.text),
				},
			];
		}
		return [];
	});
}

function substitutionForms(events: readonly SubstitutionEvent[]): FormRecord[] {
	return events.flatMap((event): FormRecord[] => {
		if (event.event === 'value') {
			return [
				{
					formIndex: event.formIndex,
					name: null,
					text: comparedText(event.text),
				},
			];
		}
		if (event.event === 'define') {
			return [
				{
					formIndex: formIndexOf(event.datumPath),
					name: event.name,
					text: comparedText(event.text),
				},
			];
		}
		return [];
	});
}

/** Both runs' records of the forms both complete, up to the first one of them does not. */
async function agreementOf(source: string): Promise<{
	environment: FormRecord[];
	substitution: FormRecord[];
}> {
	const env = await handleOf(
		specOf(source, { seconds: CORPUS_SECONDS, options: AGREEMENT_GATES }),
	);
	// WHY: every program compared here runs to its end in this model; the forms
	// both complete are the substitution run's.
	assert(env.outcome === 'complete');
	const sub = substitution.main({
		...specOf(source),
		seconds: CORPUS_SECONDS,
		options: { ...SUBSTITUTION_AGREEMENT_GATES, form: true },
	});
	assert(!('refused' in sub));
	const subResult = await sub;
	const taken = subResult.events.flatMap((event) =>
		event.event === 'form' ? [event.formIndex] : [],
	);
	const cutoff =
		subResult.outcome === 'complete'
			? Number.POSITIVE_INFINITY
			: (taken.at(-1) ?? 0);
	const keep = (record: FormRecord) => record.formIndex < cutoff;
	return {
		environment: environmentForms(env.events).filter(keep),
		substitution: substitutionForms(subResult.events).filter(keep),
	};
}

describe.skip('environment', () => {
	describe('the evaluator', () => {
		it('is frozen, named environment, with applicability and main', () => {
			expect(Object.isFrozen(environment)).toBe(true);
			expect(environment.name).toBe('environment');
			expect(typeof environment.applicability).toBe('function');
			expect(typeof environment.main).toBe('function');
		});
	});

	describe('applicability', () => {
		it.each([
			['the empty program', ''],
			['a value', '5'],
			[
				'the machine’s own forms',
				"(define (f x) (if x (cond (else 'a)) (let ((y 1)) (and y (or y (begin y))))))",
			],
			['a set!', '(define c 0)\n(set! c 1)'],
			['a set-car!', '(define p (cons 1 2))\n(set-car! p 3)'],
			['a body’s define', '(define (f) (define y 1) y)'],
			['a promise', '(force (delay 1))'],
			['a cons-stream', '(cons-stream 1 2)'],
			['a quoted unsupported keyword', "'(let* ((x 1)) x)"],
		])('%s → applicable', (_name, source) => {
			expect(environment.applicability(specOf(source))).toBe(true);
		});

		it.each([
			['let*', '(let* ((x 1)) x)'],
			['a named let', '(let loop ((i 0)) i)'],
			['case', '(case 1 ((1) 2))'],
			['do', '(do ((i 0 (+ i 1))) ((= i 3) i))'],
			['when, nested', '(define (f) (when #t 1))'],
			['unless', '(unless #f 1)'],
			['letrec', '(letrec ((f 1)) f)'],
			['quasiquotation', '`(1 ,(+ 1 1))'],
		])('%s → not applicable', (_name, source) => {
			expect(environment.applicability(specOf(source))).toBe(false);
		});

		it('the bounds and the options play no part', () => {
			expect(
				environment.applicability(
					specOf('(let* ((x 1)) x)', {
						seconds: -1,
						options: { form: false },
					}),
				),
			).toBe(false);
			expect(environment.applicability(specOf('5', { steps: 0 }))).toBe(true);
		});

		it.each(PROGRAMS)(
			'%s: offered exactly when the substitution evaluator is',
			(program) => {
				const spec = specOf(sourceOf(program));
				expect(environment.applicability(spec)).toBe(
					substitution.applicability(spec),
				);
			},
		);
	});

	describe('main — refusals', () => {
		it('options it does not know → refused, resolveOptions’ reason word for word', () => {
			expect(
				reasonOf(
					specOf('5', {
						// WHY the cast: a substitution gate this machine does not have is the case under test.
						options: {
							rewrite: false,
						} as unknown as EnvironmentSpec['options'],
					}),
				),
			).toBe('unknown option "rewrite"');
		});

		it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY, '5', null])(
			'seconds %s → refused',
			(seconds) => {
				expect(
					// WHY the cast: a bound of the wrong type is a case under test.
					reasonOf(specOf('5', { seconds: seconds as number })),
				).toBe('seconds must be a positive finite number');
			},
		);

		it.each([0, -1, 2.5, Number.NaN, Number.POSITIVE_INFINITY, '5', null])(
			'steps %s → refused',
			(steps) => {
				expect(
					// WHY the cast: a bound of the wrong type is a case under test.
					reasonOf(specOf('5', { steps: steps as number })),
				).toBe('steps must be a positive whole number');
			},
		);

		it('the first failing rule decides: options, then seconds, then steps', () => {
			expect(
				reasonOf(
					specOf('5', {
						options: { colour: true } as unknown as EnvironmentSpec['options'],
						seconds: 0,
						steps: 0,
					}),
				),
			).toBe('unknown option "colour"');
			expect(reasonOf(specOf('5', { seconds: 0, steps: 0 }))).toBe(
				'seconds must be a positive finite number',
			);
		});

		it.each([
			['options', { options: { colour: true } }],
			['seconds', { seconds: 0 }],
			['steps', { steps: 0 }],
		])('a refusal of %s is frozen', (_name, extra) => {
			const answer = environment.main(specOf('5', extra));
			expect('refused' in answer).toBe(true);
			expect(Object.isFrozen(answer)).toBe(true);
		});

		it('a refusal is exactly refused: true and its reason, nothing else', () => {
			expect(environment.main(specOf('5', { steps: 0 }))).toStrictEqual({
				refused: true,
				reason: 'steps must be a positive whole number',
			});
		});

		it('main never throws on an unusual spec: a non-object options value is a refusal', () => {
			expect(
				reasonOf(
					specOf('5', {
						options: null as unknown as EnvironmentSpec['options'],
					}),
				),
			).toBe('options must be an object');
		});

		it('main never throws on options whose getter throws: a refusal', () => {
			const options = Object.defineProperty({}, 'form', {
				enumerable: true,
				get() {
					throw new Error('boom');
				},
			});
			expect(reasonOf(specOf('5', { options }))).toBe(
				'options could not be read',
			);
		});
	});

	describe('main — the handle', () => {
		it('echoes the source, the resolved options and the bounds, defaults included', () => {
			const handle = handleOf(specOf('5'));
			expect(handle.source).toBe('5');
			expect(handle.options).toStrictEqual(ALL_GATES);
			expect(handle.seconds).toBe(DEFAULT_SECONDS);
			expect(handle.steps).toBe(DEFAULT_STEPS);
		});

		it('a bound given as undefined is absent: the defaults', () => {
			const handle = handleOf(
				specOf('5', { seconds: undefined, steps: undefined }),
			);
			expect(handle.seconds).toBe(DEFAULT_SECONDS);
			expect(handle.steps).toBe(DEFAULT_STEPS);
		});

		it('echoes the spec’s own bounds and options', () => {
			const handle = handleOf(
				specOf('5', { seconds: 2, steps: 30, options: { form: false } }),
			);
			expect(handle).toMatchObject({
				seconds: 2,
				steps: 30,
				options: { form: false, value: true },
			});
		});

		it('await → the result: 5 completes with the value 5', async () => {
			const result = await handleOf(specOf('5'));
			expect(result).toMatchObject({
				outcome: 'complete',
				ok: true,
				text: '5',
			});
		});

		it('for await → the events, then the result', async () => {
			const handle = handleOf(specOf('(+ 1 2)'));
			const names: string[] = [];
			for await (const event of handle) names.push(event.event);
			expect(names).toStrictEqual(['form', 'lookup', 'primitive', 'value']);
			expect((await handle.result).text).toBe('3');
		});

		it('the spec’s bounds reach the run: a loop under steps 40 ends at the cap', async () => {
			const result = await handleOf(
				specOf('(define (loop) (loop))\n(loop)', { steps: 40 }),
			);
			expect(result).toMatchObject({
				outcome: 'iteration-limit',
				stepsTaken: 40,
			});
		});

		it('the spec’s seconds reach the run: a loop under seconds 0.05 ends at the budget', async () => {
			const result = await handleOf(
				specOf('(define (loop) (loop))\n(loop)', { seconds: 0.05 }),
			);
			expect(result.outcome).toBe('timeout');
			expect(result.stepsTaken).toBeLessThan(DEFAULT_STEPS);
		});

		it('the spec’s options reach the run: lookup off → no lookup events', async () => {
			const result = await handleOf(
				specOf('(+ 1 2)', { options: { lookup: false } }),
			);
			expect(result.events.map((event) => event.event)).toStrictEqual([
				'form',
				'primitive',
				'value',
			]);
		});

		it('the handle is inert: a cancel before any touch settles with no step taken', async () => {
			const handle = handleOf(specOf('(define (loop) (loop))\n(loop)'));
			handle.cancel();
			expect(await handle).toMatchObject({ outcome: 'cancel', stepsTaken: 0 });
		});

		it('a for-await break cancels the run and settles', async () => {
			const handle = handleOf(specOf('(define (loop) (loop))\n(loop)'));
			for await (const _event of handle) break;
			expect((await handle).outcome).toBe('cancel');
		});

		it('main does not check applicability: an unsupported form is run and ends as a syntax error', async () => {
			const result = await handleOf(specOf('(let* ((x 1)) x)'));
			expect(result).toMatchObject({
				outcome: 'error',
				error: { kind: 'syntax' },
			});
		});

		it('a program the substitution model breaks on runs to its end here', async () => {
			const result = await handleOf(specOf('(define c 0)\n(set! c 1)\nc'));
			expect(result).toMatchObject({ outcome: 'complete', text: '1' });
		});

		it('the spec is not changed', async () => {
			const spec = specOf('(+ 1 2)', { seconds: 3, steps: 50 });
			const before = structuredClone(spec);
			await handleOf(spec);
			// WHY toEqual: the reader's byPath has a null prototype, which structuredClone drops.
			expect(spec).toEqual(before);
		});
	});

	describe('the corpus', () => {
		it('has programs, and programs with a value line', () => {
			expect(PROGRAMS.length).toBeGreaterThan(0);
			expect(WITH_VALUE_LINE.length).toBeGreaterThan(0);
		});

		it.each(PROGRAMS)(
			'%s: completes under the default cap',
			async (program) => {
				const result = await handleOf(
					specOf(sourceOf(program), {
						seconds: CORPUS_SECONDS,
						options: AGREEMENT_GATES,
					}),
				);
				expect(result.outcome).toBe('complete');
				expect(result.stepsTaken).toBeLessThan(DEFAULT_STEPS);
			},
			120_000,
		);

		it.each(WITH_VALUE_LINE)(
			'%s: its value is its value line, %s',
			async (program, line) => {
				const result = await handleOf(
					specOf(sourceOf(program), {
						seconds: CORPUS_SECONDS,
						options: AGREEMENT_GATES,
					}),
				);
				expect(result.text).toBe(line);
			},
			120_000,
		);

		it('block-structure.scm, which has no value line, gives MIT 12.1’s 1.4142156862745097', async () => {
			const result = await handleOf(
				specOf(sourceOf('l1-procedures/block-structure.scm')),
			);
			expect(result).toMatchObject({
				outcome: 'complete',
				text: '1.4142156862745097',
			});
		});
	});

	describe('the machine twin', () => {
		it('its moment headings are the resolved options’ gates, one for one', () => {
			const twin = readFileSync(
				new URL('../notional-machine.md', import.meta.url),
				'utf8',
			);
			const headings = new Set(
				Array.from(
					twin.matchAll(/^#{3,4} `([\w.-]+)`$/gmu),
					(match) => match[1],
				),
			);
			expect(headings).toStrictEqual(new Set(Object.keys(ALL_GATES)));
		});
	});

	describe('agreeing with the substitution evaluator, form by form', () => {
		it.each(PROGRAMS)(
			'%s: the forms both complete give the same values and global definitions',
			async (program) => {
				const { environment: ours, substitution: theirs } = await agreementOf(
					sourceOf(program),
				);
				expect(ours).toStrictEqual(theirs);
			},
			120_000,
		);

		it('the agreement is not vacuous: the corpus’s shared forms number more than the programs', async () => {
			const counts = await Promise.all(
				PROGRAMS.map(
					async (program) =>
						(await agreementOf(sourceOf(program))).environment.length,
				),
			);
			expect(counts.reduce((sum, count) => sum + count, 0)).toBeGreaterThan(
				PROGRAMS.length,
			);
		}, 120_000);

		it('a program substitution breaks on: the forms before the break agree, and this run goes on', async () => {
			const source =
				'(define c 0)\n(define (inc) (set! c (+ c 1)) c)\n(+ c 1)\n(inc)\n(inc)';
			const { environment: ours, substitution: theirs } =
				await agreementOf(source);
			expect(ours).toStrictEqual([
				{ formIndex: 0, name: 'c', text: '0' },
				{ formIndex: 1, name: 'inc', text: null },
				{ formIndex: 2, name: null, text: '1' },
			]);
			expect(ours).toStrictEqual(theirs);
			expect((await handleOf(specOf(source))).text).toBe('2');
		});

		it('a body’s definition is not compared: it has no counterpart', async () => {
			const source = '(define (f) (define y 2) y)\n(f)';
			const run = await handleOf(specOf(source));
			const bodyDefines = run.events.filter(
				(event) => event.event === 'define' && event.frameId !== 0,
			);
			expect(bodyDefines).toHaveLength(1);
			expect(environmentForms(run.events)).toStrictEqual([
				{ formIndex: 0, name: 'f', text: null },
				{ formIndex: 1, name: null, text: '2' },
			]);
		});
	});
});
