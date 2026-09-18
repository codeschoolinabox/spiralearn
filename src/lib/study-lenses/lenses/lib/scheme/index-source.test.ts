import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';

import indexSource from './index-source.js';

function indexOf(source: string) {
	const result = skim(source);
	return indexSource(source, result.tree, result.spans);
}

describe('indexSource', () => {
	describe('zero', () => {
		it.skip('empty source has no characters to own', () => {
			const index = indexOf('');
			expect(index.owner).toEqual([]);
			expect(index.depth).toEqual([]);
			expect(index.paths).toEqual([]);
			expect(index.deepest).toBe(0);
		});

		it.skip('a source with no form at all owns nothing, but still has leaves', () => {
			const index = indexOf('; note');
			expect(index.paths).toEqual([]);
			expect(index.owner.every((owner) => owner === null)).toBe(true);
		});
	});

	describe('one', () => {
		it.skip('a lone leaf owns exactly its own characters', () => {
			const index = indexOf('42');
			expect(index.owner).toEqual(['$.0', '$.0']);
			expect(index.paths).toEqual(['$.0']);
		});

		it.skip('a single form owns its brackets as well as its contents', () => {
			const index = indexOf('(a)');
			expect(index.owner[0]).toBe('$.0');
			expect(index.owner[2]).toBe('$.0');
		});
	});

	describe('many', () => {
		it.skip('the innermost owner wins, not the outermost', () => {
			const index = indexOf('(a (b))');
			expect(index.owner[4]).toBe('$.0.1.0');
			expect(index.owner[0]).toBe('$.0');
		});

		it.skip('every path the walk mints is a key the reader also has a span for', () => {
			const source = '(define (square x) (* x x))';
			const result = skim(source);
			const index = indexSource(source, result.tree, result.spans);
			for (const path of index.paths) {
				expect(result.spans[path]).toBeDefined();
			}
		});

		it.skip('paths arrive in pre-order — a parent before its children', () => {
			const index = indexOf('(a (b c))');
			expect(index.paths.indexOf('$.0')).toBeLessThan(
				index.paths.indexOf('$.0.1'),
			);
			expect(index.paths.indexOf('$.0.1')).toBeLessThan(
				index.paths.indexOf('$.0.1.0'),
			);
		});
	});

	describe('boundary — what is actually unowned', () => {
		it.skip('a comment after a top-level form is unowned', () => {
			const index = indexOf('(a b) ; note');
			for (let at = 5; at < 12; at += 1) expect(index.owner[at]).toBeNull();
		});

		it.skip('a dropped prefix INSIDE a form is owned by the enclosing branch', () => {
			const index = indexOf("(a ')");
			expect(index.owner[3]).toBe('$.0');
		});

		it.skip('only a TOP-LEVEL dropped prefix is inert', () => {
			const index = indexOf("'");
			expect(index.owner[0]).toBeNull();
		});

		it.skip('an owner array is exactly as long as the source', () => {
			const source = '(define (fact n) (* n 1))';
			const index = indexOf(source);
			expect(index.owner).toHaveLength(source.length);
			expect(index.depth).toHaveLength(source.length);
		});
	});

	describe('residue — ownership and keeping are DIFFERENT questions', () => {
		it.skip('a bracket is part of a sexp', () => {
			expect(indexOf('(a)').residue[0]).toBe('sexp');
		});

		it.skip('a top-level comment is inert — outside every form', () => {
			expect(indexOf('(a b) ; note').residue[7]).toBe('inert');
		});

		it.skip('a dropped prefix inside a form is dropped, though a branch OWNS it', () => {
			const index = indexOf("(a ')");
			expect(index.residue[3]).toBe('dropped');
			expect(index.owner[3]).toBe('$.0');
		});

		it.skip('an inner comment is 12 dropped and 0 inert, not invisible', () => {
			const index = indexOf('(a ; kept nothing\n b)');
			const dropped = index.residue.filter((state) => state === 'dropped');
			const inert = index.residue.filter((state) => state === 'inert');
			expect(dropped).toHaveLength(12);
			expect(inert).toHaveLength(0);
		});

		it.skip('every character gets exactly one verdict', () => {
			const source = '(define (f x) x) ; go';
			expect(indexOf(source).residue).toHaveLength(source.length);
		});
	});

	describe('depth', () => {
		it.skip('a quoted form genuinely is a level', () => {
			const source = "(display '(1 2 (3 4)))";
			const index = indexOf(source);
			expect(index.depth[source.indexOf("'") + 1]).toBe(3);
		});

		it.skip('deepest reports the greatest depth actually reached', () => {
			expect(indexOf('(((a)))').deepest).toBeGreaterThanOrEqual(3);
		});

		it.skip('a leaf carries the depth of the form enclosing it, not its own', () => {
			const index = indexOf('(a)');
			expect(index.depth[1]).toBe(index.depth[0]);
		});
	});

	describe('exception — the reader is lenient, so this must be too', () => {
		it.skip('an unclosed form still indexes', () => {
			expect(() => indexOf('(a b')).not.toThrow();
		});

		it.skip('three unmatched closers leave an empty tree and own nothing', () => {
			const index = indexOf(')))');
			expect(index.paths).toEqual([]);
			expect(index.owner).toEqual([null, null, null]);
		});

		it.skip('an unterminated string does not throw', () => {
			expect(() => indexOf('"foo (bar')).not.toThrow();
		});
	});
});
