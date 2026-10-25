import { describe, expect, it } from 'vitest';

import makeDecoys from '../make-decoys.js';

// Candidates are written as `collectCandidates` lists them for the source each
// test names; slots are picked by hand, since `pickSlots` is a sibling still
// to land. A constant series of 0.99 reorders nothing (every draw j = i for a
// list under a hundred), so most orders here are the vocabulary's own; a
// series of zeros moves the first item to the back.
describe('makeDecoys', () => {
	describe('no decoy', () => {
		it('a count of 0 → none', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'f' },
						{ path: '$.0.1', text: 'a' },
					],
					[{ path: '$.0.0', text: 'f' }],
					0,
					() => 0.99,
				),
			).toEqual([]);
		});

		it('no slot → none', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'f' },
						{ path: '$.0.1', text: 'a' },
					],
					[],
					3,
					() => 0.99,
				),
			).toEqual([]);
		});

		it.each([
			['a count of 0', 0, [{ path: '$.0.0', text: 'f' }]],
			['no slot', 3, []],
		])('%s → the series is not read', (_label, count, slots) => {
			const asked: number[] = [];
			makeDecoys(
				[
					{ path: '$.0.0', text: 'f' },
					{ path: '$.0.1', text: 'a' },
					{ path: '$.0.2', text: 'b' },
				],
				slots,
				count,
				(index) => {
					asked.push(index);
					return 0.99;
				},
			);
			expect(asked).toEqual([]);
		});
	});

	describe('the unlifted vocabulary first', () => {
		it('one unlifted text → it alone', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0', text: 'f' },
						{ path: '$.1', text: 'a' },
					],
					[{ path: '$.0', text: 'f' }],
					3,
					() => 0.99,
				),
			).toEqual(['a']);
		});

		it('(define (square x) (* x x)), square lifted, two asked → define and x', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'define' },
						{ path: '$.0.1.0', text: 'square' },
						{ path: '$.0.1.1', text: 'x' },
						{ path: '$.0.2.0', text: '*' },
						{ path: '$.0.2.1', text: 'x' },
						{ path: '$.0.2.2', text: 'x' },
					],
					[{ path: '$.0.1.0', text: 'square' }],
					2,
					() => 0.99,
				),
			).toEqual(['define', 'x']);
		});

		it('the same, a series of zeros → x and *: the vocabulary is reordered by the series', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'define' },
						{ path: '$.0.1.0', text: 'square' },
						{ path: '$.0.1.1', text: 'x' },
						{ path: '$.0.2.0', text: '*' },
						{ path: '$.0.2.1', text: 'x' },
						{ path: '$.0.2.2', text: 'x' },
					],
					[{ path: '$.0.1.0', text: 'square' }],
					2,
					() => 0,
				),
			).toEqual(['x', '*']);
		});

		it('a vocabulary of three → draws 0 and 1 are asked for, whatever the count', () => {
			const asked: number[] = [];
			makeDecoys(
				[
					{ path: '$.0.0', text: 'f' },
					{ path: '$.0.1', text: 'a' },
					{ path: '$.0.2', text: 'b' },
					{ path: '$.0.3', text: 'c' },
				],
				[{ path: '$.0.0', text: 'f' }],
				1,
				(index) => {
					asked.push(index);
					return 0.99;
				},
			);
			expect(asked).toEqual([0, 1]);
		});

		it('a text repeated among the unlifted → one decoy', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'f' },
						{ path: '$.0.1', text: 'a' },
						{ path: '$.0.2', text: 'a' },
						{ path: '$.0.3', text: 'b' },
					],
					[{ path: '$.0.0', text: 'f' }],
					5,
					() => 0.99,
				),
			).toEqual(['a', 'b']);
		});

		it('(* x x), one x lifted → the other x is no decoy: its text is wanted', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: '*' },
						{ path: '$.0.1', text: 'x' },
						{ path: '$.0.2', text: 'x' },
					],
					[{ path: '$.0.1', text: 'x' }],
					5,
					() => 0.99,
				),
			).toEqual(['*', '/']);
		});

		it('the same, a series of zeros, three asked → x, * and define: the whole vocabulary is reordered whatever the count', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'define' },
						{ path: '$.0.1.0', text: 'square' },
						{ path: '$.0.1.1', text: 'x' },
						{ path: '$.0.2.0', text: '*' },
						{ path: '$.0.2.1', text: 'x' },
						{ path: '$.0.2.2', text: 'x' },
					],
					[{ path: '$.0.1.0', text: 'square' }],
					3,
					() => 0,
				),
			).toEqual(['x', '*', 'define']);
		});

		it('a count below the vocabulary → only that many', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'f' },
						{ path: '$.0.1', text: 'a' },
						{ path: '$.0.2', text: 'b' },
						{ path: '$.0.3', text: 'c' },
					],
					[{ path: '$.0.0', text: 'f' }],
					1,
					() => 0.99,
				),
			).toEqual(['a']);
		});
	});

	describe('then the confusables, for texts this program holds', () => {
		it('square lifted, five asked, a series of zeros → the table’s entries still in document order: defun, then /', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'define' },
						{ path: '$.0.1.0', text: 'square' },
						{ path: '$.0.1.1', text: 'x' },
						{ path: '$.0.2.0', text: '*' },
						{ path: '$.0.2.1', text: 'x' },
						{ path: '$.0.2.2', text: 'x' },
					],
					[{ path: '$.0.1.0', text: 'square' }],
					5,
					() => 0,
				),
			).toEqual(['x', '*', 'define', 'defun', '/']);
		});

		it('square lifted, five asked → the vocabulary, then define’s and *’s entries', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'define' },
						{ path: '$.0.1.0', text: 'square' },
						{ path: '$.0.1.1', text: 'x' },
						{ path: '$.0.2.0', text: '*' },
						{ path: '$.0.2.1', text: 'x' },
						{ path: '$.0.2.2', text: 'x' },
					],
					[{ path: '$.0.1.0', text: 'square' }],
					5,
					() => 0.99,
				),
			).toEqual(['define', 'x', '*', 'defun', '/']);
		});

		it('(display car), car lifted → the slot’s entry before the unlifted text’s', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'display' },
						{ path: '$.0.1', text: 'car' },
					],
					[{ path: '$.0.1', text: 'car' }],
					3,
					() => 0.99,
				),
			).toEqual(['display', 'cdr', 'print']);
		});

		it('(display car), car lifted, two asked → the count cuts inside the confusables: display and cdr', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'display' },
						{ path: '$.0.1', text: 'car' },
					],
					[{ path: '$.0.1', text: 'car' }],
					2,
					() => 0.99,
				),
			).toEqual(['display', 'cdr']);
		});

		it('(if car), both lifted → when then cdr: slot texts in the slots’ order', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'if' },
						{ path: '$.0.1', text: 'car' },
					],
					[
						{ path: '$.0.0', text: 'if' },
						{ path: '$.0.1', text: 'car' },
					],
					2,
					() => 0.99,
				),
			).toEqual(['when', 'cdr']);
		});

		it('a lifted CAR → no entry: the table is read by the exact text', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'CAR' },
						{ path: '$.0.1', text: 'x' },
					],
					[{ path: '$.0.0', text: 'CAR' }],
					3,
					() => 0.99,
				),
			).toEqual(['x']);
		});

		it('1 2 3, the 1 lifted, eight asked → two decoys: the table has nothing for digits', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0', text: '1' },
						{ path: '$.1', text: '2' },
						{ path: '$.2', text: '3' },
					],
					[{ path: '$.0', text: '1' }],
					8,
					() => 0.99,
				),
			).toEqual(['2', '3']);
		});

		it('(= a) (equal? b), both heads lifted → one eq?, though two entries give it', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: '=' },
						{ path: '$.0.1', text: 'a' },
						{ path: '$.1.0', text: 'equal?' },
						{ path: '$.1.1', text: 'b' },
					],
					[
						{ path: '$.0.0', text: '=' },
						{ path: '$.1.0', text: 'equal?' },
					],
					5,
					() => 0.99,
				),
			).toEqual(['a', 'b', 'eq?']);
		});

		it('(if (car x) (cdr x)), car lifted → cdr only once and car never: an entry already a decoy or wanted is skipped', () => {
			expect(
				makeDecoys(
					[
						{ path: '$.0.0', text: 'if' },
						{ path: '$.0.1.0', text: 'car' },
						{ path: '$.0.1.1', text: 'x' },
						{ path: '$.0.2.0', text: 'cdr' },
						{ path: '$.0.2.1', text: 'x' },
					],
					[{ path: '$.0.1.0', text: 'car' }],
					10,
					() => 0.99,
				),
			).toEqual(['if', 'x', 'cdr', 'when']);
		});

		it.each([['constructor'], ['toString'], ['__proto__']])(
			'a %s leaf → no entry: the table holds only its own',
			(leaf) => {
				expect(
					makeDecoys(
						[
							{ path: '$.0.0', text: leaf },
							{ path: '$.0.1', text: 'x' },
						],
						[{ path: '$.0.1', text: 'x' }],
						3,
						() => 0.99,
					),
				).toEqual([leaf]);
			},
		);

		it.each([
			['define', 'defun'],
			['lambda', 'lamda'],
			['let', 'let*'],
			['let*', 'let'],
			['letrec', 'letrec*'],
			['if', 'when'],
			['cond', 'case'],
			['else', 'otherwise'],
			['begin', 'block'],
			['set!', 'setq'],
			['car', 'cdr'],
			['cdr', 'car'],
			['cons', 'list'],
			['list', 'cons'],
			['append', 'concat'],
			['null?', 'nil?'],
			['eq?', 'eqv?'],
			['eqv?', 'eq?'],
			['equal?', 'eq?'],
			['pair?', 'list?'],
			['display', 'print'],
			['newline', 'endl'],
			['quote', 'quasiquote'],
			['#t', '#f'],
			['#f', '#t'],
			['+', '-'],
			['-', '+'],
			['*', '/'],
			['/', '*'],
			['<', '>'],
			['>', '<'],
			['=', 'eq?'],
		])('%s alone, lifted → %s', (text, decoy) => {
			expect(
				makeDecoys(
					[{ path: '$.0', text }],
					[{ path: '$.0', text }],
					1,
					() => 0.99,
				),
			).toEqual([decoy]);
		});
	});

	describe('what it returns', () => {
		it('the array is frozen', () => {
			expect(
				Object.isFrozen(
					makeDecoys(
						[
							{ path: '$.0', text: 'f' },
							{ path: '$.1', text: 'a' },
						],
						[{ path: '$.0', text: 'f' }],
						1,
						() => 0.99,
					),
				),
			).toBe(true);
		});

		it('the candidates given stay unfrozen', () => {
			const candidates = [
				{ path: '$.0', text: 'f' },
				{ path: '$.1', text: 'a' },
			];
			makeDecoys(candidates, [{ path: '$.0', text: 'f' }], 1, () => 0.99);
			expect(Object.isFrozen(candidates)).toBe(false);
		});

		it('no decoy → a frozen empty array', () => {
			expect(
				Object.isFrozen(
					makeDecoys([{ path: '$.0', text: 'f' }], [], 1, () => 0.99),
				),
			).toBe(true);
		});
	});
});
