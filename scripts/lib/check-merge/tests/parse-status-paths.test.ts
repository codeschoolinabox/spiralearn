import { describe, expect, it } from 'vitest';
import parseStatusPaths from '../parse-status-paths.mjs';

describe('parseStatusPaths', () => {
	describe('zero', () => {
		it('empty output → no paths', () => {
			expect(parseStatusPaths('')).toEqual([]);
		});
	});

	describe('one', () => {
		it('a modified file → its path', () => {
			expect(parseStatusPaths(' M mod.txt\0')).toEqual(['mod.txt']);
		});

		it('a staged addition → its path', () => {
			expect(parseStatusPaths('A  new.txt\0')).toEqual(['new.txt']);
		});

		it('an untracked file in a folder → its whole path', () => {
			expect(parseStatusPaths('?? d/e/untracked.txt\0')).toEqual([
				'd/e/untracked.txt',
			]);
		});
	});

	describe('many', () => {
		it('records as git 2.39.5 wrote them with --no-renames → every path, in order', () => {
			expect(
				parseStatusPaths(
					'A  copy.txt\0 M mod.txt\0A  new.txt\0D  old.txt\0?? d/e/untracked.txt\0',
				),
			).toEqual([
				'copy.txt',
				'mod.txt',
				'new.txt',
				'old.txt',
				'd/e/untracked.txt',
			]);
		});

		it('a rename record without --no-renames → its path, then its source', () => {
			expect(parseStatusPaths('R  new.txt\0old.txt\0 M mod.txt\0')).toEqual([
				'new.txt',
				'old.txt',
				'mod.txt',
			]);
		});

		it('a copy record → its path, then its source', () => {
			expect(parseStatusPaths('C  copy.txt\0keep.txt\0')).toEqual([
				'copy.txt',
				'keep.txt',
			]);
		});

		it('a rename in the worktree column (Y) → its path, then its source', () => {
			expect(parseStatusPaths(' R b.txt\0a.txt\0')).toEqual(['b.txt', 'a.txt']);
		});
	});

	describe('boundaries', () => {
		it('a path holding a space → kept whole', () => {
			expect(parseStatusPaths('?? sp ace.txt\0')).toEqual(['sp ace.txt']);
		});

		it('a path holding a line feed → kept whole', () => {
			expect(parseStatusPaths('?? nl\nx\0')).toEqual(['nl\nx']);
		});

		it('a one-character path → kept', () => {
			expect(parseStatusPaths('?? a\0')).toEqual(['a']);
		});

		it('a path in two records → named twice, as git wrote it', () => {
			expect(parseStatusPaths('D  a.txt\0?? a.txt\0')).toEqual([
				'a.txt',
				'a.txt',
			]);
		});

		it('a source path that looks like a record → read as the source', () => {
			expect(parseStatusPaths('R  b.txt\0?? c.txt\0')).toEqual([
				'b.txt',
				'?? c.txt',
			]);
		});
	});

	describe('errors', () => {
		it('output not ending in a NUL → throws an Error', () => {
			expect(() => parseStatusPaths(' M mod.txt')).toThrow(Error);
		});

		it('a record of only XY and a space → throws an Error', () => {
			expect(() => parseStatusPaths(' M \0')).toThrow(Error);
		});

		it('a record whose third character is not a space → throws an Error', () => {
			expect(() => parseStatusPaths('MMmod.txt\0')).toThrow(Error);
		});

		it('a rename record with no source field → throws an Error', () => {
			expect(() => parseStatusPaths('R  new.txt\0')).toThrow(Error);
		});

		it('a rename record with an empty source field → throws an Error', () => {
			expect(() => parseStatusPaths('R  new.txt\0\0')).toThrow(Error);
		});

		it('a lone NUL → throws an Error', () => {
			expect(() => parseStatusPaths('\0')).toThrow(Error);
		});

		it('output not ending in a NUL → the error names the missing NUL', () => {
			expect(() => parseStatusPaths(' M mod.txt')).toThrow('NUL');
		});

		it('a record of only XY and a space → the error names the record', () => {
			expect(() => parseStatusPaths(' M \0')).toThrow('" M "');
		});

		it('a record whose third character is not a space → the error names the record', () => {
			expect(() => parseStatusPaths('MMmod.txt\0')).toThrow('"MMmod.txt"');
		});

		it('a rename record with no source field → the error names the record', () => {
			expect(() => parseStatusPaths('R  new.txt\0')).toThrow('"R  new.txt"');
		});
	});
});
