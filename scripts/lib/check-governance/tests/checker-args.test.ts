import { describe, expect, it } from 'vitest';
import parseCheckerArgs from '../checker-args.mjs';

describe('parseCheckerArgs', () => {
	describe('zero', () => {
		it.skip('no argument is no packet and no paths', () => {
			expect(parseCheckerArgs([])).toEqual({ packet: false, paths: null });
		});

		it.skip('a lone -- is no paths', () => {
			expect(parseCheckerArgs(['--'])).toEqual({ packet: false, paths: null });
		});
	});

	describe('one', () => {
		it.skip('--packet asks for the packet', () => {
			expect(parseCheckerArgs(['--packet'])).toEqual({
				packet: true,
				paths: null,
			});
		});

		it.skip('one path after -- is the paths', () => {
			expect(parseCheckerArgs(['--', 'DEV.md'])).toEqual({
				packet: false,
				paths: ['DEV.md'],
			});
		});
	});

	describe('many', () => {
		it.skip('--packet then paths gives both, the paths in order', () => {
			expect(parseCheckerArgs(['--packet', '--', 'b.md', 'a.md'])).toEqual({
				packet: true,
				paths: ['b.md', 'a.md'],
			});
		});
	});

	describe('boundaries', () => {
		it.skip('--packet after -- is a path', () => {
			expect(parseCheckerArgs(['--', '--packet'])).toEqual({
				packet: false,
				paths: ['--packet'],
			});
		});

		it.skip('a later -- is a path', () => {
			expect(parseCheckerArgs(['--', 'a.md', '--', 'b.md']).paths).toEqual([
				'a.md',
				'--',
				'b.md',
			]);
		});

		it.skip('an argument shaped like a flag after -- is a path', () => {
			expect(parseCheckerArgs(['--', '--paket']).paths).toEqual(['--paket']);
		});
	});

	describe('exceptions', () => {
		it.skip('a mistyped flag throws an Error', () => {
			expect(() => parseCheckerArgs(['--paket'])).toThrow(Error);
		});

		it.skip("a mistyped flag's message names it", () => {
			expect(() => parseCheckerArgs(['--paket'])).toThrow(/--paket/);
		});

		it.skip('the message names the argument as written, not quoted again', () => {
			expect(() => parseCheckerArgs(['a"b'])).toThrow(/a"b/);
		});

		it.skip("the message opens with the checker's name", () => {
			expect(() => parseCheckerArgs(['x.md'])).toThrow(/^check-governance: /);
		});

		it.skip('a path given before -- throws', () => {
			expect(() => parseCheckerArgs(['DEV.md'])).toThrow(Error);
		});

		it.skip('--packet twice throws', () => {
			expect(() => parseCheckerArgs(['--packet', '--packet'])).toThrow(Error);
		});

		it.skip('--migration reaching it throws (the entry reads a first --migration before calling it)', () => {
			expect(() =>
				parseCheckerArgs(['--migration', 'a.md@HEAD', 'b.md']),
			).toThrow(Error);
		});
	});
});
