import { describe, expect, it } from 'vitest';
import renderWorktreeLines from '../render-worktree-lines.mjs';

const TOP = '/Users/h/repo';
const SHA = '1111111111111111111111111111111111111111';
const NUL = '\u0000';
const RIGHT_TO_LEFT_OVERRIDE = String.fromCodePoint(0x202e);

const TOP_COMMAND = 'git rev-parse --show-toplevel';
const HEAD_COMMAND = 'git symbolic-ref -q HEAD';
const LIST_COMMAND = 'git worktree list --porcelain -z';
const MERGED_COMMAND = 'git branch --merged HEAD --format=%(refname)';
const NOT_A_REPOSITORY =
	'fatal: not a git repository (or any of the parent directories): .git';

const MAIN = [
	'worktree /Users/h/main',
	`HEAD ${SHA}`,
	'branch refs/heads/main',
];
const SHARED = [`worktree ${TOP}`, `HEAD ${SHA}`, 'branch refs/heads/gr'];
const AGENT_A = [
	`worktree ${TOP}/.worktrees/a`,
	`HEAD ${SHA}`,
	'branch refs/heads/a',
];
const AGENT_B = [
	`worktree ${TOP}/.worktrees/b`,
	`HEAD ${SHA}`,
	'branch refs/heads/b',
];

type GitRun = { status: number | null; stdout: string; stderr: string };
type WorktreeRuns = {
	topLevel: GitRun;
	head: GitRun;
	list: GitRun;
	merged: GitRun;
};

function listing(...records: readonly (readonly string[])[]) {
	return records.map((record) => `${record.join(NUL)}${NUL}${NUL}`).join('');
}

function answered(stdout: string): GitRun {
	return { status: 0, stdout, stderr: '' };
}

function failed(status: number | null, stderr: string): GitRun {
	return { status, stdout: '', stderr };
}

function runs(overrides: Partial<WorktreeRuns> = {}): WorktreeRuns {
	return {
		topLevel: answered(`${TOP}\n`),
		head: answered('refs/heads/gr\n'),
		list: answered(listing(MAIN, SHARED)),
		merged: answered('refs/heads/gr\n'),
		...overrides,
	};
}

describe.skip('renderWorktreeLines', () => {
	describe('zero', () => {
		it('all four answered, nothing listed or merged → none and none', () => {
			expect(
				renderWorktreeLines(runs({ list: answered(''), merged: answered('') })),
			).toEqual({ worktrees: 'none', mergedBranches: 'none' });
		});

		it("only the main and shared trees, HEAD's own branch merged → none and none", () => {
			expect(renderWorktreeLines(runs())).toEqual({
				worktrees: 'none',
				mergedBranches: 'none',
			});
		});
	});

	describe('one', () => {
		it('one agent worktree → its line', () => {
			expect(
				renderWorktreeLines(
					runs({ list: answered(listing(MAIN, SHARED, AGENT_A)) }),
				),
			).toEqual({ worktrees: '.worktrees/a on a', mergedBranches: 'none' });
		});

		it('one merged branch no worktree holds → its name', () => {
			expect(
				renderWorktreeLines(
					runs({ merged: answered('refs/heads/gr\nrefs/heads/merged-x\n') }),
				),
			).toEqual({ worktrees: 'none', mergedBranches: 'merged-x' });
		});
	});

	describe('many', () => {
		it('two agent worktrees → their lines joined at a raw line feed', () => {
			const { worktrees } = renderWorktreeLines(
				runs({ list: answered(listing(SHARED, AGENT_A, AGENT_B)) }),
			);
			expect(worktrees.split('\n')).toEqual([
				'.worktrees/a on a',
				'.worktrees/b on b',
			]);
		});

		it('two merged branches → their names joined at a raw line feed', () => {
			const { mergedBranches } = renderWorktreeLines(
				runs({
					merged: answered(
						'refs/heads/gr\nrefs/heads/merged-x\nrefs/heads/merged-y\n',
					),
				}),
			);
			expect(mergedBranches.split('\n')).toEqual(['merged-x', 'merged-y']);
		});
	});

	describe('boundaries', () => {
		it("head exits 1 → HEAD is on no branch, git's detached line never read", () => {
			expect(
				renderWorktreeLines(
					runs({
						head: { status: 1, stdout: '', stderr: '' },
						merged: answered('(HEAD detached at 0f1266a)\nrefs/heads/main\n'),
					}),
				),
			).toEqual({ worktrees: 'none', mergedBranches: 'HEAD is on no branch' });
		});

		it('head exits 2 → its call failed', () => {
			expect(
				renderWorktreeLines(runs({ head: failed(2, 'fatal: b') }))
					.mergedBranches,
			).toBe(`FAILED TO RUN: ${HEAD_COMMAND} exited 2: fatal: b`);
		});

		it.each([
			[
				'topLevel',
				{ topLevel: failed(1, 'fatal: a') },
				`FAILED TO RUN: ${TOP_COMMAND} exited 1: fatal: a`,
				'none',
			],
			[
				'list',
				{ list: failed(1, 'fatal: c') },
				`FAILED TO RUN: ${LIST_COMMAND} exited 1: fatal: c`,
				`FAILED TO RUN: ${LIST_COMMAND} exited 1: fatal: c`,
			],
			[
				'merged',
				{ merged: failed(1, 'error: d') },
				'none',
				`FAILED TO RUN: ${MERGED_COMMAND} exited 1: error: d`,
			],
		])(
			'%s exits 1 → its call failed (1 answers for head only)',
			(_call, overrides, worktrees, mergedBranches) => {
				expect(renderWorktreeLines(runs(overrides))).toEqual({
					worktrees,
					mergedBranches,
				});
			},
		);

		it('a stderr of two lines → its first line only', () => {
			expect(
				renderWorktreeLines(
					runs({ list: failed(128, 'fatal: one\nhint: two\n') }),
				).worktrees,
			).toBe(`FAILED TO RUN: ${LIST_COMMAND} exited 128: fatal: one`);
		});

		it('an empty stderr → the status alone, no colon', () => {
			expect(
				renderWorktreeLines(runs({ list: failed(128, '') })).worktrees,
			).toBe(`FAILED TO RUN: ${LIST_COMMAND} exited 128`);
		});

		it('a stderr that opens with a line feed → its empty first line, after the colon', () => {
			expect(
				renderWorktreeLines(runs({ list: failed(128, '\nfatal: y') }))
					.worktrees,
			).toBe(`FAILED TO RUN: ${LIST_COMMAND} exited 128: `);
		});

		it('a null status → no status', () => {
			expect(
				renderWorktreeLines(
					runs({ list: failed(null, 'spawn failed (ENOENT)') }),
				).worktrees,
			).toBe(
				`FAILED TO RUN: ${LIST_COMMAND} exited no status: spawn failed (ENOENT)`,
			);
		});
	});

	describe('interfaces', () => {
		it("the listing exits 128 → both values name the call, never the condenser's own text", () => {
			const failure = `FAILED TO RUN: ${LIST_COMMAND} exited 128: ${NOT_A_REPOSITORY}`;
			expect(
				renderWorktreeLines(
					runs({ list: failed(128, `${NOT_A_REPOSITORY}\n`) }),
				),
			).toEqual({ worktrees: failure, mergedBranches: failure });
		});

		it("a foreign merged line at exit 0 → the condenser's text, never a failed call", () => {
			const { mergedBranches } = renderWorktreeLines(
				runs({
					merged: answered('(HEAD detached at 0f1266a)\nrefs/heads/gr\n'),
				}),
			);
			expect(mergedBranches).toBe(
				`${MERGED_COMMAND} printed (HEAD detached at 0f1266a), not a local branch`,
			);
		});
	});

	describe('exceptions', () => {
		it.each([
			[
				'topLevel',
				{ topLevel: failed(128, 'fatal: a') },
				`FAILED TO RUN: ${TOP_COMMAND} exited 128: fatal: a`,
				'merged-x',
			],
			[
				'head',
				{ head: failed(128, 'fatal: b') },
				'.worktrees/a on a',
				`FAILED TO RUN: ${HEAD_COMMAND} exited 128: fatal: b`,
			],
			[
				'list',
				{ list: failed(128, 'fatal: c') },
				`FAILED TO RUN: ${LIST_COMMAND} exited 128: fatal: c`,
				`FAILED TO RUN: ${LIST_COMMAND} exited 128: fatal: c`,
			],
			[
				'merged',
				{ merged: failed(129, 'error: d') },
				'.worktrees/a on a',
				`FAILED TO RUN: ${MERGED_COMMAND} exited 129: error: d`,
			],
		])(
			'%s fails alone → only the values resting on it fail',
			(_call, overrides, worktrees, mergedBranches) => {
				expect(
					renderWorktreeLines(
						runs({
							list: answered(listing(SHARED, AGENT_A)),
							merged: answered('refs/heads/gr\nrefs/heads/merged-x\n'),
							...overrides,
						}),
					),
				).toEqual({ worktrees, mergedBranches });
			},
		);

		it('all four fail → each value names the calls it rests on, in order', () => {
			expect(
				renderWorktreeLines({
					topLevel: failed(128, 'fatal: a'),
					head: failed(128, 'fatal: b'),
					list: failed(128, 'fatal: c'),
					merged: failed(129, 'error: d'),
				}),
			).toEqual({
				worktrees: `FAILED TO RUN: ${TOP_COMMAND} exited 128: fatal: a; ${LIST_COMMAND} exited 128: fatal: c`,
				mergedBranches: `FAILED TO RUN: ${HEAD_COMMAND} exited 128: fatal: b; ${LIST_COMMAND} exited 128: fatal: c; ${MERGED_COMMAND} exited 129: error: d`,
			});
		});
	});

	describe('simple scenarios — escaping', () => {
		it('a worktree path holding a line feed → escaped inside its item', () => {
			expect(
				renderWorktreeLines(
					runs({
						list: answered(
							listing(SHARED, [
								`worktree ${TOP}/.worktrees/a\nb`,
								`HEAD ${SHA}`,
								'branch refs/heads/a',
							]),
						),
					}),
				).worktrees,
			).toBe('.worktrees/a\\u{a}b on a');
		});

		it('a merged branch holding a right-to-left override → escaped', () => {
			expect(
				renderWorktreeLines(
					runs({
						merged: answered(
							`refs/heads/gr\nrefs/heads/x${RIGHT_TO_LEFT_OVERRIDE}y\n`,
						),
					}),
				).mergedBranches,
			).toBe('x\\u{202e}y');
		});

		it('a stderr holding an escape character → escaped in both values', () => {
			const failure = `FAILED TO RUN: ${LIST_COMMAND} exited 128: fatal: \\u{1b}[31mred`;
			expect(
				renderWorktreeLines(
					runs({ list: failed(128, 'fatal: \u001b[31mred\n') }),
				),
			).toEqual({ worktrees: failure, mergedBranches: failure });
		});

		it('a foreign merged line holding a control character → escaped', () => {
			expect(
				renderWorktreeLines(
					runs({ merged: answered('refs/heads/gr\n\u0007bell\n') }),
				).mergedBranches,
			).toBe(`${MERGED_COMMAND} printed \\u{7}bell, not a local branch`);
		});
	});
});
