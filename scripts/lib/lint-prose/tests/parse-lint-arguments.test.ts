import { describe, expect, it } from 'vitest';
import parseLintArguments from '../parse-lint-arguments.mjs';

describe('parseLintArguments', () => {
	describe('zero', () => {
		it.skip('no arguments is refused: no path given', () => {
			expect(parseLintArguments([])).toEqual({ refusal: 'no path given' });
		});

		it.skip('--base alone, with no path, is refused: no path given', () => {
			expect(parseLintArguments(['--base', 'main'])).toEqual({
				refusal: 'no path given',
			});
		});
	});

	describe('one', () => {
		it.skip('one path, base HEAD', () => {
			expect(parseLintArguments(['a.md'])).toEqual({
				base: 'HEAD',
				paths: ['a.md'],
			});
		});

		it.skip('--base names the base', () => {
			expect(parseLintArguments(['--base', 'abc123', 'a.md'])).toEqual({
				base: 'abc123',
				paths: ['a.md'],
			});
		});
	});

	describe('many', () => {
		it.skip('paths in order, repeats kept', () => {
			expect(parseLintArguments(['b.md', 'a.md', 'b.md'])).toEqual({
				base: 'HEAD',
				paths: ['b.md', 'a.md', 'b.md'],
			});
		});

		it.skip('a second -- is a path, refused for not ending in .md', () => {
			expect(
				parseLintArguments(['--base', 'x', '--', '-a.md', '--', 'c.md']),
			).toEqual({ refusal: 'not a .md path: --' });
		});

		it.skip('after --, a dash-led .md path is kept', () => {
			expect(parseLintArguments(['--', '-a.md', 'b.md'])).toEqual({
				base: 'HEAD',
				paths: ['-a.md', 'b.md'],
			});
		});
	});

	describe('boundaries and refusals', () => {
		it.skip('--base with nothing after it', () => {
			expect(parseLintArguments(['a.md', '--base'])).toEqual({
				refusal: '--base needs a rev',
			});
		});

		it.skip('--base followed by --', () => {
			expect(parseLintArguments(['--base', '--', 'a.md'])).toEqual({
				refusal: '--base needs a rev',
			});
		});

		it.skip('--base given twice', () => {
			expect(
				parseLintArguments(['--base', 'a', '--base', 'b', 'a.md']),
			).toEqual({ refusal: '--base given twice' });
		});

		it.skip('a base starting with -', () => {
			expect(parseLintArguments(['--base', '-x', 'a.md'])).toEqual({
				refusal: 'a base may not start with -: -x',
			});
		});

		it.skip('an unknown option before --', () => {
			expect(parseLintArguments(['--fix', 'a.md'])).toEqual({
				refusal: 'unknown option: --fix',
			});
		});

		it.skip('a path not ending in .md, an .mdx included', () => {
			expect(parseLintArguments(['a.md', 'b.mdx'])).toEqual({
				refusal: 'not a .md path: b.mdx',
			});
		});

		it.skip('the first refusal met wins', () => {
			expect(parseLintArguments(['b.txt', '--fix'])).toEqual({
				refusal: 'not a .md path: b.txt',
			});
		});
	});
});
