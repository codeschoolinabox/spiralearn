import { describe, expect, it } from 'vitest';
import planHookCopy from '../plan-hook-copy.mjs';

const OUTSIDE = (hooksPath: string) =>
	`notice: git hooks will not run in this worktree: core.hooksPath, ${hooksPath}, is relative but holds an empty, "." or ".." segment, so make copies nothing (scripts/README.md § Agent worktrees, hooks copy)`;

const MISSING = (hooksPath: string) =>
	`notice: git hooks will not run in this worktree: core.hooksPath, ${hooksPath}, names no folder in the shared tree to copy; the human's install there makes it (scripts/README.md § Agent worktrees, hooks copy)`;

describe('planHookCopy', () => {
	describe('zero — no hooks path', () => {
		it.skip('unset → none, whatever the entries', () => {
			expect(planHookCopy(null, null)).toEqual({ kind: 'none' });
			expect(planHookCopy(null, ['h'])).toEqual({ kind: 'none' });
		});
	});

	describe('one — the husky folder', () => {
		it.skip('.husky/_ with its files → copy, the entries as given', () => {
			expect(
				planHookCopy('.husky/_', ['h', 'pre-commit', '.gitignore']),
			).toEqual({
				kind: 'copy',
				folder: '.husky/_',
				entries: ['h', 'pre-commit', '.gitignore'],
			});
		});

		it.skip('.husky/_ with no folder in the shared tree → uncopied, the missing notice', () => {
			expect(planHookCopy('.husky/_', null)).toEqual({
				kind: 'uncopied',
				notice: MISSING('.husky/_'),
			});
		});
	});

	describe('one — the notice names the path as given', () => {
		it.skip('a trailing slash stays in the missing notice', () => {
			expect(planHookCopy('hooks/', null)).toEqual({
				kind: 'uncopied',
				notice: MISSING('hooks/'),
			});
		});
	});

	describe('many — entries kept whole', () => {
		it.skip('an empty folder → copy with no entries', () => {
			expect(planHookCopy('hooks', [])).toEqual({
				kind: 'copy',
				folder: 'hooks',
				entries: [],
			});
		});

		it.skip('repeated and unsorted entries are neither merged nor sorted', () => {
			expect(planHookCopy('hooks', ['z', 'a', 'z'])).toEqual({
				kind: 'copy',
				folder: 'hooks',
				entries: ['z', 'a', 'z'],
			});
		});
	});

	describe('boundaries — what counts as relative and plain', () => {
		it.skip.each([['/abs/hooks'], ['/'], ['~/hooks'], ['~']])(
			'%s is read against no worktree → none',
			(hooksPath) => {
				expect(planHookCopy(hooksPath, ['h'])).toEqual({ kind: 'none' });
			},
		);

		it.skip.each([['hooks/'], ['.husky/_/']])(
			'%s — a trailing slash is dropped from the folder',
			(hooksPath) => {
				expect(planHookCopy(hooksPath, ['h'])).toEqual({
					kind: 'copy',
					folder: hooksPath.slice(0, -1),
					entries: ['h'],
				});
			},
		);

		it.skip.each([
			[''],
			['.'],
			['..'],
			['../hooks'],
			['a/../b'],
			['a//b'],
			['./hooks'],
			['a/./b'],
		])(
			'%j is not a plain path inside the worktree → uncopied, the outside notice',
			(hooksPath) => {
				expect(planHookCopy(hooksPath, ['h'])).toEqual({
					kind: 'uncopied',
					notice: OUTSIDE(hooksPath),
				});
			},
		);

		it.skip('the outside notice wins over a missing folder', () => {
			expect(planHookCopy('../hooks', null)).toEqual({
				kind: 'uncopied',
				notice: OUTSIDE('../hooks'),
			});
		});

		it.skip('a case-different name is not special', () => {
			expect(planHookCopy('.HUSKY/_', ['H'])).toEqual({
				kind: 'copy',
				folder: '.HUSKY/_',
				entries: ['H'],
			});
		});
	});

	describe('exceptions — an entry that is not one path segment', () => {
		it.skip.each([[''], ['.'], ['..'], ['a/b'], ['a\u0000b']])(
			'%j throws a TypeError naming it',
			(entry) => {
				expect(() => planHookCopy('.husky/_', ['h', entry])).toThrow(
					new TypeError(
						`the entry ${JSON.stringify(entry)} is not one path segment`,
					),
				);
			},
		);

		it.skip('the bad entry throws even where the path is absolute', () => {
			expect(() => planHookCopy('/abs', ['..'])).toThrow(TypeError);
		});
	});
});
