import { describe, expect, it } from 'vitest';
import readRegisteredWorktree from '../read-registered-worktree.mjs';

const TOP = '/Users/h/repo';
const SHA = '1111111111111111111111111111111111111111';
const NUL = '\u0000';

const NONE = { isRegistered: false, worktreeBranchRef: null, lockReason: null };

const MAIN = [`worktree ${TOP}`, `HEAD ${SHA}`, 'branch refs/heads/main'];
const AGENT_X = [
	`worktree ${TOP}/.worktrees/x`,
	`HEAD ${SHA}`,
	'branch refs/heads/x',
];

// git's own listing, measured (git 2.50.1; the spike's q8.txt), its top level
// written /r/q8: an agent worktree on its branch, a detached one, a locked one
// whose reason holds a line break, one on another branch, a prunable one.
const Q8_LISTING =
	'worktree /r/q8\u0000HEAD 03aa4fbc1d8b945eea233e9826329da4a305bb1e\u0000branch refs/heads/main\u0000\u0000' +
	'worktree /r/q8/.worktrees/a\u0000HEAD 03aa4fbc1d8b945eea233e9826329da4a305bb1e\u0000branch refs/heads/a\u0000\u0000' +
	'worktree /r/q8/.worktrees/d\u0000HEAD 03aa4fbc1d8b945eea233e9826329da4a305bb1e\u0000detached\u0000\u0000' +
	'worktree /r/q8/.worktrees/l\u0000HEAD 03aa4fbc1d8b945eea233e9826329da4a305bb1e\u0000branch refs/heads/l\u0000locked held\nby test\u0000\u0000' +
	'worktree /r/q8/.worktrees/o\u0000HEAD 03aa4fbc1d8b945eea233e9826329da4a305bb1e\u0000branch refs/heads/other\u0000\u0000' +
	'worktree /r/q8/.worktrees/p\u0000HEAD 03aa4fbc1d8b945eea233e9826329da4a305bb1e\u0000branch refs/heads/p\u0000prunable gitdir file points to non-existent location\u0000\u0000';

/** Records as git writes them under `-z`: attributes NUL-ended, then a NUL. */
function listing(...records: readonly (readonly string[])[]) {
	return records
		.map((record) => `${record.map((line) => `${line}${NUL}`).join('')}${NUL}`)
		.join('');
}

describe('readRegisteredWorktree', () => {
	describe('zero', () => {
		it('an empty listing → none registered', () => {
			expect(readRegisteredWorktree('', TOP, 'x')).toEqual(NONE);
		});

		it('only the shared tree → none registered', () => {
			expect(readRegisteredWorktree(listing(MAIN), TOP, 'x')).toEqual(NONE);
		});
	});

	describe('one', () => {
		it('the agent worktree on its branch → registered, its full ref, unlocked', () => {
			expect(readRegisteredWorktree(listing(MAIN, AGENT_X), TOP, 'x')).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});
	});

	describe('many', () => {
		it('the match among other records, wherever it stands', () => {
			const other = [
				`worktree ${TOP}/.worktrees/y`,
				`HEAD ${SHA}`,
				'branch refs/heads/y',
				'locked',
			];
			expect(
				readRegisteredWorktree(listing(MAIN, other, AGENT_X), TOP, 'x'),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});

		it.each([
			['a longer name', `${TOP}/.worktrees/xy`],
			['a path below it', `${TOP}/.worktrees/x/y`],
			["another top level's .worktrees/", '/Users/h/other/.worktrees/x'],
			['the top level itself, less its .worktrees/', `${TOP}/x`],
			['another case', `${TOP}/.worktrees/X`],
		])('%s never matches x → none registered', (_label, path) => {
			const record = [`worktree ${path}`, `HEAD ${SHA}`, 'branch refs/heads/x'];
			expect(readRegisteredWorktree(listing(MAIN, record), TOP, 'x')).toEqual(
				NONE,
			);
		});

		it('two records at the path → the first is read', () => {
			const second = [
				`worktree ${TOP}/.worktrees/x`,
				`HEAD ${SHA}`,
				'branch refs/heads/other',
				'locked',
			];
			expect(
				readRegisteredWorktree(listing(AGENT_X, second), TOP, 'x'),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});
	});

	describe('boundaries', () => {
		it('a detached worktree → registered, no ref', () => {
			const detached = [
				`worktree ${TOP}/.worktrees/x`,
				`HEAD ${SHA}`,
				'detached',
			];
			expect(readRegisteredWorktree(listing(detached), TOP, 'x')).toEqual({
				isRegistered: true,
				worktreeBranchRef: null,
				lockReason: null,
			});
		});

		it('locked with no reason → locked', () => {
			expect(
				readRegisteredWorktree(listing([...AGENT_X, 'locked']), TOP, 'x'),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: '',
			});
		});

		it('locked with a reason holding a line break → locked', () => {
			expect(
				readRegisteredWorktree(
					listing([...AGENT_X, 'locked held\nby test']),
					TOP,
					'x',
				),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: 'held\nby test',
			});
		});

		it('an attribute that only starts with locked → unlocked', () => {
			expect(
				readRegisteredWorktree(listing([...AGENT_X, 'lockedx']), TOP, 'x'),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});

		// the lock attribute read: the first of two, and one followed by a bare space
		it('two lock attributes → the first one’s reason', () => {
			expect(
				readRegisteredWorktree(
					listing([...AGENT_X, 'locked first', 'locked second']),
					TOP,
					'x',
				),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: 'first',
			});
		});

		it('locked followed by one space → an empty reason', () => {
			expect(
				readRegisteredWorktree(listing([...AGENT_X, 'locked ']), TOP, 'x'),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: '',
			});
		});

		it('prunable, its folder gone → still registered, unlocked', () => {
			expect(
				readRegisteredWorktree(
					listing([
						...AGENT_X,
						'prunable gitdir file points to non-existent location',
					]),
					TOP,
					'x',
				),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});

		it('a top level holding a line break → its record matches whole', () => {
			const top = '/Users/h/re\npo';
			const record = [
				`worktree ${top}/.worktrees/x`,
				`HEAD ${SHA}`,
				'branch refs/heads/x',
			];
			expect(readRegisteredWorktree(listing(record), top, 'x')).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});

		it('a path whose line break would split it under a newline reader → no false match', () => {
			const record = [
				`worktree ${TOP}/.worktrees/x\nworktree ${TOP}/.worktrees/y`,
				`HEAD ${SHA}`,
				'branch refs/heads/y',
			];
			expect(readRegisteredWorktree(listing(record), TOP, 'x')).toEqual(NONE);
		});

		it('a padded attribute is not trimmed → no match, no ref', () => {
			const padded = [
				`worktree ${TOP}/.worktrees/x `,
				`HEAD ${SHA}`,
				'branch refs/heads/x',
			];
			expect(readRegisteredWorktree(listing(padded), TOP, 'x')).toEqual(NONE);
		});

		it('a last attribute with no NUL after it → still the record’s: locked', () => {
			const unterminated = `worktree ${TOP}/.worktrees/x${NUL}HEAD ${SHA}${NUL}locked`;
			expect(readRegisteredWorktree(unterminated, TOP, 'x')).toEqual({
				isRegistered: true,
				worktreeBranchRef: null,
				lockReason: '',
			});
		});

		it('a last attribute with no NUL after it → still the record’s: branch', () => {
			const unterminated = `worktree ${TOP}/.worktrees/x${NUL}HEAD ${SHA}${NUL}branch refs/heads/x`;
			expect(readRegisteredWorktree(unterminated, TOP, 'x')).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});

		it('a ref is kept exactly, a trailing \\r included', () => {
			expect(
				readRegisteredWorktree(
					listing([
						`worktree ${TOP}/.worktrees/x`,
						`HEAD ${SHA}`,
						'branch refs/heads/x\r',
					]),
					TOP,
					'x',
				),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x\r',
				lockReason: null,
			});
		});
	});

	describe('interfaces — git 2.50.1 listing, measured', () => {
		it.each([
			[
				'a',
				{
					isRegistered: true,
					worktreeBranchRef: 'refs/heads/a',
					lockReason: null,
				},
			],
			['d', { isRegistered: true, worktreeBranchRef: null, lockReason: null }],
			[
				'l',
				{
					isRegistered: true,
					worktreeBranchRef: 'refs/heads/l',
					lockReason: 'held\nby test',
				},
			],
			[
				'o',
				{
					isRegistered: true,
					worktreeBranchRef: 'refs/heads/other',
					lockReason: null,
				},
			],
			[
				'p',
				{
					isRegistered: true,
					worktreeBranchRef: 'refs/heads/p',
					lockReason: null,
				},
			],
			['q', NONE],
		])('.worktrees/%s', (branch, expected) => {
			expect(readRegisteredWorktree(Q8_LISTING, '/r/q8', branch)).toEqual(
				expected,
			);
		});

		it('the record’s first branch attribute is its ref', () => {
			expect(
				readRegisteredWorktree(
					listing([...AGENT_X, 'branch refs/heads/later']),
					TOP,
					'x',
				),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});
	});

	describe('exceptions — what is ignored', () => {
		it('attributes before the first record → ignored', () => {
			const stray = `branch refs/heads/stray${NUL}locked${NUL}`;
			expect(
				readRegisteredWorktree(`${stray}${listing(AGENT_X)}`, TOP, 'x'),
			).toEqual({
				isRegistered: true,
				worktreeBranchRef: 'refs/heads/x',
				lockReason: null,
			});
		});

		it("the next record's attributes never belong to the match", () => {
			const next = [
				`worktree ${TOP}/.worktrees/y`,
				`HEAD ${SHA}`,
				'branch refs/heads/y',
				'locked',
			];
			const detached = [
				`worktree ${TOP}/.worktrees/x`,
				`HEAD ${SHA}`,
				'detached',
			];
			expect(readRegisteredWorktree(listing(detached, next), TOP, 'x')).toEqual(
				{ isRegistered: true, worktreeBranchRef: null, lockReason: null },
			);
		});
	});
});
