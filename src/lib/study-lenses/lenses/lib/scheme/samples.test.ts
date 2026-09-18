import { describe, expect, it } from 'vitest';

import skim from '../../../lib/scheming/skimming/skim.js';

import samples from './samples.js';

describe('samples', () => {
	describe('the corpus is the one the bench measured against', () => {
		it.skip('holds fourteen snippets', () => {
			expect(samples).toHaveLength(14);
		});

		it.skip('six of them are malformed, and that half is not decoration', () => {
			const broken = samples.filter((sample) =>
				sample.label.startsWith('BROKEN'),
			);
			expect(broken).toHaveLength(6);
		});

		it.skip('every label is distinct, so a failure names one row', () => {
			expect(new Set(samples.map((sample) => sample.label)).size).toBe(
				samples.length,
			);
		});

		it.skip('is frozen — a test cannot edit the corpus out from under another', () => {
			expect(Object.isFrozen(samples)).toBe(true);
		});
	});

	describe('what the corpus proves about the reader it feeds', () => {
		it.skip('the reader is lenient: every row returns a tree, malformed or not', () => {
			for (const { label, source } of samples) {
				expect(`${label}: ${Array.isArray(skim(source).tree)}`).toBe(
					`${label}: true`,
				);
			}
		});

		it.skip('each malformed row actually reports a fault', () => {
			for (const sample of samples.filter((row) =>
				row.label.startsWith('BROKEN'),
			)) {
				expect(`${sample.label}: ${skim(sample.source).ok}`).toBe(
					`${sample.label}: false`,
				);
			}
		});

		it.skip('the dotted row raises no fault — it separates the two projections', () => {
			const dotted = samples.find((row) => row.source === '(1 2 . 3)');
			expect(dotted).toBeDefined();
			expect(skim(dotted?.source ?? '').ok).toBe(true);
		});

		it.skip('the comment row leaves something behind, and the discard does not', () => {
			const comments = samples.find((row) => row.label === 'comments vanish');
			expect(comments).toBeDefined();
			expect(skim(comments?.source ?? '').tree).toContain('kept');
		});
	});
});
