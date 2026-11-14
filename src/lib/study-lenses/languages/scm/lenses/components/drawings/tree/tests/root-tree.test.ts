import { describe, expect, it } from 'vitest';

import skim from '../../../../../lib/skimming/skim.js';
import rootTree from '../root-tree.js';

const { tree: SQUARE } = skim('(define (square x) (* x x))');
const { tree: THREE } = skim('(a) b (c d)');

describe.skip('rootTree', () => {
	describe('zero', () => {
		it('an empty tree has no roots', () => {
			expect(rootTree([], null)).toEqual([]);
		});

		it('an empty tree has no roots even under a focus', () => {
			expect(rootTree([], '$.0')).toEqual([]);
		});
	});

	describe('one', () => {
		it('no focus roots at the one top-level form', () => {
			expect(rootTree(SQUARE, null)).toEqual([
				{ sexp: SQUARE[0], path: '$.0' },
			]);
		});

		it('a focus roots at the focused sexp alone, keeping its real path', () => {
			expect(rootTree(SQUARE, '$.0.2')).toEqual([
				{ sexp: ['*', 'x', 'x'], path: '$.0.2' },
			]);
		});

		it('the focused root is the tree’s own sexp, not a copy', () => {
			expect(rootTree(SQUARE, '$.0.2')[0]?.sexp).toBe(
				(SQUARE[0] as ReadonlyArray<unknown>)[2],
			);
		});
	});

	describe('many', () => {
		it('no focus roots at every top-level member, in order', () => {
			expect(rootTree(THREE, null).map((root) => root.path)).toEqual([
				'$.0',
				'$.1',
				'$.2',
			]);
		});
	});

	describe('boundary', () => {
		it('a focus on a leaf roots at the leaf', () => {
			expect(rootTree(SQUARE, '$.0.0')).toEqual([
				{ sexp: 'define', path: '$.0.0' },
			]);
		});

		it('a focus on a top-level leaf roots at it alone', () => {
			expect(rootTree(THREE, '$.1')).toEqual([{ sexp: 'b', path: '$.1' }]);
		});
	});

	describe('exception — a focus that names no node draws the whole tree', () => {
		it('a stale path', () => {
			expect(rootTree(THREE, '$.0.9')).toHaveLength(3);
		});

		it('the path of the sequence itself', () => {
			expect(rootTree(THREE, '$')).toHaveLength(3);
		});

		it('a string that is not a path', () => {
			expect(rootTree(THREE, 'nowhere')).toHaveLength(3);
		});
	});

	describe('the result cannot be changed', () => {
		it('the array is frozen', () => {
			expect(Object.isFrozen(rootTree(THREE, null))).toBe(true);
		});

		it('each root is frozen', () => {
			expect(Object.isFrozen(rootTree(THREE, null)[0])).toBe(true);
		});

		it('a focused root is frozen', () => {
			expect(Object.isFrozen(rootTree(SQUARE, '$.0.2')[0])).toBe(true);
		});

		it('a focused array is frozen', () => {
			expect(Object.isFrozen(rootTree(SQUARE, '$.0.2'))).toBe(true);
		});
	});
});
