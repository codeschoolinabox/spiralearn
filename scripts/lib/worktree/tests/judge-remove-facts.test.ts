import { describe, expect, it } from 'vitest';
import judgeRemoveFacts from '../judge-remove-facts.mjs';
import MAKE_LOCK_REASON from '../make-lock-reason.mjs';

const TOP = '/Users/h/work/repo';

const BAD_NAME_FIX =
	'give a name `git check-ref-format --branch` prints back unchanged: no `..`, not ending in `.` or `.lock`';
const NOT_A_WORKTREE_FIX =
	"name the agent worktree by the branch the make command printed; the oracle's worktree line lists them";

const ORDER = [
	'bad-name',
	'nested',
	'detached',
	'not-a-worktree',
	'locked',
	'unclean',
	'not-merged',
];

describe('judgeRemoveFacts', () => {
	describe('zero — nothing refuses', () => {
		it('a clean, merged, registered agent worktree → ready, no notices', () => {
			expect(judgeRemoveFacts(facts({}))).toEqual({
				kind: 'ready',
				notices: [],
			});
		});

		it('a prunable worktree, its folder gone → ready, unclean skipped', () => {
			expect(
				judgeRemoveFacts(facts({ folderExists: false, uncleanPaths: [] })),
			).toEqual({ kind: 'ready', notices: [] });
		});
	});

	describe('one refusal each', () => {
		it.each([
			[
				'git does not accept the name → bad-name',
				{ isValidName: false },
				'bad-name',
			],
			[
				'the shared tree under .worktrees/ → nested',
				{ topLevel: `${TOP}/.worktrees/w` },
				'nested',
			],
			[
				'nothing registered → not-a-worktree',
				{ isRegistered: false, worktreeBranchRef: null, folderExists: false },
				'not-a-worktree',
			],
			[
				'registered but detached → not-a-worktree',
				{ worktreeBranchRef: null },
				'not-a-worktree',
			],
			[
				'registered on another branch → not-a-worktree',
				{ worktreeBranchRef: 'refs/heads/other' },
				'not-a-worktree',
			],
			['locked → locked', { lockReason: '' }, 'locked'],
			['an untracked path → unclean', { uncleanPaths: ['new.txt'] }, 'unclean'],
			[
				'commits the base lacks → not-merged',
				{ isMerged: false },
				'not-merged',
			],
			[
				'merged could not be read → not-merged',
				{ isMerged: null },
				'not-merged',
			],
		])('%s', (_name, overrides, kind) => {
			expect(kinds(judgeRemoveFacts(facts(overrides)))).toEqual([kind]);
		});

		it('HEAD on no branch → detached, and merged cannot be read', () => {
			expect(
				kinds(judgeRemoveFacts(facts({ baseRef: null, isMerged: null }))),
			).toEqual(['detached', 'not-merged']);
		});
	});

	describe('many — every refusal that applies, in order', () => {
		it('all seven at once → all seven, in the fixed order', () => {
			expect(
				kinds(
					judgeRemoveFacts(
						facts({
							isValidName: false,
							topLevel: '/a/.worktrees/b',
							baseRef: null,
							worktreeBranchRef: 'refs/heads/other',
							lockReason: '',
							uncleanPaths: ['a'],
							isMerged: null,
						}),
					),
				),
			).toEqual(ORDER);
		});

		it('not registered and unmerged → both', () => {
			expect(
				kinds(
					judgeRemoveFacts(
						facts({
							isRegistered: false,
							worktreeBranchRef: null,
							folderExists: false,
							isMerged: false,
						}),
					),
				),
			).toEqual(['not-a-worktree', 'not-merged']);
		});

		it('locked and unclean → both, locked first', () => {
			expect(
				kinds(judgeRemoveFacts(facts({ lockReason: '', uncleanPaths: ['x'] }))),
			).toEqual(['locked', 'unclean']);
		});
	});

	describe('boundaries', () => {
		it.each([
			['the branch as a short name', 'spike'],
			['a remote-tracking ref of the same name', 'refs/remotes/origin/spike'],
			['the ref with a trailing slash', 'refs/heads/spike/'],
			['the ref in capitals', 'refs/heads/SPIKE'],
			['a tag of the same name', 'refs/tags/spike'],
		])('the worktree on %s → not-a-worktree', (_name, worktreeBranchRef) => {
			expect(kinds(judgeRemoveFacts(facts({ worktreeBranchRef })))).toEqual([
				'not-a-worktree',
			]);
		});

		it('the worktree on exactly refs/heads/<branch> → no not-a-worktree refusal', () => {
			expect(
				judgeRemoveFacts(
					facts({ branch: 'w.2', worktreeBranchRef: 'refs/heads/w.2' }),
				),
			).toEqual({ kind: 'ready', notices: [] });
		});

		it('an empty list of unclean paths → no unclean refusal', () => {
			expect(judgeRemoveFacts(facts({ uncleanPaths: [] }))).toEqual({
				kind: 'ready',
				notices: [],
			});
		});

		it.each([
			[
				'a checkout at ~/.worktrees/repo',
				'/Users/h/.worktrees/repo',
				['nested'],
			],
			['a sibling named .worktrees-old', '/x/.worktrees-old/a', undefined],
			[
				'the top level is the .worktrees folder itself',
				'/x/.worktrees',
				undefined,
			],
			['a folder that only ends in .worktrees', '/x/a.worktrees/b', undefined],
		])('%s', (_name, topLevel, expected) => {
			expect(kinds(judgeRemoveFacts(facts({ topLevel })))).toEqual(expected);
		});
	});

	describe('interfaces — each refusal text, exactly', () => {
		it('bad-name names the branch', () => {
			expect(
				first(
					judgeRemoveFacts(
						facts({
							branch: 'x.',
							isValidName: false,
							worktreeBranchRef: 'refs/heads/x.',
						}),
					),
				),
			).toEqual({
				kind: 'bad-name',
				failure: 'git does not accept x. as a branch name',
				fix: BAD_NAME_FIX,
			});
		});

		it('nested names the top level', () => {
			expect(
				first(judgeRemoveFacts(facts({ topLevel: '/q/.worktrees/z' }))),
			).toEqual({
				kind: 'nested',
				failure:
					'the shared tree, /q/.worktrees/z, is itself under a .worktrees/ folder',
				fix: "run the command from the human's working checkout, never from an agent worktree",
			});
		});

		it('detached', () => {
			expect(
				first(judgeRemoveFacts(facts({ baseRef: null, isMerged: null }))),
			).toEqual({
				kind: 'detached',
				failure: 'HEAD is on no branch in the shared tree',
				fix: 'run the command from a shared tree whose HEAD is on the branch the agent worktree merged into',
			});
		});

		it('not-a-worktree, none registered', () => {
			expect(
				first(
					judgeRemoveFacts(
						facts({
							branch: 'gone',
							isRegistered: false,
							worktreeBranchRef: null,
							folderExists: false,
						}),
					),
				),
			).toEqual({
				kind: 'not-a-worktree',
				failure: 'no worktree is registered at .worktrees/gone',
				fix: NOT_A_WORKTREE_FIX,
			});
		});

		it('not-a-worktree, registered on another branch', () => {
			expect(
				first(
					judgeRemoveFacts(
						facts({ branch: 'mine', worktreeBranchRef: 'refs/heads/theirs' }),
					),
				),
			).toEqual({
				kind: 'not-a-worktree',
				failure: 'the worktree at .worktrees/mine is not on the branch mine',
				fix: NOT_A_WORKTREE_FIX,
			});
		});

		it('not-a-worktree, registered and detached', () => {
			expect(
				first(
					judgeRemoveFacts(facts({ branch: 'mine', worktreeBranchRef: null })),
				),
			).toEqual({
				kind: 'not-a-worktree',
				failure: 'the worktree at .worktrees/mine is not on the branch mine',
				fix: NOT_A_WORKTREE_FIX,
			});
		});

		it('locked names the path in its fix', () => {
			expect(
				first(judgeRemoveFacts(facts({ branch: 'L-1', lockReason: '' }))),
			).toEqual({
				kind: 'locked',
				failure: 'git has the worktree at .worktrees/L-1 locked',
				fix: 'ask the human: `git worktree unlock .worktrees/L-1` lifts the lock, then run the command again',
			});
		});

		it('unclean names each path, joined by a comma', () => {
			expect(
				first(
					judgeRemoveFacts(
						facts({ branch: 'u', uncleanPaths: ['a.txt', 'dir/b c.md', 'z'] }),
					),
				),
			).toEqual({
				kind: 'unclean',
				failure: 'uncommitted in .worktrees/u: a.txt, dir/b c.md, z',
				fix: 'commit each path through the hooks, or ask the human about any path to discard, then run the command again',
			});
		});

		it('not-merged, commits the base lacks, names the branch and the base', () => {
			expect(
				first(
					judgeRemoveFacts(
						facts({
							branch: 'feat',
							baseRef: 'refs/heads/governance-restructure',
							isMerged: false,
						}),
					),
				),
			).toEqual({
				kind: 'not-merged',
				failure:
					'the branch feat has commits the base, refs/heads/governance-restructure, lacks',
				fix: 'merge the branch into the base first, under AGENTS.md § Git Policy, then run the command again',
			});
		});

		it('not-merged, could not be read', () => {
			expect(
				first(judgeRemoveFacts(facts({ branch: 'feat', isMerged: null }))),
			).toEqual({
				kind: 'not-merged',
				failure:
					'whether the branch feat is merged into the base could not be read',
				fix: 'run the command again from the shared tree, with HEAD on the base and the branch holding a commit',
			});
		});
	});

	describe('interfaces — inputs', () => {
		it('leaves its argument unchanged', () => {
			const input = facts({ uncleanPaths: ['a'], lockReason: '' });
			const before = structuredClone(input);
			judgeRemoveFacts(input);
			expect(input).toEqual(before);
		});
	});

	describe('simple scenarios', () => {
		it('a merged agent worktree left with a scratch file → unclean only, naming it', () => {
			expect(
				judgeRemoveFacts(
					facts({
						branch: 'topic-5',
						worktreeBranchRef: 'refs/heads/topic-5',
						uncleanPaths: ['notes.md'],
					}),
				),
			).toEqual({
				kind: 'refused',
				refusals: [
					{
						kind: 'unclean',
						failure: 'uncommitted in .worktrees/topic-5: notes.md',
						fix: 'commit each path through the hooks, or ask the human about any path to discard, then run the command again',
					},
				],
			});
		});
	});
});

// S2 slice (make lock): the worker unskips this block
describe.skip('judgeRemoveFacts — the make lock', () => {
	it('the make lock → ready: the remove entry lifts it', () => {
		expect(judgeRemoveFacts(facts({ lockReason: MAKE_LOCK_REASON }))).toEqual({
			kind: 'ready',
			notices: [],
		});
	});

	it('the make lock, its folder gone → ready', () => {
		expect(
			judgeRemoveFacts(
				facts({ lockReason: MAKE_LOCK_REASON, folderExists: false }),
			),
		).toEqual({ kind: 'ready', notices: [] });
	});

	it('the make lock beside an unclean path → unclean alone', () => {
		expect(
			kinds(
				judgeRemoveFacts(
					facts({ lockReason: MAKE_LOCK_REASON, uncleanPaths: ['x'] }),
				),
			),
		).toEqual(['unclean']);
	});

	it.each([
		['no reason', ''],
		['a line break and more after it', `${MAKE_LOCK_REASON}\nheld`],
		['a space after it', `${MAKE_LOCK_REASON} `],
		['a prefix of it', MAKE_LOCK_REASON.slice(0, -1)],
		['it with more after it', `${MAKE_LOCK_REASON}-x`],
		['a case change', MAKE_LOCK_REASON.toUpperCase()],
		['the human’s own reason', 'held by the human'],
	])('%s → locked', (_label, lockReason) => {
		expect(kinds(judgeRemoveFacts(facts({ lockReason })))).toEqual(['locked']);
	});
});

function facts(overrides: Record<string, unknown>) {
	const branch = (overrides.branch as string | undefined) ?? 'spike';
	return {
		branch,
		isValidName: true,
		topLevel: TOP,
		baseRef: 'refs/heads/main',
		isRegistered: true,
		worktreeBranchRef: `refs/heads/${branch}`,
		lockReason: null,
		folderExists: true,
		uncleanPaths: [],
		isMerged: true,
		...overrides,
	};
}

function kinds(judgement: { kind: string; refusals?: { kind: string }[] }) {
	return judgement.refusals?.map((refusal) => refusal.kind);
}

function first(judgement: {
	kind: string;
	refusals?: { kind: string; failure: string; fix: string }[];
}) {
	return judgement.refusals?.[0] ?? { kind: '', failure: '', fix: '' };
}
