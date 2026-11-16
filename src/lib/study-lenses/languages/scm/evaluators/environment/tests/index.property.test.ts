import fc from 'fast-check';
import { assert, describe, expect, it } from 'vitest';

import read from '../../../lib/reading/read.js';
import type { ReadSuccess } from '../../../lib/reading/types.js';
import substitution from '../../substitution/index.js';
import environment from '../index.js';

// WHY the cast: '5' reads.
const READ = read('5') as ReadSuccess;

const answerOf = (seconds: unknown, steps: unknown) =>
	environment.main({
		source: '5',
		read: READ,
		// WHY the casts: bounds of every shape are the case under test.
		seconds: seconds as number,
		steps: steps as number,
	});

/** Names a generated program may define, then use. */
const NAMES = ['a', 'b', 'c'] as const;

/**
 * An expression over integers, the defined names, arithmetic, `if`, `let` and
 * a `lambda` applied — no division, whose exact rationals neither machine
 * models, and nothing substitution breaks on.
 */
const expression = (names: readonly string[]): fc.Arbitrary<string> =>
	fc.letrec<{ expr: string }>((tie) => ({
		expr: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			fc.integer({ min: -9, max: 9 }).map(String),
			...(names.length > 0 ? [fc.constantFrom(...names)] : []),
			fc
				.tuple(fc.constantFrom('+', '-', '*'), tie('expr'), tie('expr'))
				.map(([op, left, right]) => `(${op} ${left} ${right})`),
			fc
				.tuple(tie('expr'), tie('expr'), tie('expr'), tie('expr'))
				.map(([l, r, yes, no]) => `(if (< ${l} ${r}) ${yes} ${no})`),
			fc
				.tuple(tie('expr'), tie('expr'))
				.map(([bound, body]) => `(let ((z ${bound})) (+ z ${body}))`),
			fc
				.tuple(tie('expr'), tie('expr'))
				.map(([body, argument]) => `((lambda (w) (* w ${body})) ${argument})`),
		),
	})).expr;

/** Up to five top-level forms: each a definition of the next name, or an expression. */
const programs = (): fc.Arbitrary<string> =>
	fc.array(fc.boolean(), { minLength: 1, maxLength: 5 }).chain((kinds) => {
		const forms = kinds.map((isDefinition, index) => {
			const defined = NAMES.filter((_, j) => j < index && kinds[j] === true);
			const body = expression(defined);
			return isDefinition && index < NAMES.length
				? body.map((text) => `(define ${NAMES[index]} ${text})`)
				: body;
		});
		return fc.tuple(...forms).map((texts) => texts.join('\n'));
	});

/** A run's outcome, and its top-level values and global definitions, in order, as texts. */
async function formsOf(
	evaluator: typeof environment | typeof substitution,
	source: string,
	options: Readonly<Record<string, boolean>>,
): Promise<{ outcome: string; forms: string[] }> {
	const answer = evaluator.main({
		source,
		// WHY the cast: every generated program reads.
		read: read(source) as ReadSuccess,
		options,
	});
	assert(!('refused' in answer));
	const result = await answer;
	const forms = result.events.flatMap((event) => {
		if (event.event === 'value') {
			return [`${String(event.formIndex)} = ${event.text}`];
		}
		if (
			event.event === 'define' &&
			(!('frameId' in event) || event.frameId === 0)
		) {
			return [`${String(event.datumPath)} ${event.name} = ${event.text}`];
		}
		return [];
	});
	return { outcome: result.outcome, forms };
}

const ENVIRONMENT_GATES = {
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
};

const SUBSTITUTION_GATES = {
	form: false,
	rewrite: false,
	modelBreak: false,
	error: false,
};

describe('environment.main — properties', () => {
	it('any finite positive seconds and positive whole steps → a handle echoing them', () => {
		fc.assert(
			fc.property(
				fc.double({ min: Number.MIN_VALUE, max: 1e9, noNaN: true }),
				fc.integer({ min: 1, max: Number.MAX_SAFE_INTEGER }),
				(seconds, steps) => {
					const answer = answerOf(seconds, steps);
					expect(answer).toMatchObject({ seconds, steps });
					expect('refused' in answer).toBe(false);
				},
			),
		);
	});

	it('any steps that is not a positive whole number → refused, under a valid seconds', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					fc.integer({ max: 0 }),
					fc
						.double({ noNaN: false })
						.filter((x) => !Number.isInteger(x) || x <= 0),
					fc.string(),
					fc.constant(null),
				),
				(steps) => {
					expect(answerOf(1, steps)).toStrictEqual({
						refused: true,
						reason: 'steps must be a positive whole number',
					});
				},
			),
		);
	});

	it('any seconds that is not a finite positive number → refused, ahead of an invalid steps', () => {
		fc.assert(
			fc.property(
				fc.oneof(
					fc.double({ max: 0 }),
					fc.constantFrom(Number.NaN, Number.POSITIVE_INFINITY),
					fc.string(),
					fc.constant(null),
				),
				(seconds) => {
					expect(answerOf(seconds, 0)).toStrictEqual({
						refused: true,
						reason: 'seconds must be a positive finite number',
					});
				},
			),
		);
	});

	it('any options value whatever → a refusal or a handle, never a throw', () => {
		fc.assert(
			fc.property(fc.anything(), (options) => {
				const answer = environment.main({
					source: '5',
					read: READ,
					// WHY the cast: options of every shape are the case under test.
					options: options as Record<string, boolean>,
				});
				expect(typeof answer).toBe('object');
			}),
		);
	});

	it('a program both evaluators run to its end gives the same values and global definitions, form by form', async () => {
		await fc.assert(
			fc.asyncProperty(programs(), async (source) => {
				expect(
					environment.applicability({
						source,
						read: read(source) as ReadSuccess,
					}),
				).toBe(true);
				const ours = await formsOf(environment, source, ENVIRONMENT_GATES);
				const theirs = await formsOf(substitution, source, SUBSTITUTION_GATES);
				expect(ours.outcome).toBe('complete');
				expect(theirs.outcome).toBe('complete');
				expect(ours.forms).toStrictEqual(theirs.forms);
			}),
			{ numRuns: 100 },
		);
	});
});
