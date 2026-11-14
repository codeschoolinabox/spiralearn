import { describe, expect, it } from 'vitest';

import allocatePair from '../../evaluating/allocate-pair.js';
import type Heap from '../../evaluating/types/heap.js';
import read from '../../reading/read.js';
import type { ReadSuccess } from '../../reading/types.js';
import toTerm from '../to-term.js';
import type LambdaProcedure from '../types/lambda-procedure.js';
import type SubstitutionValue from '../types/substitution-value.js';
import type Term from '../types/term.js';
import writeTerm from '../write-term.js';

/** The term a source's first datum converts to; fails the test on a refusal. */
const termOf = (source: string): Term => {
	// WHY read the source: a term written out by hand hides the expression a
	// row is about; every source here reads, so the cast holds.
	const result = toTerm((read(source) as ReadSuccess).datums[0], '$.0');
	if ('message' in result) throw new Error(result.message);
	return result;
};

const written = (source: string): string => writeTerm(termOf(source), []);

const valueTerm = (value: SubstitutionValue): Term => ({
	kind: 'value',
	value,
	origin: null,
});

const lambda = (id: number, name: string | null): LambdaProcedure => ({
	type: 'lambda',
	id,
	name,
	parameters: ['x'],
	rest: null,
	body: [{ kind: 'name', name: 'x', origin: null }],
	origin: null,
});

describe.skip('writeTerm', () => {
	describe('zero — the smallest terms', () => {
		it('a form of no items → "()"', () => {
			expect(writeTerm({ kind: 'form', items: [], origin: null }, [])).toBe(
				'()',
			);
		});

		it('\'() → "\'()"', () => {
			expect(written("'()")).toBe("'()");
		});
	});

	describe('one — each kind of term', () => {
		it.each([
			['42', '42'],
			['-7', '-7'],
			['3.0', '3.'],
			['0.5', '.5'],
			['#t', '#t'],
			['#f', '#f'],
			[String.raw`"a\"b"`, String.raw`"a\"b"`],
		])('the literal %s → %s, as write writes its value', (source, text) => {
			expect(written(source)).toBe(text);
		});

		it('a name → its name exactly as written', () => {
			expect(written('Hello-World')).toBe('Hello-World');
		});

		it.each(['+', 'car'] as const)(
			'the primitive %s → "#[compiled-procedure %s]"',
			(name) => {
				expect(writeTerm(valueTerm({ type: 'primitive', name }), [])).toBe(
					`#[compiled-procedure ${name}]`,
				);
			},
		);

		it.each([
			[{ type: 'symbol', name: 'primitive' } as const, 'primitive'],
			[{ type: 'empty-list' } as const, '()'],
		])('a data value as the whole term is written bare: %s', (value, text) => {
			expect(writeTerm(valueTerm(value), [])).toBe(text);
		});

		it('the unspecified value → "#!unspecific"', () => {
			expect(writeTerm(valueTerm({ type: 'unspecified' }), [])).toBe(
				'#!unspecific',
			);
		});

		it.each([
			["'x", "'x"],
			["'(1 2)", "'(1 2)"],
			['(quote (1 "s" #t))', '\'(1 "s" #t)'],
			["'(a . b)", "'(a . b)"],
			["'3.0", "'3."],
		])('the quotation %s → %s', (source, text) => {
			expect(written(source)).toBe(text);
		});

		it("a quotation inside the datum is data: ''a → \"'(quote a)\"", () => {
			expect(written("''a")).toBe("'(quote a)");
		});
	});

	describe('one — a lambda, as MIT writes a compound procedure', () => {
		it('a named one → "#[compound-procedure <id> <name>]"', () => {
			expect(writeTerm(valueTerm(lambda(12, 'square')), [])).toBe(
				'#[compound-procedure 12 square]',
			);
		});

		it('an anonymous one → "#[compound-procedure <id>]"', () => {
			expect(writeTerm(valueTerm(lambda(0, null)), [])).toBe(
				'#[compound-procedure 0]',
			);
		});

		it('inside a list value on the heap too', () => {
			const heap: Heap<LambdaProcedure> = [];
			const list = allocatePair(heap, lambda(3, 'f'), { type: 'empty-list' });
			expect(writeTerm(valueTerm(list), heap)).toBe(
				'(#[compound-procedure 3 f])',
			);
		});
	});

	describe('many — forms', () => {
		it.each([
			['(+ 1 2)', '(+ 1 2)'],
			['(square (+ 2 3))', '(square (+ 2 3))'],
			['(if (= n 0) 1 (* n (f (- n 1))))', '(if (= n 0) 1 (* n (f (- n 1))))'],
			["(define (f x) (cons x '(a b)))", "(define (f x) (cons x '(a b)))"],
			['(let ((x 1) (y 2.50)) (+ x y))', '(let ((x 1) (y 2.5)) (+ x y))'],
			['(lambda () 1)', '(lambda () 1)'],
			['(f   1\n  2)', '(f 1 2)'],
		])('%s → %s', (source, text) => {
			expect(written(source)).toBe(text);
		});

		it('values standing in a form are written where they stand', () => {
			const heap: Heap<LambdaProcedure> = [];
			const pair = allocatePair(
				heap,
				{ type: 'exact-integer', value: 1n },
				{ type: 'exact-integer', value: 2n },
			);
			const term: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'car', origin: null },
					valueTerm(pair),
					valueTerm(lambda(5, null)),
				],
				origin: null,
			};
			expect(writeTerm(term, heap)).toBe(
				"(car '(1 . 2) #[compound-procedure 5])",
			);
		});

		it.each([
			[{ type: 'symbol', name: 'primitive' } as const, "(f 'primitive)"],
			[{ type: 'empty-list' } as const, "(f '())"],
			[{ type: 'exact-integer', value: 1n } as const, '(f 1)'],
			[{ type: 'string', value: 's' } as const, '(f "s")'],
			[{ type: 'boolean', value: false } as const, '(f #f)'],
			[{ type: 'unspecified' } as const, '(f #!unspecific)'],
			[
				{ type: 'primitive', name: '+' } as const,
				'(f #[compiled-procedure +])',
			],
		])(
			'inside a form, a symbol, a pair or () is quoted, nothing else: %s',
			(value, text) => {
				const term: Term = {
					kind: 'form',
					items: [{ kind: 'name', name: 'f', origin: null }, valueTerm(value)],
					origin: null,
				};
				expect(writeTerm(term, [])).toBe(text);
			},
		);

		it("the notional machine's example: (list 'primitive #[compiled-procedure +])", () => {
			const term: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'list', origin: null },
					valueTerm({ type: 'symbol', name: 'primitive' }),
					valueTerm({ type: 'primitive', name: '+' }),
				],
				origin: null,
			};
			expect(writeTerm(term, [])).toBe(
				"(list 'primitive #[compiled-procedure +])",
			);
		});

		it("two forms deep, a data value is quoted too: (g (f 'a))", () => {
			const term: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'g', origin: null },
					{
						kind: 'form',
						items: [
							{ kind: 'name', name: 'f', origin: null },
							valueTerm({ type: 'symbol', name: 'a' }),
						],
						origin: null,
					},
				],
				origin: null,
			};
			expect(writeTerm(term, [])).toBe("(g (f 'a))");
		});

		it('a value nested in a quoted list value is not quoted again', () => {
			const heap: Heap<LambdaProcedure> = [];
			const inner = allocatePair(
				heap,
				{ type: 'symbol', name: 'a' },
				{
					type: 'empty-list',
				},
			);
			const outer = allocatePair(heap, inner, { type: 'empty-list' });
			const term: Term = {
				kind: 'form',
				items: [{ kind: 'name', name: 'f', origin: null }, valueTerm(outer)],
				origin: null,
			};
			expect(writeTerm(term, heap)).toBe("(f '((a)))");
		});
	});

	describe('boundaries — size and depth', () => {
		it('a form nested ten thousand deep is written', () => {
			let term: Term = { kind: 'name', name: 'x', origin: null };
			for (let depth = 0; depth < 10_000; depth += 1) {
				term = {
					kind: 'form',
					items: [{ kind: 'name', name: 'f', origin: null }, term],
					origin: null,
				};
			}
			expect(writeTerm(term, [])).toBe(
				`${'(f '.repeat(10_000)}x${')'.repeat(10_000)}`,
			);
		});

		it('a form nested ten thousand deep through its operator is written', () => {
			let term: Term = { kind: 'name', name: 'f', origin: null };
			for (let depth = 0; depth < 10_000; depth += 1) {
				term = {
					kind: 'form',
					items: [term, { kind: 'name', name: 'x', origin: null }],
					origin: null,
				};
			}
			expect(writeTerm(term, [])).toBe(
				`${'('.repeat(10_000)}f${' x)'.repeat(10_000)}`,
			);
		});

		it('a quoted list of ten thousand elements is written', () => {
			const source = `'(${Array.from({ length: 10_000 }, () => 'a').join(' ')})`;
			expect(written(source)).toBe(source);
		});

		it('a quoted datum nested ten thousand deep is written', () => {
			const source = `'${'('.repeat(10_000)}a${')'.repeat(10_000)}`;
			expect(written(source)).toBe(source);
		});
	});

	describe('interface — what the call leaves alone', () => {
		it('the term and the heap are not changed, a quotation included', () => {
			const heap: Heap<LambdaProcedure> = [];
			const pair = allocatePair(heap, lambda(1, 'g'), { type: 'empty-list' });
			const term: Term = {
				kind: 'form',
				items: [
					{ kind: 'name', name: 'f', origin: null },
					valueTerm(pair),
					termOf("'(1 2)"),
				],
				origin: null,
			};
			const beforeTerm = structuredClone(term);
			const beforeHeap = structuredClone(heap);
			writeTerm(term, heap);
			expect(term).toStrictEqual(beforeTerm);
			expect(heap).toStrictEqual(beforeHeap);
		});
	});
});
