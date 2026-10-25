import { describe, expect, it } from 'vitest';

import type { SexpSequence } from '../../../lib/skimming/types.js';
import collectCandidates from '../collect-candidates.js';

// Where a row names a Scheme source, its tree is `skim`'s own output for it,
// copied as it printed it; the other rows are trees nobody typed (empty
// branches, a leaf spelled as the blank), which the core takes as well.
describe.skip('collectCandidates', () => {
	describe('no leaf', () => {
		it.each([
			['an empty source', []],
			['()', [[]]],
			['(())', [[[]]]],
			['(((, unclosed', [[[[]]]]],
		] as const)('%s → no candidate', (_label, tree) => {
			expect(collectCandidates(tree)).toEqual([]);
		});
	});

	describe('one leaf', () => {
		it('`.` alone → the dot at $.0', () => {
			expect(collectCandidates(['.'])).toEqual([{ path: '$.0', text: '.' }]);
		});

		it('(a], mismatched → a at $.0.0', () => {
			expect(collectCandidates([['a']])).toEqual([
				{ path: '$.0.0', text: 'a' },
			]);
		});
	});

	describe('many leaves, every one a candidate, in document order', () => {
		it('1 2 3 → three top-level leaves', () => {
			expect(collectCandidates(['1', '2', '3'])).toEqual([
				{ path: '$.0', text: '1' },
				{ path: '$.1', text: '2' },
				{ path: '$.2', text: '3' },
			]);
		});

		it('(define (fact n) (if (= n 0) 1 (* n (fact (- n 1))))) → its fourteen leaves', () => {
			expect(
				collectCandidates([
					[
						'define',
						['fact', 'n'],
						['if', ['=', 'n', '0'], '1', ['*', 'n', ['fact', ['-', 'n', '1']]]],
					],
				]),
			).toEqual([
				{ path: '$.0.0', text: 'define' },
				{ path: '$.0.1.0', text: 'fact' },
				{ path: '$.0.1.1', text: 'n' },
				{ path: '$.0.2.0', text: 'if' },
				{ path: '$.0.2.1.0', text: '=' },
				{ path: '$.0.2.1.1', text: 'n' },
				{ path: '$.0.2.1.2', text: '0' },
				{ path: '$.0.2.2', text: '1' },
				{ path: '$.0.2.3.0', text: '*' },
				{ path: '$.0.2.3.1', text: 'n' },
				{ path: '$.0.2.3.2.0', text: 'fact' },
				{ path: '$.0.2.3.2.1.0', text: '-' },
				{ path: '$.0.2.3.2.1.1', text: 'n' },
				{ path: '$.0.2.3.2.1.2', text: '1' },
			]);
		});

		it('(define (square x) (* x x)) → its six leaves', () => {
			expect(
				collectCandidates([['define', ['square', 'x'], ['*', 'x', 'x']]]),
			).toEqual([
				{ path: '$.0.0', text: 'define' },
				{ path: '$.0.1.0', text: 'square' },
				{ path: '$.0.1.1', text: 'x' },
				{ path: '$.0.2.0', text: '*' },
				{ path: '$.0.2.1', text: 'x' },
				{ path: '$.0.2.2', text: 'x' },
			]);
		});

		it("(display '(1 2 (3 4))) (define xs (list 1 2 3)) → the quote is a leaf, nested leaves before the next form", () => {
			expect(
				collectCandidates([
					['display', ["'", ['1', '2', ['3', '4']]]],
					['define', 'xs', ['list', '1', '2', '3']],
				]),
			).toEqual([
				{ path: '$.0.0', text: 'display' },
				{ path: '$.0.1.0', text: "'" },
				{ path: '$.0.1.1.0', text: '1' },
				{ path: '$.0.1.1.1', text: '2' },
				{ path: '$.0.1.1.2.0', text: '3' },
				{ path: '$.0.1.1.2.1', text: '4' },
				{ path: '$.1.0', text: 'define' },
				{ path: '$.1.1', text: 'xs' },
				{ path: '$.1.2.0', text: 'list' },
				{ path: '$.1.2.1', text: '1' },
				{ path: '$.1.2.2', text: '2' },
				{ path: '$.1.2.3', text: '3' },
			]);
		});

		it('`(a ,b ,@cs) → every marker is a leaf', () => {
			expect(
				collectCandidates([['`', ['a', [',', 'b'], [',@', 'cs']]]]),
			).toEqual([
				{ path: '$.0.0', text: '`' },
				{ path: '$.0.1.0', text: 'a' },
				{ path: '$.0.1.1.0', text: ',' },
				{ path: '$.0.1.1.1', text: 'b' },
				{ path: '$.0.1.2.0', text: ',@' },
				{ path: '$.0.1.2.1', text: 'cs' },
			]);
		});

		it("''x → both quotes are leaves", () => {
			expect(collectCandidates([["'", ["'", 'x']]])).toEqual([
				{ path: '$.0.0', text: "'" },
				{ path: '$.0.1.0', text: "'" },
				{ path: '$.0.1.1', text: 'x' },
			]);
		});

		it('(1 2 . 3) → the dot is a leaf', () => {
			expect(collectCandidates([['1', '2', '.', '3']])).toEqual([
				{ path: '$.0.0', text: '1' },
				{ path: '$.0.1', text: '2' },
				{ path: '$.0.2', text: '.' },
				{ path: '$.0.3', text: '3' },
			]);
		});

		it('(. a) → a leading dot is a leaf', () => {
			expect(collectCandidates([['.', 'a']])).toEqual([
				{ path: '$.0.0', text: '.' },
				{ path: '$.0.1', text: 'a' },
			]);
		});

		it("(f 'ü) → non-ASCII leaves", () => {
			expect(collectCandidates([['f', ["'", 'ü']]])).toEqual([
				{ path: '$.0.0', text: 'f' },
				{ path: '$.0.1.0', text: "'" },
				{ path: '$.0.1.1', text: 'ü' },
			]);
		});

		it('(* x x) → each x at its own path', () => {
			expect(collectCandidates([['*', 'x', 'x']])).toEqual([
				{ path: '$.0.0', text: '*' },
				{ path: '$.0.1', text: 'x' },
				{ path: '$.0.2', text: 'x' },
			]);
		});

		it('a branch of eleven members → the last is at $.0.10, after $.0.9', () => {
			expect(
				collectCandidates([
					['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'],
				]).map((candidate) => candidate.path),
			).toEqual([
				'$.0.0',
				'$.0.1',
				'$.0.2',
				'$.0.3',
				'$.0.4',
				'$.0.5',
				'$.0.6',
				'$.0.7',
				'$.0.8',
				'$.0.9',
				'$.0.10',
			]);
		});

		it('empty branches between leaves add nothing', () => {
			expect(collectCandidates([[], ['a', []], 'b'])).toEqual([
				{ path: '$.1.0', text: 'a' },
				{ path: '$.2', text: 'b' },
			]);
		});
	});

	describe('text is the leaf as written', () => {
		it.each([
			['a string keeps its quotes and escape', String.raw`"a\nb"`],
			['a raw tab inside a string stays', '"tab\there"'],
			['an invalid escape stays', String.raw`"a\qb"`],
			['a number stays as typed', '-.5'],
			['a plus sign', '+'],
			['a minus sign', '-'],
			['a boolean', '#t'],
			['an ellipsis', '...'],
			['λ', 'λ'],
			['a leaf spelled as the blank', '▁'],
			['a leaf naming an inherited member', 'constructor'],
		])('%s', (_label, leaf) => {
			expect(collectCandidates([leaf])).toEqual([{ path: '$.0', text: leaf }]);
		});
	});

	describe('depth', () => {
		it('a leaf 20 000 branches deep → one candidate', () => {
			const tree = JSON.parse(
				`${'['.repeat(20_000)}"x"${']'.repeat(20_000)}`,
			) as SexpSequence;
			expect(collectCandidates(tree)).toHaveLength(1);
		});

		it('a leaf 20 000 branches deep → its full path', () => {
			const tree = JSON.parse(
				`${'['.repeat(20_000)}"x"${']'.repeat(20_000)}`,
			) as SexpSequence;
			expect(collectCandidates(tree)[0]?.path).toBe(`$${'.0'.repeat(20_000)}`);
		});
	});

	describe('what it returns', () => {
		it('the array is frozen', () => {
			expect(Object.isFrozen(collectCandidates([['a', 'b']]))).toBe(true);
		});

		it('each candidate is frozen', () => {
			expect(Object.isFrozen(collectCandidates([['a', 'b']])[1])).toBe(true);
		});

		it('an unfrozen tree stays unfrozen', () => {
			const tree = [['a', ['b']]];
			collectCandidates(tree);
			expect(Object.isFrozen(tree[0])).toBe(false);
		});

		it('the tree is unchanged', () => {
			const tree = [['a', ['b']], 'c'];
			collectCandidates(tree);
			expect(tree).toEqual([['a', ['b']], 'c']);
		});
	});
});
