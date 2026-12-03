import { describe, expect, it } from 'vitest';
import parseLintArguments from '../parse-lint-arguments.mjs';

describe('parseLintArguments', () => {
	describe('zero', () => {
		it('no arguments is refused: no path given', () => {
			expect(parseLintArguments([])).toEqual({ refusal: 'no path given' });
		});

		it('--base alone, with no path, is refused: no path given', () => {
			expect(parseLintArguments(['--base', 'main'])).toEqual({
				refusal: 'no path given',
			});
		});
	});

	describe('one', () => {
		it('one path, base HEAD', () => {
			expect(parseLintArguments(['a.md'])).toEqual({
				base: 'HEAD',
				paths: ['a.md'],
			});
		});

		it('--base names the base', () => {
			expect(parseLintArguments(['--base', 'abc123', 'a.md'])).toEqual({
				base: 'abc123',
				paths: ['a.md'],
			});
		});
	});

	describe('many', () => {
		it('paths in order, repeats kept', () => {
			expect(parseLintArguments(['b.md', 'a.md', 'b.md'])).toEqual({
				base: 'HEAD',
				paths: ['b.md', 'a.md', 'b.md'],
			});
		});

		it('a second -- is a path, refused for not ending in .md', () => {
			expect(
				parseLintArguments(['--base', 'x', '--', '-a.md', '--', 'c.md']),
			).toEqual({ refusal: 'not a .md path: --' });
		});

		it('after --, a dash-led .md path is kept', () => {
			expect(parseLintArguments(['--', '-a.md', 'b.md'])).toEqual({
				base: 'HEAD',
				paths: ['-a.md', 'b.md'],
			});
		});
	});

	describe('boundaries and refusals', () => {
		it('--base with nothing after it', () => {
			expect(parseLintArguments(['a.md', '--base'])).toEqual({
				refusal: '--base needs a rev',
			});
		});

		it('--base followed by --', () => {
			expect(parseLintArguments(['--base', '--', 'a.md'])).toEqual({
				refusal: '--base needs a rev',
			});
		});

		it('--base given twice', () => {
			expect(
				parseLintArguments(['--base', 'a', '--base', 'b', 'a.md']),
			).toEqual({ refusal: '--base given twice' });
		});

		it('a base starting with -', () => {
			expect(parseLintArguments(['--base', '-x', 'a.md'])).toEqual({
				refusal: 'a base may not start with -: -x',
			});
		});

		it('an unknown option before --', () => {
			expect(parseLintArguments(['--fix', 'a.md'])).toEqual({
				refusal: 'unknown option: --fix',
			});
		});

		it('a path not ending in .md, an .mdx included', () => {
			expect(parseLintArguments(['a.md', 'b.mdx'])).toEqual({
				refusal: 'not a .md path: b.mdx',
			});
		});

		it('the first refusal met wins', () => {
			expect(parseLintArguments(['b.txt', '--fix'])).toEqual({
				refusal: 'not a .md path: b.txt',
			});
		});
	});
});
