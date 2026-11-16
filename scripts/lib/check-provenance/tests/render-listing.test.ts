import { describe, expect, it } from 'vitest';
import renderListing from '../render-listing.mjs';

const TAIL =
	'a file a branch touches owes none (DEV.md § No task references in module docs or code)';

type Kind = 'dated-ruling' | 'measured-tag' | 'stale-status';

function flag(path: string, line: number, kind: Kind) {
	return { path, line, kind, text: 'x' };
}

describe('renderListing', () => {
	describe('zero', () => {
		it.skip('no flags → the total line alone', () => {
			expect(renderListing([])).toEqual([
				`0 flags in 0 files (0 dated-ruling, 0 measured-tag, 0 stale-status); ${TAIL}`,
			]);
		});
	});

	describe('one', () => {
		it.skip('one flag → its file line, then the total', () => {
			expect(renderListing([flag('a.md', 3, 'measured-tag')])).toEqual([
				'a.md: 1 (0 dated-ruling, 1 measured-tag, 0 stale-status)',
				`1 flags in 1 files (0 dated-ruling, 1 measured-tag, 0 stale-status); ${TAIL}`,
			]);
		});
	});

	describe('many', () => {
		it.skip('files in the order their first flag comes, counts by kind', () => {
			expect(
				renderListing([
					flag('b.ts', 1, 'dated-ruling'),
					flag('b.ts', 4, 'dated-ruling'),
					flag('a.md', 2, 'stale-status'),
					flag('b.ts', 9, 'measured-tag'),
				]),
			).toEqual([
				'b.ts: 3 (2 dated-ruling, 1 measured-tag, 0 stale-status)',
				'a.md: 1 (0 dated-ruling, 0 measured-tag, 1 stale-status)',
				`4 flags in 2 files (2 dated-ruling, 1 measured-tag, 1 stale-status); ${TAIL}`,
			]);
		});
	});
});
