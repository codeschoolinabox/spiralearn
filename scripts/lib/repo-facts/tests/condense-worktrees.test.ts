import { describe, expect, it } from 'vitest';
import condenseWorktrees from '../condense-worktrees.mjs';

const TOP = '/Users/h/repo';
const SHA = '1111111111111111111111111111111111111111';
const NUL = '\u0000';

const MAIN = [
	'worktree /Users/h/main',
	`HEAD ${SHA}`,
	'branch refs/heads/main',
];
const SHARED = [`worktree ${TOP}`, `HEAD ${SHA}`, 'branch refs/heads/gr'];
const AGENT = [
	`worktree ${TOP}/.worktrees/topic-a`,
	`HEAD ${SHA}`,
	'branch refs/heads/topic-a',
];
const DETACHED = [
	`worktree ${TOP}/.worktrees/spike`,
	`HEAD ${SHA}`,
	'detached',
];
const PRUNABLE = [
	`worktree ${TOP}/.worktrees/gone`,
	`HEAD ${SHA}`,
	'branch refs/heads/gone',
	'prunable gitdir file points to non-existent location',
];
const LOCKED = [
	`worktree ${TOP}/.worktrees/held`,
	`HEAD ${SHA}`,
	'branch refs/heads/held',
	'locked on a removable disk',
];

const LIST_FAILED = 'git worktree list --porcelain -z exited 128';
const MERGED_FAILED = 'git branch --merged HEAD --format=%(refname) exited 129';

describe.skip('condenseWorktrees', () => {
	describe('zero', () => {
		it('only the main and shared trees → no worktrees, no merged branches', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(MAIN, SHARED),
						mergedBranches: 'refs/heads/main\nrefs/heads/gr\n',
					}),
				),
			).toEqual({ worktrees: [], mergedBranches: [] });
		});

		it('empty outputs, both exit 0 → two empty lists', () => {
			expect(
				condenseWorktrees(input({ worktreeList: '', mergedBranches: '' })),
			).toEqual({ worktrees: [], mergedBranches: [] });
		});
	});

	describe('one', () => {
		it('one agent worktree → its path and branch', () => {
			expect(
				condenseWorktrees(input({ worktreeList: listing(MAIN, SHARED, AGENT) }))
					.worktrees,
			).toEqual(['.worktrees/topic-a on topic-a']);
		});

		it('one detached agent worktree → its path, detached', () => {
			expect(
				condenseWorktrees(input({ worktreeList: listing(SHARED, DETACHED) }))
					.worktrees,
			).toEqual(['.worktrees/spike detached']);
		});

		it('one prunable agent worktree → marked prunable', () => {
			expect(
				condenseWorktrees(input({ worktreeList: listing(SHARED, PRUNABLE) }))
					.worktrees,
			).toEqual(['.worktrees/gone on gone (prunable)']);
		});

		it('a bare prunable attribute counts too', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [...AGENT, 'prunable']),
					}),
				).worktrees,
			).toEqual(['.worktrees/topic-a on topic-a (prunable)']);
		});

		it('a locked agent worktree → listed, the lock not printed', () => {
			expect(
				condenseWorktrees(input({ worktreeList: listing(SHARED, LOCKED) }))
					.worktrees,
			).toEqual(['.worktrees/held on held']);
		});

		it('one merged branch no worktree holds → its short name', () => {
			expect(
				condenseWorktrees(
					input({ mergedBranches: 'refs/heads/gr\nrefs/heads/old\n' }),
				).mergedBranches,
			).toEqual(['old']);
		});
	});

	describe('many', () => {
		it('a full listing → each agent worktree in the listing order', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(MAIN, SHARED, AGENT, DETACHED, PRUNABLE),
					}),
				).worktrees,
			).toEqual([
				'.worktrees/topic-a on topic-a',
				'.worktrees/spike detached',
				'.worktrees/gone on gone (prunable)',
			]);
		});

		it("merged branches less HEAD's own and every branch a worktree holds, in git's order", () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(MAIN, SHARED, AGENT, PRUNABLE),
						mergedBranches: [
							'refs/heads/feature/api-merge',
							'refs/heads/gone',
							'refs/heads/gr',
							'refs/heads/main',
							'refs/heads/old',
							'refs/heads/topic-a',
							'',
						].join('\n'),
					}),
				).mergedBranches,
			).toEqual(['feature/api-merge', 'old']);
		});

		it('a nested worktree deeper under .worktrees/ → listed with its whole path', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${TOP}/.worktrees/a/.worktrees/b`,
							'branch refs/heads/b',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/a/.worktrees/b on b']);
		});
	});

	describe('boundaries — which records are kept', () => {
		it.each([
			['a sibling folder sharing the prefix', `${TOP}/.worktrees-old/x`],
			['the .worktrees folder itself', `${TOP}/.worktrees/`],
			['the .worktrees folder with no slash', `${TOP}/.worktrees`],
			["another checkout's .worktrees/", '/Users/h/other/.worktrees/x'],
			['a top level that only starts the same', `${TOP}2/.worktrees/x`],
		])('%s → not listed', (_name, path) => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${path}`,
							'branch refs/heads/x',
						]),
					}),
				).worktrees,
			).toEqual([]);
		});

		it('a top level ending in a slash → the same prefix', () => {
			expect(
				condenseWorktrees(
					input({ topLevel: `${TOP}/`, worktreeList: listing(SHARED, AGENT) }),
				).worktrees,
			).toEqual(['.worktrees/topic-a on topic-a']);
		});

		it('the root as the top level → /.worktrees/ is the prefix', () => {
			expect(
				condenseWorktrees(
					input({
						topLevel: '/',
						worktreeList: listing([
							'worktree /.worktrees/r',
							'branch refs/heads/r',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/r on r']);
		});
	});

	describe('boundaries — reading the listing', () => {
		it('no closing empty attribute → the last record still read', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: `${[...SHARED, '', ...AGENT].join(NUL)}${NUL}`,
					}),
				).worktrees,
			).toEqual(['.worktrees/topic-a on topic-a']);
		});

		it('attributes before the first worktree attribute → ignored', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: [
							'branch refs/heads/stray',
							'prunable',
							...SHARED,
						].join(NUL),
						mergedBranches: 'refs/heads/stray\n',
					}),
				),
			).toEqual({ worktrees: [], mergedBranches: ['stray'] });
		});

		it("a \\r at an attribute's end → kept in the path and in the branch", () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing([
							`worktree ${TOP}/.worktrees/x\r`,
							'branch refs/heads/x\r',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/x\r on x\r']);
		});

		it('a branch outside refs/heads/ → printed in full', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${TOP}/.worktrees/r`,
							'branch refs/remotes/origin/r',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/r on refs/remotes/origin/r']);
		});

		it('two branch attributes in a record → the first is its branch', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${TOP}/.worktrees/t`,
							'branch refs/heads/first',
							'branch refs/heads/second',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/t on first']);
		});

		it('an attribute merely holding prunable → not prunable', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							...AGENT,
							'unprunable',
							'prunablex',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/topic-a on topic-a']);
		});

		it('a bare record → printed detached', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${TOP}/.worktrees/b`,
							'bare',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/b detached']);
		});
	});

	describe('boundaries — the merged branches', () => {
		it("HEAD detached → detached, git's own detached line never read as foreign", () => {
			expect(
				condenseWorktrees(
					input({
						headRef: null,
						mergedBranches: '(HEAD detached at e7a61d8)\nrefs/heads/main\n',
					}),
				).mergedBranches,
			).toBe('detached');
		});

		it("HEAD's own branch left out where no worktree holds it", () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(MAIN, AGENT),
						mergedBranches: 'refs/heads/gr\nrefs/heads/old\n',
					}),
				).mergedBranches,
			).toEqual(['old']);
		});

		it('a merged line is not trimmed: a trailing space stays in the name', () => {
			expect(
				condenseWorktrees(input({ mergedBranches: 'refs/heads/a \n' }))
					.mergedBranches,
			).toEqual(['a ']);
		});

		it('a branch held by a worktree outside .worktrees/ → left out', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(MAIN, SHARED),
						mergedBranches: 'refs/heads/main\n',
					}),
				).mergedBranches,
			).toEqual([]);
		});

		it('a branch held by a prunable worktree → left out', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, PRUNABLE),
						mergedBranches: 'refs/heads/gone\n',
					}),
				).mergedBranches,
			).toEqual([]);
		});

		it('a line that is not a local branch → a failure value naming it', () => {
			expect(
				condenseWorktrees(
					input({ mergedBranches: 'refs/heads/old\nrefs/tags/v1\nzzz\n' }),
				).mergedBranches,
			).toEqual({
				failure:
					'git branch --merged HEAD --format=%(refname) printed refs/tags/v1, not a local branch',
			});
		});

		it('a line that is only refs/heads/ → a failure value', () => {
			expect(
				condenseWorktrees(input({ mergedBranches: 'refs/heads/\n' }))
					.mergedBranches,
			).toEqual({
				failure:
					'git branch --merged HEAD --format=%(refname) printed refs/heads/, not a local branch',
			});
		});

		it('a branch given twice → listed twice', () => {
			expect(
				condenseWorktrees(
					input({ mergedBranches: 'refs/heads/a\nrefs/heads/a\n' }),
				).mergedBranches,
			).toEqual(['a', 'a']);
		});
	});

	describe('exceptions — a git exit other than 0', () => {
		it('the listing failed → a failure value for both lines', () => {
			expect(condenseWorktrees(input({ worktreeListStatus: 128 }))).toEqual({
				worktrees: { failure: LIST_FAILED },
				mergedBranches: { failure: LIST_FAILED },
			});
		});

		it('the merged call failed → worktrees still listed, merged a failure', () => {
			expect(
				condenseWorktrees(
					input({ worktreeList: listing(SHARED, AGENT), mergedStatus: 129 }),
				),
			).toEqual({
				worktrees: ['.worktrees/topic-a on topic-a'],
				mergedBranches: { failure: MERGED_FAILED },
			});
		});

		it('both failed → both named in order, joined by a semicolon', () => {
			expect(
				condenseWorktrees(input({ worktreeListStatus: 128, mergedStatus: 129 }))
					.mergedBranches,
			).toEqual({ failure: `${LIST_FAILED}; ${MERGED_FAILED}` });
		});

		it('a failure outranks a detached HEAD', () => {
			expect(
				condenseWorktrees(input({ mergedStatus: 1, headRef: null }))
					.mergedBranches,
			).toEqual({
				failure: 'git branch --merged HEAD --format=%(refname) exited 1',
			});
		});

		it('a negative status → a failure value, as String writes it', () => {
			expect(
				condenseWorktrees(input({ worktreeListStatus: -1 })).worktrees,
			).toEqual({ failure: 'git worktree list --porcelain -z exited -1' });
		});
	});

	describe('interfaces — untrusted text', () => {
		it('a path holding a newline stays one path, its branch line part of it', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${TOP}/.worktrees/x\nbranch refs/heads/forged`,
							'branch refs/heads/x',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/x\nbranch refs/heads/forged on x']);
		});

		it('a worktree line inside an outside path → part of that path, no record of its own', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree /tmp/evil\nworktree ${TOP}/.worktrees/fake`,
							'branch refs/heads/fake',
						]),
						mergedBranches: 'refs/heads/gr\nrefs/heads/fake\n',
					}),
				),
			).toEqual({ worktrees: [], mergedBranches: [] });
		});

		it('a lock reason holding a newline → ignored whole, its prunable line with it', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${TOP}/.worktrees/held`,
							`HEAD ${SHA}`,
							'branch refs/heads/held',
							'locked moved\nprunable',
						]),
					}),
				).worktrees,
			).toEqual(['.worktrees/held on held']);
		});

		it('shell text in a branch → kept as given, for the caller to escape', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(SHARED, [
							`worktree ${TOP}/.worktrees/q`,
							"branch refs/heads/x';$(id)",
						]),
					}),
				).worktrees,
			).toEqual([".worktrees/q on x';$(id)"]);
		});

		it('leaves its argument unchanged', () => {
			const value = input({ worktreeList: listing(SHARED, AGENT) });
			const before = structuredClone(value);
			condenseWorktrees(value);
			expect(value).toEqual(before);
		});
	});

	describe('simple scenarios', () => {
		it('a session start with one agent worktree and one merged leftover', () => {
			expect(
				condenseWorktrees(
					input({
						worktreeList: listing(MAIN, SHARED, AGENT),
						mergedBranches:
							'refs/heads/gr\nrefs/heads/old-topic\nrefs/heads/topic-a\n',
					}),
				),
			).toEqual({
				worktrees: ['.worktrees/topic-a on topic-a'],
				mergedBranches: ['old-topic'],
			});
		});
	});
});

function listing(...records: string[][]) {
	return records.map((record) => `${record.join(NUL)}${NUL}${NUL}`).join('');
}

function input(overrides: Record<string, unknown>) {
	return {
		topLevel: TOP,
		worktreeList: listing(MAIN, SHARED),
		worktreeListStatus: 0,
		mergedBranches: 'refs/heads/gr\n',
		mergedStatus: 0,
		headRef: 'refs/heads/gr',
		...overrides,
	};
}
