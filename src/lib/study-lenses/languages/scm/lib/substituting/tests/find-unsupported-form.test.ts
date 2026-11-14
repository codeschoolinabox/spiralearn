import { describe, expect, it } from 'vitest';

import read from '../../reading/read.js';
import type { DatumSequence, ReadSuccess } from '../../reading/types.js';
import findUnsupportedForm from '../find-unsupported-form.js';

// WHY read the source: datums written out by hand as nested pairs hide the
// program a row is about; every source here reads, so the cast holds.
const datumsOf = (source: string): DatumSequence =>
	(read(source) as ReadSuccess).datums;

describe('findUnsupportedForm', () => {
	describe('zero — nothing to find', () => {
		it('the empty program → null', () => {
			expect(findUnsupportedForm([])).toBeNull();
		});

		it('a program of atoms → null', () => {
			expect(findUnsupportedForm(datumsOf('1 x "s" #t'))).toBeNull();
		});
	});

	describe('one — a supported program and an unsupported one', () => {
		it('a substitution program → null', () => {
			expect(
				findUnsupportedForm(
					datumsOf('(define (square x) (* x x)) (square (+ 2 3))'),
				),
			).toBeNull();
		});

		it('a when → "when"', () => {
			expect(findUnsupportedForm(datumsOf('(when #t 1)'))).toBe('when');
		});
	});

	describe('many — every keyword in the list', () => {
		it.each([
			['(let* ((a 1)) a)', 'let*'],
			['(letrec ((f (lambda () 1))) (f))', 'letrec'],
			['(letrec* ((a 1)) a)', 'letrec*'],
			['(case 1 ((1) 2))', 'case'],
			['(do ((i 0 (+ i 1))) ((= i 3)))', 'do'],
			['(when #t 1)', 'when'],
			['(unless #f 1)', 'unless'],
			['`(1 2)', 'quasiquote'],
			['(unquote x)', 'unquote'],
			['(define-syntax m 1)', 'define-syntax'],
			['(let-syntax () 1)', 'let-syntax'],
			['(delay-force x)', 'delay-force'],
			['(parameterize () 1)', 'parameterize'],
			['(guard (e (#t 1)) 2)', 'guard'],
			['(case-lambda ((x) x))', 'case-lambda'],
			[
				'(define-record-type point (make-point x) point?)',
				'define-record-type',
			],
			['(f ,@x)', 'unquote-splicing'],
			['(letrec-syntax () 1)', 'letrec-syntax'],
			['(let-values (((a b) (values 1 2))) a)', 'let-values'],
			['(let*-values (((a) (values 1))) a)', 'let*-values'],
			['(define-values (a b) (values 1 2))', 'define-values'],
			['(cond-expand (else 1))', 'cond-expand'],
			['(let loop ((i 0)) i)', 'named let'],
		])('%s → %s', (source, expected) => {
			expect(findUnsupportedForm(datumsOf(source))).toBe(expected);
		});

		it('the first in document order wins', () => {
			expect(findUnsupportedForm(datumsOf('(f (when 1 2)) (unless 1 2)'))).toBe(
				'when',
			);
		});

		it('an outer form before its inner one', () => {
			expect(findUnsupportedForm(datumsOf('(unless #f (when #t 1))'))).toBe(
				'unless',
			);
		});

		it('a form nested deep inside a definition is found', () => {
			expect(
				findUnsupportedForm(
					datumsOf('(define (f x) (if x (+ 1 (case x ((1) 2))) 0))'),
				),
			).toBe('case');
		});
	});

	describe('boundaries — what is not a use', () => {
		it.each([
			['(set! x 1)'],
			['(delay 1)'],
			['(cons-stream 1 2)'],
			['(define (f) (define y 1) y)'],
			['(let ((a 1)) a)'],
			['(cond (else 1))'],
		])('%s, a model break or a supported form → null', (source) => {
			expect(findUnsupportedForm(datumsOf(source))).toBeNull();
		});

		it.each([['(let)'], ['(let "x" 1)'], ['(let () 1)'], ['(let 5 1)']])(
			'%s, a let with no symbol second → null',
			(source) => {
				expect(findUnsupportedForm(datumsOf(source))).toBeNull();
			},
		);

		it.each([['("when" 1)'], ['(() 1)']])(
			'%s, a head that is no keyword symbol → null',
			(source) => {
				expect(findUnsupportedForm(datumsOf(source))).toBeNull();
			},
		);

		it('a string "quote" at a head hides nothing', () => {
			expect(findUnsupportedForm(datumsOf('("quote" (when 1))'))).toBe('when');
		});

		it('a later form is searched when an earlier one has none', () => {
			expect(findUnsupportedForm(datumsOf('(f 1) (when 1 2)'))).toBe('when');
		});

		it('a quoted when is data → null', () => {
			expect(findUnsupportedForm(datumsOf("'(when 1 2)"))).toBeNull();
		});

		it('a quote spelled out is data too → null', () => {
			expect(findUnsupportedForm(datumsOf('(quote (case 1))'))).toBeNull();
		});

		it('a quote that is not a head hides nothing', () => {
			expect(findUnsupportedForm(datumsOf('(f quote (when 1))'))).toBe('when');
		});

		it('a keyword as an operand is a name → null', () => {
			expect(findUnsupportedForm(datumsOf('(f when)'))).toBeNull();
		});

		it('case is matched exactly: WHEN → null', () => {
			expect(findUnsupportedForm(datumsOf('(WHEN #t 1)'))).toBeNull();
		});

		it('a keyword as a string → null', () => {
			expect(findUnsupportedForm(datumsOf('(f "when")'))).toBeNull();
		});

		it('a datum ten thousand lists deep is searched to its bottom', () => {
			// WHY JSON and not the reader: reading ten thousand nested lists took
			// 8.9 s here, past the test timeout; the datums are pairs as arrays.
			const deep = JSON.parse(
				`[${'[{"k":"symbol","l":"f"},['.repeat(10_000)}[{"k":"symbol","l":"when"},[{"k":"integer","l":"1"},null]]${',null]]'.repeat(10_000)}]`,
			) as DatumSequence;
			expect(findUnsupportedForm(deep)).toBe('when');
		});
	});

	describe('interfaces — a list headed by a keyword counts even where the program binds it (stated limit)', () => {
		it('a program defining when still uses it', () => {
			expect(
				findUnsupportedForm(datumsOf('(define (when p x) x) (when #t 1)')),
			).toBe('when');
		});

		it('a parameter list headed by a keyword counts', () => {
			expect(findUnsupportedForm(datumsOf('(lambda (do) 1)'))).toBe('do');
		});
	});
});
