import { readdirSync, readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import isPrimitiveName from '../../../lib/evaluating/is-primitive-name.js';
import read from '../../../lib/reading/read.js';
import type { Datum, Pair, ReadSuccess } from '../../../lib/reading/types.js';
import DEFAULT_SECONDS from '../../default-seconds.js';
import DEFAULT_STEPS from '../../default-steps.js';
import type EvaluatorRefusal from '../../types/evaluator-refusal.js';
import substitution from '../index.js';
import resolveOptions from '../resolve-options.js';
import type ResolvedSubstitutionOptions from '../types/resolved-substitution-options.js';
import type SubstitutionEvent from '../types/substitution-event.js';
import type SubstitutionExecution from '../types/substitution-execution.js';
import type SubstitutionSpec from '../types/substitution-spec.js';

// WHY the casts: every source here reads; the extra fields are a spec's own,
// some of them wrong on purpose, so they are not held to its types here.
const specOf = (
	source: string,
	extra: Readonly<Record<string, unknown>> = {},
): SubstitutionSpec =>
	({
		source,
		read: read(source) as ReadSuccess,
		...extra,
	}) as SubstitutionSpec;

const ALL_GATES = resolveOptions({}) as ResolvedSubstitutionOptions;

/** Narrows a datum to a pair: `Array.isArray` cannot narrow a readonly tuple. */
const isPair = (datum: Datum | undefined): datum is Pair =>
	Array.isArray(datum);

const isRefusal = (
	answer: SubstitutionExecution | EvaluatorRefusal,
): answer is EvaluatorRefusal => 'refused' in answer;

/** The handle `main` answers; fails the test on a refusal. */
const handleOf = (spec: SubstitutionSpec): SubstitutionExecution => {
	const answer = substitution.main(spec);
	if (isRefusal(answer)) throw new Error(`refused: ${answer.reason}`);
	return answer;
};

const reasonOf = (spec: SubstitutionSpec): string => {
	const answer = substitution.main(spec);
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

// WHY a wide budget: count-change takes ~177k steps, about 2 s alone; the step
// cap still bounds a runaway, and a loaded or coverage run must not end it as
// 'timeout'.
const CORPUS_SECONDS = { seconds: 120 } as const;

const GATES_OFF = {
	form: false,
	rewrite: false,
	define: false,
	value: false,
	modelBreak: false,
	error: false,
} as const;

const KEYWORDS = new Set([
	'define',
	'lambda',
	'if',
	'cond',
	'else',
	'and',
	'or',
	'let',
	'begin',
	'quote',
	'set!',
	'delay',
	'cons-stream',
]);

/** Every symbol of a datum, outside quotations, on an own stack. */
function symbolsOf(datums: readonly Datum[]): {
	used: Set<string>;
	bound: Set<string>;
} {
	const used = new Set<string>();
	const bound = new Set<string>();
	const stack: Datum[] = Array.from(datums);
	const listOf = (datum: Datum): Datum[] => {
		const items: Datum[] = [];
		let rest: Datum = datum;
		while (isPair(rest)) {
			items.push(rest[0]);
			rest = rest[1];
		}
		if (rest !== null) items.push(rest);
		return items;
	};
	const symbolOf = (datum: Datum | undefined): string | null =>
		datum !== undefined &&
		datum !== null &&
		!isPair(datum) &&
		datum.k === 'symbol'
			? datum.l
			: null;
	const bindAll = (datum: Datum) => {
		for (const item of listOf(datum)) {
			const name = symbolOf(item);
			if (name !== null) bound.add(name);
		}
	};
	for (;;) {
		const datum = stack.pop();
		if (datum === undefined) break;
		if (!isPair(datum)) {
			const name = symbolOf(datum);
			if (name !== null) used.add(name);
			continue;
		}
		const items = listOf(datum);
		const [head, second] = items;
		const keyword = symbolOf(head);
		if (keyword === 'quote') continue;
		if (keyword === 'define' && second !== undefined) {
			if (isPair(second)) bindAll(second);
			const name = symbolOf(second);
			if (name !== null) bound.add(name);
		}
		if (keyword === 'lambda' && second !== undefined) bindAll(second);
		if (keyword === 'let' && second !== undefined) {
			for (const binding of listOf(second)) {
				const name = isPair(binding) ? symbolOf(binding[0]) : null;
				if (name !== null) bound.add(name);
			}
		}
		for (const item of items) stack.push(item);
	}
	return { used, bound };
}

/** The names a program uses that it does not define and the machine does not supply. */
const unresolvedOf = (datums: readonly Datum[]): string[] => {
	const { used, bound } = symbolsOf(datums);
	return Array.from(used).filter(
		(name) =>
			!KEYWORDS.has(name) &&
			!bound.has(name) &&
			!isPrimitiveName(name) &&
			name !== 'apply' &&
			name !== 'force',
	);
};

const isEvent =
	<K extends SubstitutionEvent['event']>(kind: K) =>
	(
		event: SubstitutionEvent,
	): event is Extract<SubstitutionEvent, { event: K }> =>
		event.event === kind;

describe('substitution', () => {
	describe('the evaluator', () => {
		it('is frozen, named substitution, with applicability and main', () => {
			expect(Object.isFrozen(substitution)).toBe(true);
			expect(substitution.name).toBe('substitution');
			expect(typeof substitution.applicability).toBe('function');
			expect(typeof substitution.main).toBe('function');
		});
	});

	describe('applicability', () => {
		it.each([
			['the empty program', ''],
			['a value', '5'],
			[
				'the machine’s own forms',
				"(define (f x) (if x (cond (else 'a)) (let ((y 1)) y)))",
			],
			['a model-break form', '(define c 0)\n(set! c 1)'],
			['a quoted unsupported keyword', "'(let* ((x 1)) x)"],
		])('%s → applicable', (_name, source) => {
			expect(substitution.applicability(specOf(source))).toBe(true);
		});

		it.each([
			['let*', '(let* ((x 1)) x)'],
			['a named let', '(let loop ((i 0)) i)'],
			['when, nested', '(define (f) (when #t 1))'],
		])('%s → not applicable', (_name, source) => {
			expect(substitution.applicability(specOf(source))).toBe(false);
		});

		it('the bounds and the options play no part', () => {
			expect(
				substitution.applicability(
					specOf('(let* ((x 1)) x)', {
						seconds: -1,
						options: { form: false },
					}),
				),
			).toBe(false);
			expect(substitution.applicability(specOf('5', { steps: 0 }))).toBe(true);
		});
	});

	describe('main — refusals', () => {
		it('options it does not know → refused, resolveOptions’ reason word for word', () => {
			expect(
				reasonOf(
					specOf('5', {
						// WHY the cast: an unknown key is the case under test.
						options: { colour: true } as unknown as SubstitutionSpec['options'],
					}),
				),
			).toBe('unknown option "colour"');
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
						options: { colour: true } as unknown as SubstitutionSpec['options'],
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
			const answer = substitution.main(specOf('5', extra));
			expect('refused' in answer).toBe(true);
			expect(Object.isFrozen(answer)).toBe(true);
		});

		it('a refusal is exactly refused: true and its reason, nothing else', () => {
			expect(substitution.main(specOf('5', { steps: 0 }))).toStrictEqual({
				refused: true,
				reason: 'steps must be a positive whole number',
			});
		});

		it('main never throws on an unusual spec: a non-object options value is a refusal', () => {
			expect(
				reasonOf(
					specOf('5', {
						options: null as unknown as SubstitutionSpec['options'],
					}),
				),
			).toBe('options must be an object');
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
			expect(names).toStrictEqual(['form', 'rewrite', 'value']);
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

		it('the spec’s options reach the run: rewrite off → no rewrite events', async () => {
			const result = await handleOf(
				specOf('(+ 1 2)', { options: { rewrite: false } }),
			);
			expect(result.events.map((event) => event.event)).toStrictEqual([
				'form',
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

		it('main does not check applicability: an unsupported form is run and answered by the machine', async () => {
			const result = await handleOf(specOf('(let* ((x 1)) x)'));
			expect(result).toMatchObject({
				outcome: 'error',
				error: { kind: 'syntax' },
			});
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
		it('has programs', () => {
			expect(PROGRAMS.length).toBeGreaterThan(0);
		});

		it.each(PROGRAMS)(
			'%s: an applicable program completes, with its value line, or ends at a model break',
			async (program) => {
				const source = sourceOf(program);
				const spec = specOf(source, CORPUS_SECONDS);
				if (!substitution.applicability(spec)) return;
				const result = await handleOf(spec);
				expect(['complete', 'model-break']).toContain(result.outcome);
				const valueLine = valueLineOf(source);
				if (result.outcome === 'complete' && valueLine !== null) {
					expect(result.text).toBe(valueLine);
				}
			},
			120_000,
		);

		it('the corpus run is not vacuous: some programs complete with a value line, some break', async () => {
			const outcomes = await Promise.all(
				PROGRAMS.map(async (program) => {
					const source = sourceOf(program);
					const spec = specOf(source, {
						...CORPUS_SECONDS,
						options: GATES_OFF,
					});
					if (!substitution.applicability(spec)) return 'not-applicable';
					const result = await handleOf(spec);
					return result.outcome === 'complete' && valueLineOf(source) !== null
						? 'checked'
						: result.outcome;
				}),
			);
			expect(outcomes).toContain('checked');
			expect(outcomes).toContain('model-break');
		}, 120_000);

		it.each(PROGRAMS)(
			'%s: every free name is defined in the program, a primitive, or apply or force',
			(program) => {
				expect(
					unresolvedOf(specOf(sourceOf(program)).read.datums),
				).toStrictEqual([]);
			},
		);

		it('the walker finds what is free: (define (g) (h x)) leaves h and x', () => {
			expect(
				unresolvedOf(specOf('(define (g) (h x))').read.datums).toSorted(
					(left, right) => left.localeCompare(right),
				),
			).toStrictEqual(['h', 'x']);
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
					twin.matchAll(/^#{3,4} `([\w.]+)`$/gmu),
					(match) => match[1],
				),
			);
			const gates = new Set<string>();
			for (const [key, gate] of Object.entries(ALL_GATES)) {
				gates.add(key);
				if (typeof gate === 'object') {
					for (const rule of Object.keys(gate)) gates.add(`${key}.${rule}`);
				}
			}
			expect(headings).toStrictEqual(gates);
		});
	});

	describe('a run’s events, as a lens reads them', () => {
		it('the twin’s square example, through main', async () => {
			const result = await handleOf(
				specOf('(define (square x) (* x x))\n(square (+ 2 3))'),
			);
			const rewrites = result.events.filter(isEvent('rewrite'));
			expect(rewrites.map((event) => event.rule)).toStrictEqual([
				'primitive',
				'compound',
				'primitive',
			]);
			expect(result.text).toBe('25');
		});
	});
});
