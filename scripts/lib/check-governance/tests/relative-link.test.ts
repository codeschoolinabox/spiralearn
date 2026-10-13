import { describe, expect, it } from 'vitest';
import relativeLink from '../relative-link.mjs';

describe('relativeLink', () => {
	describe('zero', () => {
		it('the same document with no fragment is its own file name', () => {
			expect(relativeLink('scripts/README.md', 'scripts/README.md', null)).toBe(
				'./README.md',
			);
		});
	});

	describe('one', () => {
		it('the same document with a fragment is the fragment alone', () => {
			expect(relativeLink('DEV.md', 'DEV.md', 'phase-0')).toBe('#phase-0');
		});
	});

	describe('many', () => {
		it('a root document links into a dot folder with ./', () => {
			expect(relativeLink('DEV.md', '.claude/a.md', 'x')).toBe(
				'./.claude/a.md#x',
			);
		});

		it('a document in a folder climbs out with ../', () => {
			expect(relativeLink('scripts/README.md', '.claude/a.md', null)).toBe(
				'../.claude/a.md',
			);
		});

		it('a document in the same folder links with ./', () => {
			expect(relativeLink('.claude/s/A.md', '.claude/s/B.md', 'y')).toBe(
				'./B.md#y',
			);
		});

		it('a document links down into a sub-folder with ./', () => {
			expect(relativeLink('.claude/A.md', '.claude/s/t/B.md', null)).toBe(
				'./s/t/B.md',
			);
		});

		it('a document three folders deep climbs to the root', () => {
			expect(relativeLink('.claude/s/t/A.md', 'HUMANS.md', 'z')).toBe(
				'../../../HUMANS.md#z',
			);
		});

		it('a document climbs only out of the folders it does not share', () => {
			expect(
				relativeLink('.claude/skills/A.md', '.claude/agents/B.md', null),
			).toBe('../agents/B.md');
		});
	});

	describe('boundaries', () => {
		it('an empty fragment adds nothing', () => {
			expect(relativeLink('DEV.md', 'HUMANS.md', '')).toBe('./HUMANS.md');
		});

		it('an empty fragment on the same document gives its file name', () => {
			expect(relativeLink('DEV.md', 'DEV.md', '')).toBe('./DEV.md');
		});
	});
});
