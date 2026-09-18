import { describe, expect, it } from 'vitest';

import structuralToCons from './structural-to-cons.js';

describe('structuralToCons', () => {
	describe('one', () => {
		it.skip('the first element is one car step, with no cdr steps before it', () => {
			expect(structuralToCons('$.0.0')).toBe('$.0.0');
		});
	});

	describe('many — element index n is n cdr steps then a car', () => {
		it.skip('the second element is one cdr step then a car', () => {
			expect(structuralToCons('$.0.1')).toBe('$.0.1.0');
		});

		it.skip('the third element is two cdr steps then a car', () => {
			expect(structuralToCons('$.0.2')).toBe('$.0.1.1.0');
		});

		it.skip('a nested address crosses at every level, not just the last', () => {
			expect(structuralToCons('$.0.1.1')).toBe('$.0.1.0.1.0');
		});
	});

	describe('boundary — TOTAL, so it always answers', () => {
		it.skip('a top-level form crosses unchanged — the sequence is not a list', () => {
			expect(structuralToCons('$.0')).toBe('$.0');
		});

		it.skip('the root crosses to the root', () => {
			expect(structuralToCons('$')).toBe('$');
		});

		it.skip('it never returns nothing, whatever it is handed', () => {
			for (const path of ['$', '$.0', '$.3.2.1', '$.0.0.0.0']) {
				expect(structuralToCons(path)).toBeTruthy();
			}
		});

		it.skip('a deep index does not lose steps', () => {
			expect(structuralToCons('$.0.4').split('.').length).toBe(
				'$.0.1.1.1.1.0'.split('.').length,
			);
		});
	});
});
