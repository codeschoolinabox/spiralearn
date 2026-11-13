/**
 * Examples for the harness's origin: the source with its skim, or the tree
 * alone.
 */

import { describe, expect, it } from 'vitest';

import skim from '../../../lib/skimming/skim.js';
import INITIAL_HARNESS from '../initial-harness.js';
import makeOrigin from '../make-origin.js';

describe.skip('makeOrigin', () => {
	it('hands the source and its skim', () => {
		const skimmed = skim(INITIAL_HARNESS.source);
		expect(makeOrigin(INITIAL_HARNESS, skimmed)).toEqual({
			source: '(1 2 . 3)',
			skim: skimmed,
		});
	});

	it('hands the skimmed tree alone where the tree is synthetic', () => {
		const skimmed = skim('(f x) (g)');
		expect(
			makeOrigin(
				{ ...INITIAL_HARNESS, source: '(f x) (g)', synthetic: true },
				skimmed,
			),
		).toEqual({ source: null, tree: skimmed.tree });
	});
});
