import { describe, expect, it } from 'vitest';

import structuralToCons from './structural-to-cons.js';
import structuralToElements from './structural-to-elements.js';

describe('structuralToElements', () => {
	describe('one', () => {
		it.skip('a car with no cdr steps before it is element zero', () => {
			expect(structuralToElements('$.0.0')).toBe('$.0.0');
		});
	});

	describe('many — a run of cdr steps ending in a car is an element index', () => {
		it.skip('one cdr then a car is element one', () => {
			expect(structuralToElements('$.0.1.0')).toBe('$.0.1');
		});

		it.skip('two cdrs then a car is element two', () => {
			expect(structuralToElements('$.0.1.1.0')).toBe('$.0.2');
		});
	});

	describe('boundary — THE STANDING GATE: the round trip is exact', () => {
		it.skip('crossing down and back is the identity, at every depth', () => {
			const paths = [
				'$.0',
				'$.0.0',
				'$.0.1',
				'$.0.2',
				'$.0.1.1',
				'$.1.0.3',
				'$.2.2.2',
			];
			for (const path of paths) {
				expect(
					`${path} → ${structuralToElements(structuralToCons(path))}`,
				).toBe(`${path} → ${path}`);
			}
		});

		it.skip('the root crosses back to the root', () => {
			expect(structuralToElements('$')).toBe('$');
		});
	});

	describe('exception — a structural cell has no element node, so it is refused', () => {
		it.skip('an address ending on a cdr step names a sublist nobody wrote', () => {
			expect(structuralToElements('$.0.1')).toBeNull();
		});

		it.skip('a run of cdr steps with no car at the end is refused', () => {
			expect(structuralToElements('$.0.1.1')).toBeNull();
		});

		it.skip('a refusal is never a guess at a neighbour', () => {
			expect(structuralToElements('$.0.1.1.1')).toBeNull();
		});
	});
});
