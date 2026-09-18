/**
 * @file Scheme snippets for the bench, including the broken ones.
 *
 * The broken half is not decoration. `skim` is LENIENT — it returns a tree AND
 * failures — and a proto that blanks its stage on `(a b` has failed the bench.
 * Every entry below is walked in the eyeball session.
 */

export type Sample = { readonly label: string; readonly source: string };

const samples: ReadonlyArray<Sample> = [
	{ label: 'square', source: '(define (square x) (* x x))' },
	{
		label: 'factorial',
		source: '(define (fact n)\n  (if (= n 0)\n      1\n      (* n (fact (- n 1)))))',
	},
	{
		label: 'nested + quote',
		source: "(display '(1 2 (3 4)))\n(define xs (list 1 2 3))",
	},
	{ label: 'flat, no form', source: '1 2 3' },
	{ label: 'quasiquote', source: '`(a ,b ,@cs)' },
	{ label: 'dotted (no failure)', source: '(1 2 . 3)' },
	{ label: 'comments vanish', source: '; note\n#;(discarded) kept\n#| block |# also' },
	{ label: 'BROKEN unclosed', source: '(define (square x) (* x x)' },
	{ label: 'BROKEN three opens', source: '(((' },
	{ label: 'BROKEN three closes', source: ')))' },
	{ label: 'BROKEN mismatch', source: '(a]' },
	{ label: 'BROKEN dangling quote', source: "(a ')" },
	{ label: 'BROKEN unterminated string', source: '"foo (bar' },
	{
		label: 'SICP 1.3 sum-of-squares',
		source:
			'(define (sum-of-squares x y)\n  (+ (square x) (square y)))\n\n(define (f a)\n  (sum-of-squares (+ a 1) (* a 2)))',
	},
];

export default samples;
