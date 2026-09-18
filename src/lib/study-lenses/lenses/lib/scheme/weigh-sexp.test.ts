import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';

import weighSexp from './weigh-sexp.js';

function weigh(
	source: string,
	path: string,
	metric: 'sexps' | 'leaves' | 'chars',
) {
	const result = skim(source);
	let at: unknown = result.tree;
	for (const step of path.split('.').slice(1).map(Number)) {
		at = Array.isArray(at) ? at[step] : undefined;
	}
	return weighSexp(at as never, path, result.spans, metric);
}

describe('weighSexp', () => {
	describe('zero', () => {
		it.skip('an empty form weighs something, not nothing', () => {
			expect(weigh('()', '$.0', 'sexps')).toBeGreaterThan(0);
		});
	});

	describe('one', () => {
		it.skip('a leaf counts as one node', () => {
			expect(weigh('42', '$.0', 'sexps')).toBe(1);
		});

		it.skip('a leaf counts as one leaf', () => {
			expect(weigh('42', '$.0', 'leaves')).toBe(1);
		});

		it.skip('a leaf under character weight is as wide as its span', () => {
			expect(weigh('42', '$.0', 'chars')).toBe(2);
		});
	});

	describe('many', () => {
		it.skip('a form weighs itself plus everything inside it', () => {
			expect(weigh('(a b)', '$.0', 'sexps')).toBe(3);
		});

		it.skip('leaf weight ignores the branches themselves', () => {
			expect(weigh('(a (b c))', '$.0', 'leaves')).toBe(3);
		});

		it.skip('character weight spans the brackets as well as the contents', () => {
			expect(weigh('(a b)', '$.0', 'chars')).toBe(5);
		});
	});

	describe('boundary — THE ACCEPTANCE TEST: rename a variable and look', () => {
		it.skip('under node weight, renaming moves nothing', () => {
			const long = weigh('(define (square x) (* x x))', '$.0', 'sexps');
			const short = weigh('(define (sq x) (* x x))', '$.0', 'sexps');
			expect(long).toBe(short);
		});

		it.skip('under character weight, renaming moves everything — which is the defect', () => {
			const long = weigh('(define (square x) (* x x))', '$.0', 'chars');
			const short = weigh('(define (sq x) (* x x))', '$.0', 'chars');
			expect(long).not.toBe(short);
		});

		it.skip('node weight needs no spans at all, so a skeleton can use it', () => {
			expect(weighSexp(['a', 'b'], '$.0', null, 'sexps')).toBe(3);
		});

		it.skip('character weight without spans cannot answer, and must not invent one', () => {
			expect(weighSexp(['a', 'b'], '$.0', null, 'chars')).toBe(0);
		});
	});
});
