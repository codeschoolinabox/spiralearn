import { describe, expect, it } from 'vitest';
import checkNotYetRuled from '../not-yet-ruled.mjs';
import parseDocument from '../parse.mjs';

function humans(lines: string[]) {
	return parseDocument({ path: 'HUMANS.md', content: `${lines.join('\n')}\n` });
}

describe('checkNotYetRuled', () => {
	describe('zero', () => {
		it('an empty corpus lists nothing', () => {
			expect(checkNotYetRuled([], {})).toEqual([]);
		});

		it('a HUMANS.md with marks and no changed line lists nothing', () => {
			expect(
				checkNotYetRuled(
					[
						humans([
							'  fired has its line. Not yet ruled: an edit going back.',
						]),
					],
					{},
				),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it('a mark on a changed line is one advisory at its line', () => {
			expect(
				checkNotYetRuled(
					[
						humans([
							'- (2026-10-07) A rule.',
							'  fired has its line in the commit body. Not yet ruled: an edit going back after',
						]),
					],
					{ 'HUMANS.md': [2] },
				),
			).toEqual([
				{
					path: 'HUMANS.md',
					line: 2,
					check: 'not-yet-ruled',
					severity: 'advisory',
					message: expect.stringContaining('Not yet ruled'),
				},
			]);
		});
	});

	describe('many', () => {
		it('each mark on a changed line is listed, in line order', () => {
			expect(
				checkNotYetRuled(
					[
						humans([
							'  SHAs. Not yet ruled: the pass at the dial’s level.',
							'  A settled line.',
							'  PAUSE from any node comes to you. Not yet ruled: the signal line.',
						]),
					],
					{ 'HUMANS.md': [3, 1] },
				).map((found) => found.line),
			).toEqual([1, 3]);
		});

		it('two marks on one changed line are two advisories', () => {
			expect(
				checkNotYetRuled(
					[humans(['Not yet ruled: one. Not yet ruled: two.'])],
					{ 'HUMANS.md': [1] },
				),
			).toHaveLength(2);
		});
	});

	describe('boundaries', () => {
		it('a mark wrapped across two lines is listed when its second line changed, at its first', () => {
			expect(
				checkNotYetRuled(
					[
						humans([
							'  shared tree its own edits cannot be told from a peer’s file by file. Not yet',
							'  ruled: the bounds the agent’s text sets on "its own".',
						]),
					],
					{ 'HUMANS.md': [2] },
				).map((found) => found.line),
			).toEqual([1]);
		});

		it('a mark on an unchanged line is not listed', () => {
			expect(
				checkNotYetRuled([humans(['Not yet ruled: one.', 'A changed line.'])], {
					'HUMANS.md': [2],
				}),
			).toEqual([]);
		});

		it('words split by a blank line are not a mark', () => {
			expect(
				checkNotYetRuled(
					[humans(['An entry ends. Not yet', '', 'ruled out.'])],
					{
						'HUMANS.md': [1, 2, 3],
					},
				),
			).toEqual([]);
		});

		it('a lower-case not yet ruled is not a mark', () => {
			expect(
				checkNotYetRuled(
					[
						humans([
							'  first real one. Also not yet ruled, each with its reason:',
						]),
					],
					{ 'HUMANS.md': [1] },
				),
			).toEqual([]);
		});

		it('a mark in a fenced block is not listed', () => {
			expect(
				checkNotYetRuled(
					[humans(['```text', 'Not yet ruled: inside a fence.', '```'])],
					{ 'HUMANS.md': [1, 2, 3] },
				),
			).toEqual([]);
		});

		it('words separated by runs of spaces and tabs are a mark', () => {
			expect(
				checkNotYetRuled([humans(['A reading. Not \t yet\t\truled: one.'])], {
					'HUMANS.md': [1],
				}),
			).toHaveLength(1);
		});

		it('a mark wrapped after its Not, with spaces around the wrap, is listed at its first line', () => {
			expect(
				checkNotYetRuled(
					[
						humans([
							'  tests it relies on; Not  ',
							'    yet ruled: a reviewer’s git status.',
						]),
					],
					{ 'HUMANS.md': [2] },
				).map((found) => found.line),
			).toEqual([1]);
		});

		it('a mark wrapped after its yet, with spaces before the wrap, is listed at its first line', () => {
			expect(
				checkNotYetRuled(
					[humans(['  file by file. Not yet \t', 'ruled: the bounds.'])],
					{ 'HUMANS.md': [2] },
				).map((found) => found.line),
			).toEqual([1]);
		});
	});

	describe('interfaces', () => {
		it('a mark in another corpus file is not listed', () => {
			expect(
				checkNotYetRuled(
					[
						parseDocument({
							path: 'DEV.md',
							content: 'Not yet ruled: a reading.\n',
						}),
					],
					{ 'DEV.md': [1] },
				),
			).toEqual([]);
		});

		it('a HUMANS.md below the root is not the one read', () => {
			expect(
				checkNotYetRuled(
					[
						parseDocument({
							path: 'scripts/HUMANS.md',
							content: 'Not yet ruled: a reading.\n',
						}),
					],
					{ 'scripts/HUMANS.md': [1] },
				),
			).toEqual([]);
		});

		it('a mark in another corpus file is not listed when the root HUMANS.md changed that line', () => {
			expect(
				checkNotYetRuled(
					[
						parseDocument({
							path: 'DEV.md',
							content: 'Not yet ruled: a reading.\n',
						}),
					],
					{ 'HUMANS.md': [1] },
				),
			).toEqual([]);
		});

		it('a HUMANS.md below the root is not read when the root HUMANS.md changed that line', () => {
			expect(
				checkNotYetRuled(
					[
						parseDocument({
							path: 'scripts/HUMANS.md',
							content: 'Not yet ruled: a reading.\n',
						}),
					],
					{ 'HUMANS.md': [1] },
				),
			).toEqual([]);
		});

		it('a HUMANS.md mark is not listed when only another file changed that line', () => {
			expect(
				checkNotYetRuled([humans(['Not yet ruled: a reading.'])], {
					'DEV.md': [1],
				}),
			).toEqual([]);
		});
	});
});
