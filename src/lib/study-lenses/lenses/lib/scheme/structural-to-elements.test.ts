import { describe, expect, it } from 'vitest';

import type { ConsPath } from '../../../lib/scheming/skimming/types.js';

import structuralToCons from './structural-to-cons.js';
import structuralToElements from './structural-to-elements.js';

// The cast upstream names: minting a branded path, confined to this module and
// its tests. A consumer never writes one — it takes what the crossing minted.
const consPath = (path: string) => path as ConsPath;

describe('structuralToElements', () => {
	describe('one', () => {
		it('a car with no cdr steps before it is element zero', () => {
			expect(structuralToElements(consPath('$.0.0'))).toBe('$.0.0');
		});
	});

	describe('many — a run of cdr steps ending in a car is an element index', () => {
		it('one cdr then a car is element one', () => {
			expect(structuralToElements(consPath('$.0.1.0'))).toBe('$.0.1');
		});

		it('two cdrs then a car is element two', () => {
			expect(structuralToElements(consPath('$.0.1.1.0'))).toBe('$.0.2');
		});
	});

	describe('boundary — THE STANDING GATE: the round trip is exact', () => {
		it('crossing down and back is the identity, at every depth', () => {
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

		it('the root crosses back to the root', () => {
			expect(structuralToElements(consPath('$'))).toBe('$');
		});
	});

	describe('exception — a structural cell has no element node, so it is declined', () => {
		it('an address ending on a cdr step names a sublist nobody wrote', () => {
			expect(structuralToElements(consPath('$.0.1'))).toBeNull();
		});

		it('a run of cdr steps with no car at the end is declined', () => {
			expect(structuralToElements(consPath('$.0.1.1'))).toBeNull();
		});

		it('a decline is never a guess at a neighbour', () => {
			expect(structuralToElements(consPath('$.0.1.1.1'))).toBeNull();
		});
	});
});
