import { describe, expect, it } from 'vitest';

import read from '../../lib/reading/read.js';
import type { ReadSuccess } from '../../lib/reading/types.js';
import makeLevel from '../make-level.js';

function facts(source: string): ReadSuccess {
	const result = read(source);
	if (!result.ok) {
		throw new Error(`did not read: ${source}`);
	}
	return result;
}

describe('makeLevel', () => {
	describe.skip('zero — nothing to refuse', () => {
		it('an empty program → no violations', () => {
			expect(makeLevel('l0-arithmetic').validate(facts(''))).toStrictEqual([]);
		});

		it.each([
			['l0-arithmetic'],
			['l1-procedures'],
			['l2-data'],
			['l3-state'],
			['l4-streams'],
			['l5-metacircular'],
		] as const)('%s admits (+ 1 2)', (key) => {
			expect(makeLevel(key).validate(facts('(+ 1 2)'))).toStrictEqual([]);
		});
	});

	describe.skip('one — identity and a single refusal', () => {
		it.each([
			['l0-arithmetic', 'L0 arithmetic'],
			['l1-procedures', 'L1 procedures'],
			['l2-data', 'L2 data'],
			['l3-state', 'L3 state'],
			['l4-streams', 'L4 streams'],
			['l5-metacircular', 'L5 metacircular'],
		] as const)('%s → label %s', (key, label) => {
			expect(makeLevel(key).label).toBe(label);
		});

		it('the key it was built from', () => {
			expect(makeLevel('l2-data').key).toBe('l2-data');
		});

		it('L1 refuses (set! x 1), naming L3 state', () => {
			expect(
				makeLevel('l1-procedures').validate(facts('(set! x 1)')),
			).toStrictEqual([
				{
					feature: 'set!',
					message:
						'`set!` is not admitted at L1 procedures; it is admitted from L3 state.',
					path: '$.0.0',
					span: facts('(set! x 1)').byPath['$.0.0'],
					admittingLevel: 'l3-state',
				},
			]);
		});

		it('L3 admits (set! x 1)', () => {
			expect(makeLevel('l3-state').validate(facts('(set! x 1)'))).toStrictEqual(
				[],
			);
		});

		it('a symbol spelling an Object.prototype member is admitted at no level', () => {
			expect(
				makeLevel('l5-metacircular')
					.validate(facts('__proto__'))
					.map((violation) => violation.message),
			).toStrictEqual(['`__proto__` is admitted at no level.']);
		});

		it('a feature no level admits → its message names no level', () => {
			expect(
				makeLevel('l5-metacircular').validate(facts('display')),
			).toStrictEqual([
				{
					feature: 'display',
					message: '`display` is admitted at no level.',
					path: '$.0',
					span: facts('display').byPath['$.0'],
					admittingLevel: null,
				},
			]);
		});

		it('a structure is written without backticks in its message', () => {
			expect(
				makeLevel('l1-procedures')
					.validate(facts('(lambda () 1 2)'))
					.map((violation) => violation.message),
			).toStrictEqual([
				'a body of several expressions is not admitted at L1 procedures; it is admitted from L3 state.',
			]);
		});
	});

	describe.skip('many — every refused demand, in order', () => {
		it('L0 refuses define and car in (define (f x) (car x))', () => {
			expect(
				makeLevel('l0-arithmetic')
					.validate(facts('(define (f x) (car x))'))
					.map((violation) => [violation.feature, violation.path]),
			).toStrictEqual([
				['define', '$.0.0'],
				['car', '$.0.1.1.0.0'],
			]);
		});

		it('L2 keeps only what ranks above it in (set! x (car 1))', () => {
			expect(
				makeLevel('l2-data')
					.validate(facts('(set! x (car 1))'))
					.map((violation) => violation.feature),
			).toStrictEqual(['set!']);
		});
	});

	describe.skip('boundaries — a feature at exactly the level', () => {
		it('L2 admits car', () => {
			expect(makeLevel('l2-data').validate(facts('(car 1)'))).toStrictEqual([]);
		});

		it('L1 refuses car', () => {
			expect(
				makeLevel('l1-procedures')
					.validate(facts('(car 1)'))
					.map((violation) => violation.admittingLevel),
			).toStrictEqual(['l2-data']);
		});

		it('L5 admits apply', () => {
			expect(
				makeLevel('l5-metacircular').validate(facts('(apply 1 2)')),
			).toStrictEqual([]);
		});

		it('L4 refuses apply', () => {
			expect(
				makeLevel('l4-streams')
					.validate(facts('(apply 1 2)'))
					.map((violation) => violation.feature),
			).toStrictEqual(['apply']);
		});

		it('spans are consulted only for a refused demand → an admitted program with no spans', () => {
			expect(
				makeLevel('l0-arithmetic').validate({
					datums: facts('(+ 1 2)').datums,
					byPath: {},
				}),
			).toStrictEqual([]);
		});
	});

	describe.skip('interfaces — frozen results and the reference', () => {
		it('the level is frozen', () => {
			expect(Object.isFrozen(makeLevel('l0-arithmetic'))).toBe(true);
		});

		it('its docs are frozen', () => {
			expect(Object.isFrozen(makeLevel('l0-arithmetic').docs)).toBe(true);
		});

		it('the violations are frozen', () => {
			expect(
				Object.isFrozen(makeLevel('l0-arithmetic').validate(facts('car'))),
			).toBe(true);
		});

		it('an empty list of violations is frozen', () => {
			expect(
				Object.isFrozen(makeLevel('l0-arithmetic').validate(facts(''))),
			).toBe(true);
		});

		it('each violation is frozen', () => {
			expect(
				Object.isFrozen(makeLevel('l0-arithmetic').validate(facts('car'))[0]),
			).toBe(true);
		});

		it("L0's reference", () => {
			expect(makeLevel('l0-arithmetic').docs.reference).toBe(
				[
					'## L0 arithmetic',
					'',
					'Admits:',
					'',
					'- primitives: `+`, `-`, `*`, `/`, `<`, `=`, `>`',
				].join('\n'),
			);
		});

		it("L1's reference", () => {
			expect(makeLevel('l1-procedures').docs.reference).toBe(
				[
					'## L1 procedures',
					'',
					'Admits what L0 arithmetic admits, and:',
					'',
					'- keywords: `define`, `if`, `cond`, `else`, `and`, `or`, `lambda`, `let`',
					'- primitives: `not`, `>=`, `<=`, `true`, `false`, `remainder`, `error`',
				].join('\n'),
			);
		});

		it("L2's reference", () => {
			expect(makeLevel('l2-data').docs.reference).toBe(
				[
					'## L2 data',
					'',
					'Admits what L1 procedures admits, and:',
					'',
					'- keywords: `quote`',
					'- primitives: `cons`, `car`, `cdr`, `list`, `caar`, `cadr`, `cdar`, `cddr`, `caddr`, `cdddr`, `cadddr`, `null?`, `pair?`, `eq?`, `symbol?`, `number?`',
					'- structures: dotted-tail parameters',
				].join('\n'),
			);
		});

		it("L3's reference", () => {
			expect(makeLevel('l3-state').docs.reference).toBe(
				[
					'## L3 state',
					'',
					'Admits what L2 data admits, and:',
					'',
					'- keywords: `set!`, `begin`',
					'- primitives: `set-car!`, `set-cdr!`',
					'- structures: a body of several expressions',
				].join('\n'),
			);
		});

		it("L4's reference", () => {
			expect(makeLevel('l4-streams').docs.reference).toBe(
				[
					'## L4 streams',
					'',
					'Admits what L3 state admits, and:',
					'',
					'- keywords: `delay`, `cons-stream`',
					'- primitives: `force`',
				].join('\n'),
			);
		});

		it("L5's reference", () => {
			expect(makeLevel('l5-metacircular').docs.reference).toBe(
				[
					'## L5 metacircular',
					'',
					'Admits what L4 streams admits, and:',
					'',
					'- primitives: `eval`, `apply`',
				].join('\n'),
			);
		});
	});

	describe.skip('exceptions — facts that did not come from one read', () => {
		it('a refused demand whose path has no span → throws naming the path', () => {
			expect(() =>
				makeLevel('l1-procedures').validate({
					datums: facts('(set! x 1)').datums,
					byPath: {},
				}),
			).toThrow('$.0.0');
		});
	});
});
