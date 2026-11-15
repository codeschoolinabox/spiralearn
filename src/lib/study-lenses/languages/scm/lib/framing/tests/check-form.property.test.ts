import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import toTerm from '../../substituting/to-term.js';
import checkForm from '../check-form.js';

// WHY a token grammar: the shapes worth checking are keyword-headed lists with
// the wrong counts, dotted tails and misplaced definitions; uniform random
// datums almost never form one.
const TOKENS = [
	'x',
	'f',
	'1',
	'"s"',
	'#t',
	'()',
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
	'=>',
	'when',
	'let*',
] as const;

const KEYWORDS = TOKENS.slice(TOKENS.indexOf('define'));

const source = () =>
	fc.letrec<{ expression: string }>((tie) => ({
		expression: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			{ weight: 1, arbitrary: fc.constantFrom(...TOKENS) },
			{
				weight: 2,
				arbitrary: fc
					.tuple(
						fc.oneof(fc.constantFrom(...KEYWORDS), tie('expression')),
						fc.array(tie('expression'), { maxLength: 3 }),
						fc.oneof(
							{ weight: 5, arbitrary: fc.constant(null) },
							{ weight: 1, arbitrary: tie('expression') },
						),
					)
					.map(([head, rest, tail]) =>
						tail === null
							? `(${[head, ...rest].join(' ')})`
							: `(${[head, ...rest].join(' ')} . ${tail})`,
					),
			},
		),
	})).expression;

describe.skip('checkForm — properties', () => {
	it("agrees with the substitution machine's toTerm: the same failure, or none", () => {
		fc.assert(
			fc.property(source(), (text) => {
				const result = read(text);
				fc.pre(result.ok);
				const datum = result.datums[0];
				const converted = toTerm(datum, '$.0');
				expect(checkForm({ datum, path: '$.0' })).toStrictEqual(
					converted.kind === 'syntax' ? converted : null,
				);
			}),
			{ numRuns: 2000 },
		);
	});

	it('a quotation is data: any datum under quote → null', () => {
		fc.assert(
			fc.property(source(), (text) => {
				const result = read(`(quote ${text})`);
				fc.pre(result.ok);
				expect(
					checkForm({
						datum: result.datums[0],
						path: '$.0',
					}),
				).toBeNull();
			}),
		);
	});

	it('a failure is always frozen and of kind syntax', () => {
		fc.assert(
			fc.property(source(), (text) => {
				const result = read(text);
				fc.pre(result.ok);
				const failure = checkForm({
					datum: result.datums[0],
					path: '$.0',
				});
				fc.pre(failure !== null);
				expect([failure?.kind, Object.isFrozen(failure)]).toStrictEqual([
					'syntax',
					true,
				]);
			}),
		);
	});
});
