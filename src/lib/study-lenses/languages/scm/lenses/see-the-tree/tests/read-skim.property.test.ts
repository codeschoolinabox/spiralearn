import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import skim from '../../../lib/skimming/skim.js';
import readSkim from '../read-skim.js';

describe.skip('readSkim — properties', () => {
	it('returns the very skim a Scheme embodiment holds, whatever the source', () => {
		fc.assert(
			fc.property(fc.string({ unit: 'binary', maxLength: 40 }), (source) => {
				const result = skim(source);
				expect(
					readSkim({
						barringEdge: null,
						facts: { module: 'scm', skim: result },
					}),
				).toBe(result);
			}),
		);
	});

	it('throws for every facts value without the Scheme mark', () => {
		fc.assert(
			fc.property(
				fc
					.anything()
					.filter(
						(value) =>
							typeof value !== 'object' ||
							value === null ||
							!Object.hasOwn(value, 'module') ||
							(value as { module?: unknown }).module !== 'scm',
					),
				(facts) => {
					expect(() => readSkim({ barringEdge: null, facts })).toThrow(
						/^see-the-tree readSkim:/,
					);
				},
			),
		);
	});
});
