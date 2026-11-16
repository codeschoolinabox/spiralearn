import { describe, expect, it } from 'vitest';
import judgeMergeState from '../judge-merge-state.mjs';

describe('judgeMergeState', () => {
	describe('before the steps', () => {
		describe('ready', () => {
			it('a branch with its base inside and a clean worktree → ready', () => {
				expect(judgeMergeState(facts({}))).toEqual({
					kind: 'ready',
					tips: { branchRef: 'refs/heads/feat', headSha: HEAD, baseSha: BASE },
				});
			});
		});

		describe('ready tips', () => {
			it('ready → the facts own tips, whatever they are', () => {
				expect(
					judgeMergeState(
						facts({
							branchRef: "refs/heads/x';touch${IFS}p;'$(id)",
							headSha: OTHER,
							baseSha: HEAD,
						}),
					),
				).toEqual({
					kind: 'ready',
					tips: {
						branchRef: "refs/heads/x';touch${IFS}p;'$(id)",
						headSha: OTHER,
						baseSha: HEAD,
					},
				});
			});
		});

		describe('one refusal each', () => {
			it('detached → refused, detached', () => {
				expect(kinds(judgeMergeState(facts({ branchRef: null })))).toEqual([
					'detached',
				]);
			});

			it('HEAD on the base → refused, head-is-base', () => {
				expect(
					kinds(judgeMergeState(facts({ branchRef: 'refs/heads/main' }))),
				).toEqual(['head-is-base']);
			});

			it('no branch named the base → refused, base-not-branch', () => {
				expect(
					kinds(
						judgeMergeState(
							facts({ baseSha: null, isInside: null, isMerged: null }),
						),
					),
				).toEqual(['base-not-branch']);
			});

			it('each side with commits the other lacks → refused, not-inside', () => {
				expect(
					kinds(judgeMergeState(facts({ isInside: false, isMerged: false }))),
				).toEqual(['not-inside']);
			});

			it('HEAD behind the base → refused, merged', () => {
				expect(
					kinds(judgeMergeState(facts({ isInside: false, isMerged: true }))),
				).toEqual(['merged']);
			});

			it('HEAD on the base tip → refused, merged, never not-inside', () => {
				expect(
					kinds(
						judgeMergeState(
							facts({ baseSha: HEAD, isInside: true, isMerged: true }),
						),
					),
				).toEqual(['merged']);
			});

			it('an uncommitted path → refused, unclean', () => {
				expect(
					kinds(judgeMergeState(facts({ uncleanPaths: ['a.txt'] }))),
				).toEqual(['unclean']);
			});
		});

		describe('the refused judgement', () => {
			it('a refusal → the judgement is refused', () => {
				expect(judgeMergeState(facts({ branchRef: null })).kind).toBe(
					'refused',
				);
			});
		});

		describe('every refusal that applies, in the fixed order', () => {
			it('detached, no base and unclean → all three, in order', () => {
				expect(
					kinds(
						judgeMergeState(
							facts({
								branchRef: null,
								baseSha: null,
								isInside: null,
								isMerged: null,
								uncleanPaths: ['a.txt'],
							}),
						),
					),
				).toEqual(['detached', 'base-not-branch', 'unclean']);
			});

			it('detached and not inside → both, in order', () => {
				expect(
					kinds(
						judgeMergeState(
							facts({ branchRef: null, isInside: false, isMerged: false }),
						),
					),
				).toEqual(['detached', 'not-inside']);
			});

			it('merged and unclean → both, in order', () => {
				expect(
					kinds(
						judgeMergeState(
							facts({ isInside: false, isMerged: true, uncleanPaths: ['x'] }),
						),
					),
				).toEqual(['merged', 'unclean']);
			});

			it('HEAD on the base with an unclean tree → head-is-base alone', () => {
				expect(
					kinds(
						judgeMergeState(
							facts({
								branchRef: 'refs/heads/main',
								baseSha: HEAD,
								isInside: true,
								isMerged: true,
								uncleanPaths: ['a.txt'],
							}),
						),
					),
				).toEqual(['head-is-base']);
			});
		});

		describe('boundaries', () => {
			it('a branch named like the base under a prefix is not the base', () => {
				expect(
					judgeMergeState(facts({ branchRef: 'refs/heads/team/main' })),
				).toMatchObject({ kind: 'ready' });
			});

			it('a branch whose name starts with the base is not the base', () => {
				expect(
					judgeMergeState(facts({ branchRef: 'refs/heads/mainline' })),
				).toMatchObject({ kind: 'ready' });
			});
		});

		describe('failure and fix', () => {
			it('detached → its failure', () => {
				expect(first(judgeMergeState(facts({ branchRef: null }))).failure).toBe(
					'HEAD is on no branch',
				);
			});

			it('head-is-base → its failure, naming the base', () => {
				expect(
					first(
						judgeMergeState(
							facts({ base: 'team/x', branchRef: 'refs/heads/team/x' }),
						),
					).failure,
				).toBe('HEAD is on the base, team/x, itself');
			});

			it('base-not-branch → its failure, naming the base', () => {
				expect(
					first(
						judgeMergeState(
							facts({
								base: 'main~1',
								baseSha: null,
								isInside: null,
								isMerged: null,
							}),
						),
					).failure,
				).toBe('no local branch is named main~1');
			});

			it('base-not-branch → its fix', () => {
				expect(
					first(
						judgeMergeState(
							facts({ baseSha: null, isInside: null, isMerged: null }),
						),
					).fix,
				).toBe(
					'name a local branch exactly as `git branch --list` prints it, less its marker: no `~`, `^`, `:`, `@{`, glob, tag or remote-tracking name',
				);
			});

			it('not-inside → its failure, naming the base', () => {
				expect(
					first(
						judgeMergeState(
							facts({ base: 'dev', isInside: false, isMerged: false }),
						),
					).failure,
				).toBe('the base, dev, has commits the branch lacks');
			});

			it('not-inside → its fix: bring the base in with a merge, through the hooks', () => {
				expect(
					first(judgeMergeState(facts({ isInside: false, isMerged: false })))
						.fix,
				).toBe(
					'bring the base into the branch with a merge of the base, through the hooks — a merge too, under the same policy — then run the check again',
				);
			});

			it('merged → its failure, naming the base', () => {
				expect(
					first(
						judgeMergeState(
							facts({ base: 'release', isInside: false, isMerged: true }),
						),
					).failure,
				).toBe(
					'the branch adds nothing to the base, release: HEAD is on its tip or behind',
				);
			});

			it('merged → its fix, which deletes nothing', () => {
				expect(
					first(judgeMergeState(facts({ isInside: false, isMerged: true })))
						.fix,
				).toBe(
					"nothing to merge; commit the branch's work first if it has any",
				);
			});

			it('unclean → its failure, naming every path in order', () => {
				expect(
					first(judgeMergeState(facts({ uncleanPaths: ['b.txt', 'a b.txt'] })))
						.failure,
				).toBe('uncommitted: b.txt, a b.txt');
			});

			it('unclean → its fix', () => {
				expect(
					first(judgeMergeState(facts({ uncleanPaths: ['a.txt'] }))).fix,
				).toBe(
					'commit each path through the hooks, or ask the human about any path to discard, then run the check again',
				);
			});

			it('detached → its fix', () => {
				expect(first(judgeMergeState(facts({ branchRef: null }))).fix).toBe(
					"run the check from the merging branch's own worktree, with HEAD on that branch",
				);
			});

			it('head-is-base → its fix', () => {
				expect(
					first(judgeMergeState(facts({ branchRef: 'refs/heads/main' }))).fix,
				).toBe(
					"run the check from the merging branch's own worktree, naming the branch it merges into",
				);
			});
		});
	});

	describe('before the steps — the provenance refusal', () => {
		const FLAGS = [
			{ path: 'src/a/README.md', line: 3, kind: 'dated-ruling', text: 'x' },
			{ path: 'src/a/README.md', line: 9, kind: 'measured-tag', text: 'y' },
			{ path: 'scripts/b.mjs', line: 1, kind: 'stale-status', text: 'z' },
		];

		it.skip('one flag → refused, provenance, naming it', () => {
			expect(judgeMergeState(facts({ flags: FLAGS.slice(0, 1) }))).toEqual({
				kind: 'refused',
				refusals: [
					{
						kind: 'provenance',
						failure:
							'task references in files the branch changes: src/a/README.md:3 (dated-ruling: x)',
						fix: "remove each as DEV.md § No task references in module docs or code gives — the reason stays, the who, the when and the task go — commit, then run the check again; npm run check:provenance lists every file's",
					},
				],
			});
		});

		it.skip('many flags → one refusal, each named in the order given', () => {
			expect(first(judgeMergeState(facts({ flags: FLAGS }))).failure).toBe(
				'task references in files the branch changes: src/a/README.md:3 (dated-ruling: x), src/a/README.md:9 (measured-tag: y), scripts/b.mjs:1 (stale-status: z)',
			);
		});

		it.skip('after unclean, last of the refusals before the steps', () => {
			expect(
				kinds(
					judgeMergeState(
						facts({ branchRef: null, uncleanPaths: ['a'], flags: FLAGS }),
					),
				),
			).toEqual(['detached', 'unclean', 'provenance']);
		});

		// WHY these two can never be red first: they guard against an
		// implementation that does too much, and pass against today's judge.
		it.skip('head-is-base still stands alone', () => {
			expect(
				kinds(
					judgeMergeState(
						facts({ branchRef: 'refs/heads/main', flags: FLAGS }),
					),
				),
			).toEqual(['head-is-base']);
		});

		it.skip('not judged at the re-inspection', () => {
			expect(judgeMergeState(facts({ flags: FLAGS }), EXPECTED).kind).toBe(
				'ready',
			);
		});
	});

	describe('at the re-inspection', () => {
		it('nothing moved and a clean worktree → ready, with the expected tips', () => {
			expect(judgeMergeState(facts({}), EXPECTED)).toEqual({
				kind: 'ready',
				tips: EXPECTED,
			});
		});

		it('HEAD moved → refused, moved', () => {
			expect(
				kinds(judgeMergeState(facts({ headSha: OTHER }), EXPECTED)),
			).toEqual(['moved']);
		});

		it('the base tip moved → refused, moved', () => {
			expect(
				kinds(judgeMergeState(facts({ baseSha: OTHER }), EXPECTED)),
			).toEqual(['moved']);
		});

		it('the branch switched → refused, moved', () => {
			expect(
				kinds(
					judgeMergeState(facts({ branchRef: 'refs/heads/other' }), EXPECTED),
				),
			).toEqual(['moved']);
		});

		it('HEAD now detached → moved only, never detached', () => {
			expect(
				kinds(judgeMergeState(facts({ branchRef: null }), EXPECTED)),
			).toEqual(['moved']);
		});

		it('the base gone → moved only, never base-not-branch', () => {
			expect(
				kinds(
					judgeMergeState(
						facts({ baseSha: null, isInside: null, isMerged: null }),
						EXPECTED,
					),
				),
			).toEqual(['moved']);
		});

		it('a file left behind → refused, unclean', () => {
			expect(
				kinds(judgeMergeState(facts({ uncleanPaths: ['out.txt'] }), EXPECTED)),
			).toEqual(['unclean']);
		});

		it('moved and a file left behind → both, in order', () => {
			expect(
				kinds(
					judgeMergeState(
						facts({ headSha: OTHER, uncleanPaths: ['out.txt'] }),
						EXPECTED,
					),
				),
			).toEqual(['moved', 'unclean']);
		});

		it('every tip moved → one refusal naming branch, HEAD and base in order', () => {
			expect(
				first(
					judgeMergeState(
						facts({
							branchRef: 'refs/heads/other',
							headSha: OTHER,
							baseSha: OTHER,
						}),
						EXPECTED,
					),
				).failure,
			).toBe('moved during the merge steps: branch, HEAD, base');
		});

		it('only the base tip moved → names base alone', () => {
			expect(
				first(judgeMergeState(facts({ baseSha: OTHER }), EXPECTED)).failure,
			).toBe('moved during the merge steps: base');
		});

		it('moved → its fix', () => {
			expect(
				first(judgeMergeState(facts({ headSha: OTHER }), EXPECTED)).fix,
			).toBe('run the check again: the merge must take the tips it judged');
		});

		it('not inside at the re-inspection, tips unchanged → ready: only moved and unclean are judged', () => {
			expect(
				judgeMergeState(facts({ isInside: false, isMerged: false }), EXPECTED),
			).toMatchObject({ kind: 'ready' });
		});
	});
});

const HEAD = '1111111111111111111111111111111111111111';
const BASE = '2222222222222222222222222222222222222222';
const OTHER = '3333333333333333333333333333333333333333';
const EXPECTED = { branchRef: 'refs/heads/feat', headSha: HEAD, baseSha: BASE };

function facts(overrides: Record<string, unknown>) {
	return {
		base: 'main',
		branchRef: 'refs/heads/feat',
		headSha: HEAD,
		baseSha: BASE,
		isInside: true,
		isMerged: false,
		uncleanPaths: [],
		flags: [],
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
