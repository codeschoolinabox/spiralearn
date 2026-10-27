import { describe, expect, it } from 'vitest';

import type { Sexp, SexpSequence } from '../../../lib/skimming/types.js';
import layOutBoard from '../lay-out-board.js';

const chain = (depth: number): SexpSequence => {
	let tree: Sexp = 'x';
	for (let level = 0; level < depth; level += 1) tree = [tree];
	return [tree];
};

describe.skip('layOutBoard', () => {
	describe('Zero', () => {
		it('draws nothing for an empty tree', () => {
			expect(layOutBoard([], [], [])).toEqual([]);
		});

		it('draws an empty branch as its two brackets', () => {
			expect(layOutBoard([[]], [], [])).toEqual([
				{ kind: 'open', path: '$.0' },
				{ kind: 'close', path: '$.0' },
			]);
		});
	});

	describe('One', () => {
		it('draws a branch as its brackets around its leaves', () => {
			expect(layOutBoard([['a', 'b']], [], [])).toEqual([
				{ kind: 'open', path: '$.0' },
				{ kind: 'leaf', path: '$.0.0', text: 'a' },
				{ kind: 'leaf', path: '$.0.1', text: 'b' },
				{ kind: 'close', path: '$.0' },
			]);
		});

		it('draws an open slot with no text, whatever the tree holds there', () => {
			expect(layOutBoard([['x', 'b']], ['$.0.0'], [])[1]).toEqual({
				kind: 'slot',
				path: '$.0.0',
				filled: false,
			});
		});

		it('draws a filled slot with its leaf', () => {
			expect(layOutBoard([['a', 'b']], [], ['$.0.0'])[1]).toEqual({
				kind: 'slot',
				path: '$.0.0',
				filled: true,
				text: 'a',
			});
		});

		it('draws a top-level leaf on its own', () => {
			expect(layOutBoard(['42'], [], [])).toEqual([
				{ kind: 'leaf', path: '$.0', text: '42' },
			]);
		});
	});

	describe('Many', () => {
		it('breaks between top-level forms and not after the last', () => {
			expect(layOutBoard([['a'], 'b', 'c'], [], [])).toEqual([
				{ kind: 'open', path: '$.0' },
				{ kind: 'leaf', path: '$.0.0', text: 'a' },
				{ kind: 'close', path: '$.0' },
				{ kind: 'break' },
				{ kind: 'leaf', path: '$.1', text: 'b' },
				{ kind: 'break' },
				{ kind: 'leaf', path: '$.2', text: 'c' },
			]);
		});

		it('draws a nested branch in document order with its paths', () => {
			expect(layOutBoard([['a', ['b', 'c'], 'd']], [], [])).toEqual([
				{ kind: 'open', path: '$.0' },
				{ kind: 'leaf', path: '$.0.0', text: 'a' },
				{ kind: 'open', path: '$.0.1' },
				{ kind: 'leaf', path: '$.0.1.0', text: 'b' },
				{ kind: 'leaf', path: '$.0.1.1', text: 'c' },
				{ kind: 'close', path: '$.0.1' },
				{ kind: 'leaf', path: '$.0.2', text: 'd' },
				{ kind: 'close', path: '$.0' },
			]);
		});

		it('draws slots open and filled beside plain leaves', () => {
			expect(
				layOutBoard([['▁', 'x', 'x']], ['$.0.0'], ['$.0.2']).map(
					(item) => item.kind,
				),
			).toEqual(['open', 'slot', 'leaf', 'slot', 'close']);
		});

		it('reaches the eleventh member of a branch by its two-digit index', () => {
			const tree: SexpSequence = [
				['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k'],
			];
			expect(layOutBoard(tree, ['$.0.10'], []).at(-2)).toEqual({
				kind: 'slot',
				path: '$.0.10',
				filled: false,
			});
		});
	});

	describe('Abbreviations', () => {
		it.each(["'", '`', ',', ',@'])(
			'draws %s and its datum with no brackets',
			(marker) => {
				expect(layOutBoard([[marker, 'x']], [], [])).toEqual([
					{ kind: 'leaf', path: '$.0.0', text: marker },
					{ kind: 'leaf', path: '$.0.1', text: 'x' },
				]);
			},
		);

		it('draws a quoted list as the marker, then the list in brackets', () => {
			expect(
				layOutBoard([["'", ['1', '2']]], [], []).map((item) => item.kind),
			).toEqual(['leaf', 'open', 'leaf', 'leaf', 'close']);
		});

		it('draws the brackets when the marker is an open slot', () => {
			expect(layOutBoard([['▁', 'x']], ['$.0.0'], [])).toEqual([
				{ kind: 'open', path: '$.0' },
				{ kind: 'slot', path: '$.0.0', filled: false },
				{ kind: 'leaf', path: '$.0.1', text: 'x' },
				{ kind: 'close', path: '$.0' },
			]);
		});

		it('draws the brackets when a quote marker is an open slot', () => {
			expect(layOutBoard([["'", 'x']], ['$.0.0'], [])).toEqual([
				{ kind: 'open', path: '$.0' },
				{ kind: 'slot', path: '$.0.0', filled: false },
				{ kind: 'leaf', path: '$.0.1', text: 'x' },
				{ kind: 'close', path: '$.0' },
			]);
		});

		it('draws an abbreviation inside a branch as sugar', () => {
			expect(
				layOutBoard([['a', ["'", 'x']]], [], []).map((item) => item.kind),
			).toEqual(['open', 'leaf', 'leaf', 'leaf', 'close']);
		});

		it('keeps the sugar when only the datum is open', () => {
			expect(layOutBoard([["'", 'x']], ['$.0.1'], [])).toEqual([
				{ kind: 'leaf', path: '$.0.0', text: "'" },
				{ kind: 'slot', path: '$.0.1', filled: false },
			]);
		});

		it('draws a dot-headed pair with its brackets', () => {
			expect(
				layOutBoard([['.', 'x']], [], []).map((item) => item.kind),
			).toEqual(['open', 'leaf', 'leaf', 'close']);
		});

		it('draws a filled marker as sugar', () => {
			expect(layOutBoard([["'", 'x']], [], ['$.0.0'])).toEqual([
				{ kind: 'slot', path: '$.0.0', filled: true, text: "'" },
				{ kind: 'leaf', path: '$.0.1', text: 'x' },
			]);
		});

		it('draws a two-member branch headed by a word with its brackets', () => {
			expect(
				layOutBoard([['quote', 'x']], [], []).map((item) => item.kind),
			).toEqual(['open', 'leaf', 'leaf', 'close']);
		});

		it('draws a marker-headed branch of three members with its brackets', () => {
			expect(
				layOutBoard([["'", 'x', 'y']], [], []).map((item) => item.kind),
			).toEqual(['open', 'leaf', 'leaf', 'leaf', 'close']);
		});

		it('draws a two-member branch headed by a branch with its brackets', () => {
			expect(
				layOutBoard([[["'"], 'x']], [], []).map((item) => item.kind),
			).toEqual(['open', 'open', 'leaf', 'close', 'leaf', 'close']);
		});
	});

	describe('Boundary', () => {
		it('ignores an open path that names a branch', () => {
			expect(layOutBoard([['a']], ['$.0'], [])[0]).toEqual({
				kind: 'open',
				path: '$.0',
			});
		});

		it('draws a leaf spelled as the blank, not opened, as a leaf', () => {
			expect(layOutBoard([['▁']], [], [])[1]).toEqual({
				kind: 'leaf',
				path: '$.0.0',
				text: '▁',
			});
		});

		it('draws an open top-level leaf as a slot', () => {
			expect(layOutBoard(['x'], ['$.0'], [])).toEqual([
				{ kind: 'slot', path: '$.0', filled: false },
			]);
		});

		it('draws a path both open and filled as open', () => {
			expect(layOutBoard([['x']], ['$.0.0'], ['$.0.0'])[1]).toEqual({
				kind: 'slot',
				path: '$.0.0',
				filled: false,
			});
		});

		it('ignores a filled path that names a branch', () => {
			expect(layOutBoard([['a']], [], ['$.0'])[0]).toEqual({
				kind: 'open',
				path: '$.0',
			});
		});

		it('draws a program nested twenty thousand deep', () => {
			expect(layOutBoard(chain(20_000), [], [])).toHaveLength(40_001);
		});
	});

	describe('Interface', () => {
		it('returns a frozen array', () => {
			expect(Object.isFrozen(layOutBoard([['a']], [], []))).toBe(true);
		});

		it('freezes each item', () => {
			expect(
				layOutBoard([['a', 'b']], ['$.0.1'], []).every((item) =>
					Object.isFrozen(item),
				),
			).toBe(true);
		});

		it('freezes the breaks too', () => {
			expect(
				layOutBoard(['a', 'b'], [], [])
					.filter((item) => item.kind === 'break')
					.every((item) => Object.isFrozen(item)),
			).toBe(true);
		});

		it('leaves the top-level sequence unfrozen', () => {
			const tree: SexpSequence = [['a']];
			layOutBoard(tree, [], []);
			expect(Object.isFrozen(tree)).toBe(false);
		});

		it('takes frozen path lists without changing them', () => {
			expect(
				layOutBoard(
					[['a', 'b']],
					Object.freeze(['$.0.1', '$.0.0']),
					Object.freeze([]),
				),
			).toHaveLength(4);
		});

		it('leaves the tree as it was', () => {
			const tree: SexpSequence = [['a', ['b']]];
			layOutBoard(tree, ['$.0.0'], []);
			expect(tree).toStrictEqual([['a', ['b']]]);
		});

		it('leaves the tree unchanged and unfrozen', () => {
			const tree: SexpSequence = [['a', ['b']]];
			layOutBoard(tree, ['$.0.0'], []);
			expect(Object.isFrozen(tree[0])).toBe(false);
		});
	});
});
