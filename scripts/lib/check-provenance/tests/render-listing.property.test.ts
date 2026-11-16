import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import renderListing from '../render-listing.mjs';

type FlagKind = 'dated-ruling' | 'measured-tag' | 'stale-status';

const KIND = fc.constantFrom<FlagKind>(
	'dated-ruling',
	'measured-tag',
	'stale-status',
);
const FLAG = fc.record({
	path: fc.constantFrom('a.md', 'b.ts', 'c/d.mjs'),
	line: fc.integer({ min: 1, max: 99 }),
	kind: KIND,
	text: fc.constant('x'),
});

describe('renderListing', () => {
	it.skip('one line per distinct file, then the total', () => {
		fc.assert(
			fc.property(fc.array(FLAG, { maxLength: 12 }), (flags) => {
				const files = new Set(flags.map((flag) => flag.path));
				expect(renderListing(flags)).toHaveLength(files.size + 1);
			}),
		);
	});

	it.skip('the per-file counts sum to the total count', () => {
		fc.assert(
			fc.property(fc.array(FLAG, { maxLength: 12 }), (flags) => {
				const lines = renderListing(flags);
				const sum = lines
					.slice(0, -1)
					.map((line) => Number(/: (\d+) \(/.exec(line)?.[1]))
					.reduce((a, b) => a + b, 0);
				expect(sum).toBe(flags.length);
				expect(lines.at(-1)).toMatch(
					new RegExp(
						`^${flags.length} flags in ${new Set(flags.map((flag) => flag.path)).size} files`,
					),
				);
			}),
		);
	});
});
