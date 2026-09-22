/**
 * The Scheme snippets every test in this region is judged against.
 *
 * @remarks
 * Transported unchanged from the prototype bench, where each one was walked in
 * every eyeball session.
 *
 * **THE MALFORMED HALF IS NOT DECORATION.** The reader is LENIENT — it returns a
 * tree AND its faults — so a consumer that throws, or that answers nothing
 * useful, for any row here has failed. The six malformed rows each target a
 * different fault: an unclosed frame, three unclosed frames, three unmatched
 * closers, a delimiter mismatch, an abbreviation with no datum, and an
 * unterminated string.
 *
 * `(1 2 . 3)` is labelled as raising no fault deliberately. It is the row that
 * separates the two projections — the dot is an ordinary leaf in one grammar and
 * consumed syntax in the other — and so the row that makes the second projection
 * worth having at all.
 */
const samples: ReadonlyArray<{
	readonly label: string;
	readonly source: string;
}> = Object.freeze([
	{ label: 'square', source: '(define (square x) (* x x))' },
	{
		label: 'factorial',
		source:
			'(define (fact n)\n  (if (= n 0)\n      1\n      (* n (fact (- n 1)))))',
	},
	{
		label: 'nested + quote',
		source: "(display '(1 2 (3 4)))\n(define xs (list 1 2 3))",
	},
	{ label: 'flat, no form', source: '1 2 3' },
	{ label: 'quasiquote', source: '`(a ,b ,@cs)' },
	{ label: 'dotted (no failure)', source: '(1 2 . 3)' },
	{
		label: 'comments vanish',
		source: '; note\n#;(discarded) kept\n#| block |# also',
	},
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
]);

export default samples;
