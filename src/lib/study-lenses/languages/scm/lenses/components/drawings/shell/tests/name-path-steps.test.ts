import { describe, expect, it } from 'vitest';

import skim from '../../../../../lib/skimming/skim.js';
import namePathSteps from '../name-path-steps.js';

const SQUARE = skim('(define (square x) (* x x))').tree;

describe('namePathSteps', () => {
	describe('zero', () => {
		it('an absent path has no steps', () => {
			expect(namePathSteps(SQUARE, null)).toEqual([]);
		});

		it('the empty path has no steps', () => {
			expect(namePathSteps(SQUARE, '$')).toEqual([]);
		});

		it('any path into an empty tree has no steps', () => {
			expect(namePathSteps([], '$.0')).toEqual([]);
		});
	});

	describe('one', () => {
		it('a top-level form is form 1', () => {
			expect(namePathSteps(SQUARE, '$.0')).toEqual([
				{ path: '$.0', label: 'form 1', isHead: false },
			]);
		});
	});

	describe('many', () => {
		it('each step is named outermost first, a head named the head', () => {
			expect(namePathSteps(SQUARE, '$.0.1.0')).toEqual([
				{ path: '$.0', label: 'form 1', isHead: false },
				{ path: '$.0.1', label: 'element 1', isHead: false },
				{ path: '$.0.1.0', label: 'head', isHead: true },
			]);
		});

		it('an operand is element k, counted from the head', () => {
			expect(namePathSteps(SQUARE, '$.0.2.2')).toEqual([
				{ path: '$.0', label: 'form 1', isHead: false },
				{ path: '$.0.2', label: 'element 2', isHead: false },
				{ path: '$.0.2.2', label: 'element 2', isHead: false },
			]);
		});
	});

	describe('boundary', () => {
		it('top-level members are counted from 1', () => {
			const { tree } = skim('(a) (b) (c)');
			expect(namePathSteps(tree, '$.2')).toEqual([
				{ path: '$.2', label: 'form 3', isHead: false },
			]);
		});

		it('a multi-digit index is one step', () => {
			const { tree } = skim('0 1 2 3 4 5 6 7 8 9 10 11');
			expect(namePathSteps(tree, '$.10')).toEqual([
				{ path: '$.10', label: 'leaf 11', isHead: false },
			]);
		});

		it('a top-level leaf is a leaf, not a form', () => {
			const { tree } = skim('1 2 3');
			expect(namePathSteps(tree, '$.1')).toEqual([
				{ path: '$.1', label: 'leaf 2', isHead: false },
			]);
		});

		it('a top-level leaf at index 0 is not a head', () => {
			const { tree } = skim('x');
			expect(namePathSteps(tree, '$.0')).toEqual([
				{ path: '$.0', label: 'leaf 1', isHead: false },
			]);
		});

		it('a head that is itself a form is still the head', () => {
			const { tree } = skim('((f x) y)');
			expect(namePathSteps(tree, '$.0.0.1')).toEqual([
				{ path: '$.0', label: 'form 1', isHead: false },
				{ path: '$.0.0', label: 'head', isHead: true },
				{ path: '$.0.0.1', label: 'element 1', isHead: false },
			]);
		});
	});

	describe('exception', () => {
		it('a path that names no node has no steps', () => {
			expect(namePathSteps(SQUARE, '$.0.9')).toEqual([]);
		});

		it('a path that steps into a leaf has no steps', () => {
			expect(namePathSteps(SQUARE, '$.0.0.0')).toEqual([]);
		});

		it('a path walkSexps would not mint has no steps, though sexpAt reads it', () => {
			expect(namePathSteps(SQUARE, '$.00')).toEqual([]);
		});

		it('a path with text before the root has no steps, though sexpAt reads it', () => {
			expect(namePathSteps(SQUARE, 'x$.0')).toEqual([]);
		});

		it('a string that is not a path has no steps', () => {
			expect(namePathSteps(SQUARE, 'not a path')).toEqual([]);
		});
	});

	describe('the result cannot be changed', () => {
		it('the array is frozen', () => {
			expect(Object.isFrozen(namePathSteps(SQUARE, '$.0.1'))).toBe(true);
		});

		it('each step is frozen', () => {
			expect(Object.isFrozen(namePathSteps(SQUARE, '$.0.1')[0])).toBe(true);
		});
	});
});
