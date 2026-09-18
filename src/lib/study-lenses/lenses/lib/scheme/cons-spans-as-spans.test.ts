import { describe, expect, it } from 'vitest';

import skimCons from '../../../lib/scheming/skimming/skim-cons.js';

import consSpansAsSpans from './cons-spans-as-spans.js';

describe('consSpansAsSpans', () => {
	describe('zero', () => {
		it.skip('an empty index re-keys to an empty index', () => {
			expect(Object.keys(consSpansAsSpans({}))).toEqual([]);
		});
	});

	describe('one', () => {
		it.skip('the addresses are unchanged strings', () => {
			const { spans } = skimCons('(a)');
			expect(Object.keys(consSpansAsSpans(spans))).toEqual(Object.keys(spans));
		});
	});

	describe('many', () => {
		it.skip('every span it hands back is the span it was given', () => {
			const { spans } = skimCons('(1 2 3)');
			const restated = consSpansAsSpans(spans);
			for (const [path, span] of Object.entries(spans)) {
				expect(restated[path]).toEqual(span);
			}
		});

		it.skip('it adds nothing and drops nothing', () => {
			const { spans } = skimCons('(define (f x) x)');
			expect(Object.keys(consSpansAsSpans(spans))).toHaveLength(
				Object.keys(spans).length,
			);
		});
	});

	describe('boundary — an unknown address must MISS, not inherit', () => {
		it.skip('a path nobody minted is absent rather than a prototype member', () => {
			const restated = consSpansAsSpans(skimCons('(a)').spans);
			expect(restated['toString']).toBeUndefined();
			expect(restated['constructor']).toBeUndefined();
		});

		it.skip('the result carries no inherited members at all', () => {
			const restated = consSpansAsSpans(skimCons('(a)').spans);
			expect(Object.getPrototypeOf(restated)).toBeNull();
		});
	});
});
