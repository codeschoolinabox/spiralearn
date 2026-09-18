import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';

import sexpAt from './sexp-at.js';

const treeOf = (source: string) => skim(source).tree;

describe('sexpAt', () => {
	describe('zero', () => {
		it('an empty tree misses every path', () => {
			expect(sexpAt([], '$.0')).toBeUndefined();
		});
	});

	describe('one', () => {
		it('reads a top-level leaf', () => {
			expect(sexpAt(treeOf('42'), '$.0')).toBe('42');
		});

		it('reads a top-level form as an array', () => {
			expect(sexpAt(treeOf('(a b)'), '$.0')).toEqual(['a', 'b']);
		});
	});

	describe('many', () => {
		it('reads a nested leaf by its full path', () => {
			expect(sexpAt(treeOf('(a (b c))'), '$.0.1.0')).toBe('b');
		});

		it('reads the second of two top-level forms', () => {
			expect(sexpAt(treeOf('(a) (b)'), '$.1.0')).toBe('b');
		});

		it('a leaf keeps its source text verbatim, quotes included', () => {
			expect(sexpAt(treeOf('("hi")'), '$.0.0')).toBe('"hi"');
		});
	});

	describe('boundary — a miss is undefined, never a throw', () => {
		it('an index past the end misses', () => {
			expect(sexpAt(treeOf('(a)'), '$.9')).toBeUndefined();
		});

		it('stepping INTO a leaf misses rather than returning a character', () => {
			expect(sexpAt(treeOf('(a)'), '$.0.0.0')).toBeUndefined();
		});

		it('the root is not a sexp', () => {
			expect(sexpAt(treeOf('(a)'), '$')).toBeUndefined();
		});
	});

	describe('exception', () => {
		it('a malformed path does not throw', () => {
			expect(() => sexpAt(treeOf('(a)'), '$.not-a-number')).not.toThrow();
		});

		it('a path into a malformed source resolves against the lenient tree', () => {
			expect(sexpAt(treeOf('(a b'), '$.0.0')).toBe('a');
		});
	});
});
