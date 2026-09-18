import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';
import type { Sexp, SexpPath } from '../../../lib/scheming/skimming/types.js';

import walkSexps from './walk-sexps.js';

function visitsOf(source: string) {
	const seen: Array<{ path: SexpPath; depth: number; sexp: Sexp }> = [];
	walkSexps(skim(source).tree, (sexp, path, depth) => {
		seen.push({ sexp, path, depth });
	});
	return seen;
}

describe('walkSexps', () => {
	describe('zero', () => {
		it.skip('an empty tree visits nothing', () => {
			expect(visitsOf('')).toEqual([]);
		});

		it.skip('a source that leaves nothing behind visits nothing', () => {
			expect(visitsOf('; note')).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('a lone leaf is one visit, at the root of the sequence', () => {
			const seen = visitsOf('42');
			expect(seen).toHaveLength(1);
			expect(seen[0]?.path).toBe('$.0');
			expect(seen[0]?.depth).toBe(0);
		});
	});

	describe('many', () => {
		it.skip('a parent is visited before its children', () => {
			const paths = visitsOf('(a b)').map((visit) => visit.path);
			expect(paths.indexOf('$.0')).toBeLessThan(paths.indexOf('$.0.0'));
		});

		it.skip('siblings are visited in written order', () => {
			const paths = visitsOf('(a b c)').map((visit) => visit.path);
			expect(paths.indexOf('$.0.0')).toBeLessThan(paths.indexOf('$.0.1'));
			expect(paths.indexOf('$.0.1')).toBeLessThan(paths.indexOf('$.0.2'));
		});

		it.skip('depth increases by one per step inward', () => {
			const seen = visitsOf('(a (b))');
			const at = (path: string) =>
				seen.find((visit) => visit.path === path)?.depth;
			expect(at('$.0')).toBe(0);
			expect(at('$.0.1')).toBe(1);
			expect(at('$.0.1.0')).toBe(2);
		});

		it.skip('every path it mints is a key the reader has a span for', () => {
			const source = '(define (square x) (* x x))';
			const result = skim(source);
			walkSexps(result.tree, (_sexp, path) => {
				expect(result.spans[path]).toBeDefined();
			});
		});
	});

	describe('boundary', () => {
		it.skip('the outer sequence is not a form — nothing is visited at $', () => {
			expect(visitsOf('(a) (b)').some((visit) => visit.path === '$')).toBe(
				false,
			);
		});

		it.skip('two top-level forms are siblings under the sequence', () => {
			const paths = visitsOf('(a) (b)').map((visit) => visit.path);
			expect(paths).toContain('$.0');
			expect(paths).toContain('$.1');
		});

		it.skip('an empty form is visited, and has no children', () => {
			const seen = visitsOf('()');
			expect(seen).toHaveLength(1);
			expect(seen[0]?.path).toBe('$.0');
		});
	});

	describe('exception', () => {
		it.skip('a malformed source still walks', () => {
			expect(() => visitsOf('(((')).not.toThrow();
		});
	});
});
