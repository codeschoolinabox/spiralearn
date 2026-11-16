import { describe, expect, it } from 'vitest';
import judgeMakeFacts from '../judge-make-facts.mjs';

const TIP = '1111111111111111111111111111111111111111';
const TOP = '/Users/h/work/repo';

const NOTICE =
	"notice: the shared tree's .claude/settings.local.json lacks the governance exclude, so a session launched there that reads under .worktrees/ also loads this worktree's CLAUDE.md and AGENTS.md; the line is the human's to add (scripts/README.md § Agent worktrees, governance exclude)";

const HOOKS_MISSING =
	"notice: git hooks will not run in this worktree: core.hooksPath, .husky/_, names no folder in the shared tree to copy; the human's install there makes it (scripts/README.md § Agent worktrees, hooks copy)";

const ORDER = [
	'bad-name',
	'nested',
	'detached',
	'not-ignored',
	'branch-exists',
	'path-exists',
	'no-install',
];

describe('judgeMakeFacts', () => {
	describe('zero — nothing refuses', () => {
		it('facts with the exclude → ready, no notices', () => {
			expect(judgeMakeFacts(facts({}))).toEqual({
				kind: 'ready',
				notices: [],
			});
		});

		it('an empty shared install → still ready', () => {
			expect(judgeMakeFacts(facts({ baseModuleEntries: [] }))).toEqual({
				kind: 'ready',
				notices: [],
			});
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
				'HEAD on no branch → detached',
				{ baseRef: null, baseSha: null },
				'detached',
			],
			['no ignore rule → not-ignored', { ignoreSource: null }, 'not-ignored'],
			[
				'the rule in .git/info/exclude → not-ignored',
				{ ignoreSource: '.git/info/exclude' },
				'not-ignored',
			],
			[
				'the rule in a global excludes file → not-ignored',
				{ ignoreSource: '/Users/h/.config/git/ignore' },
				'not-ignored',
			],
			[
				'the rule in a nested .gitignore → not-ignored',
				{ ignoreSource: '.worktrees/.gitignore' },
				'not-ignored',
			],
			[
				'the branch exists → branch-exists',
				{ branchExists: true },
				'branch-exists',
			],
			['the path exists → path-exists', { pathExists: true }, 'path-exists'],
			[
				'no shared install → no-install',
				{ baseModuleEntries: null },
				'no-install',
			],
		])('%s', (_name, overrides, kind) => {
			expect(kinds(judgeMakeFacts(facts(overrides)))).toEqual([kind]);
		});
	});

	describe('many — every refusal that applies, in order', () => {
		it('all seven at once → all seven, in the fixed order', () => {
			expect(
				kinds(
					judgeMakeFacts(
						facts({
							isValidName: false,
							topLevel: '/a/.worktrees/b',
							baseRef: null,
							baseSha: null,
							ignoreSource: null,
							branchExists: true,
							pathExists: true,
							baseModuleEntries: null,
						}),
					),
				),
			).toEqual(ORDER);
		});

		it('the last and the first → bad-name before no-install', () => {
			expect(
				kinds(
					judgeMakeFacts(
						facts({ isValidName: false, baseModuleEntries: null }),
					),
				),
			).toEqual(['bad-name', 'no-install']);
		});

		it('branch and path both exist → both, branch first', () => {
			expect(
				kinds(judgeMakeFacts(facts({ branchExists: true, pathExists: true }))),
			).toEqual(['branch-exists', 'path-exists']);
		});

		it('a refusal beside a missing exclude → refused, with no notice', () => {
			expect(
				judgeMakeFacts(facts({ pathExists: true, hasExclude: false })),
			).not.toHaveProperty('notices');
		});
	});

	describe('boundaries', () => {
		it('a .gitignore source exactly → no not-ignored refusal', () => {
			expect(judgeMakeFacts(facts({ ignoreSource: '.gitignore' }))).toEqual({
				kind: 'ready',
				notices: [],
			});
		});

		it.each([['./.gitignore'], ['.gitignore '], ['.GITIGNORE'], ['']])(
			'the source %j → not-ignored',
			(ignoreSource) => {
				expect(kinds(judgeMakeFacts(facts({ ignoreSource })))).toEqual([
					'not-ignored',
				]);
			},
		);

		it.each([
			['a checkout at ~/.worktrees/repo', '/Users/h/.worktrees/repo'],
			['a folder named .worktrees deep down', '/x/.worktrees/a/b/c'],
		])('%s → nested', (_name, topLevel) => {
			expect(kinds(judgeMakeFacts(facts({ topLevel })))).toEqual(['nested']);
		});

		it.each([
			['a sibling named .worktrees-old', '/x/.worktrees-old/a'],
			['a folder ending in .worktrees', '/x/my.worktrees/a'],
			['the top level is the .worktrees folder itself', '/x/.worktrees'],
			['the root', '/'],
		])('%s → not nested', (_name, topLevel) => {
			expect(judgeMakeFacts(facts({ topLevel }))).toEqual({
				kind: 'ready',
				notices: [],
			});
		});
	});

	describe('interfaces — the notice', () => {
		it('the exclude missing → ready with exactly the one notice', () => {
			expect(judgeMakeFacts(facts({ hasExclude: false }))).toEqual({
				kind: 'ready',
				notices: [NOTICE],
			});
		});

		it.skip('a relative hooks path with no folder → ready with the missing notice', () => {
			expect(
				judgeMakeFacts(facts({ hooksPath: '.husky/_', baseHookEntries: null })),
			).toEqual({ kind: 'ready', notices: [HOOKS_MISSING] });
		});

		it.skip('both apply → the exclude notice first, then the hooks notice', () => {
			expect(
				judgeMakeFacts(
					facts({
						hasExclude: false,
						hooksPath: '.husky/_',
						baseHookEntries: null,
					}),
				),
			).toEqual({ kind: 'ready', notices: [NOTICE, HOOKS_MISSING] });
		});

		it.skip('a hooks copy owed and possible → no notice', () => {
			expect(
				judgeMakeFacts(
					facts({ hooksPath: '.husky/_', baseHookEntries: ['h'] }),
				),
			).toEqual({ kind: 'ready', notices: [] });
		});

		it.skip('a refusal carries no hooks notice', () => {
			const judgement = judgeMakeFacts(
				facts({
					isValidName: false,
					hooksPath: '.husky/_',
					baseHookEntries: null,
				}),
			);
			expect(judgement).not.toHaveProperty('notices');
		});
	});

	describe('interfaces — the refused judgement', () => {
		it('a refusal → kind refused, holding its refusals and no notices', () => {
			const judgement = judgeMakeFacts(facts({ branchExists: true }));
			expect(judgement).toEqual({
				kind: 'refused',
				refusals: [expect.objectContaining({ kind: 'branch-exists' })],
			});
		});
	});

	describe('interfaces — each refusal text, exactly', () => {
		it('bad-name names the branch', () => {
			expect(
				first(judgeMakeFacts(facts({ branch: 'a..b', isValidName: false }))),
			).toEqual({
				kind: 'bad-name',
				failure: 'git does not accept a..b as a branch name',
				fix: 'give a name `git check-ref-format --branch` prints back unchanged: no `..`, not ending in `.` or `.lock`',
			});
		});

		it('nested names the top level', () => {
			expect(
				first(judgeMakeFacts(facts({ topLevel: '/r/.worktrees/w' }))),
			).toEqual({
				kind: 'nested',
				failure:
					'the shared tree, /r/.worktrees/w, is itself under a .worktrees/ folder',
				fix: "run the command from the human's working checkout, never from an agent worktree",
			});
		});

		it('detached', () => {
			expect(
				first(judgeMakeFacts(facts({ baseRef: null, baseSha: null }))),
			).toEqual({
				kind: 'detached',
				failure: 'HEAD is on no branch in the shared tree',
				fix: 'run the command from a shared tree whose HEAD is on the branch the agent worktree starts from',
			});
		});

		it('not-ignored names the branch', () => {
			expect(
				first(judgeMakeFacts(facts({ branch: 'w-2', ignoreSource: null }))),
			).toEqual({
				kind: 'not-ignored',
				failure:
					"no rule in the shared tree's .gitignore ignores .worktrees/w-2",
				fix: "put `/.worktrees/` in the shared tree's committed .gitignore; a rule in .git/info/exclude or a global excludes file does not count",
			});
		});

		it('branch-exists names the branch', () => {
			expect(
				first(judgeMakeFacts(facts({ branch: 'Spike_3', branchExists: true }))),
			).toEqual({
				kind: 'branch-exists',
				failure: 'a branch named Spike_3 exists',
				fix: 'choose another branch name: an existing branch is never reused',
			});
		});

		it('path-exists names the path', () => {
			expect(
				first(judgeMakeFacts(facts({ branch: 'x.y', pathExists: true }))),
			).toEqual({
				kind: 'path-exists',
				failure: '.worktrees/x.y exists',
				fix: 'choose another branch name, or ask the human about the folder that is there',
			});
		});

		it('no-install', () => {
			expect(first(judgeMakeFacts(facts({ baseModuleEntries: null })))).toEqual(
				{
					kind: 'no-install',
					failure: 'the shared tree has no node_modules/',
					fix: 'ask the human to install in the shared tree: these commands never install',
				},
			);
		});
	});

	describe('interfaces — inputs', () => {
		it('leaves its argument unchanged', () => {
			const input = facts({ hasExclude: false, baseModuleEntries: ['a'] });
			const before = structuredClone(input);
			judgeMakeFacts(input);
			expect(input).toEqual(before);
		});

		it('does not judge the name itself: a name git accepts, however odd, is no refusal', () => {
			expect(judgeMakeFacts(facts({ branch: 'HEAD' }))).toEqual({
				kind: 'ready',
				notices: [],
			});
		});
	});

	describe('simple scenarios', () => {
		it('a fresh worktree in a shared tree with no exclude yet → ready with the notice', () => {
			expect(
				judgeMakeFacts(
					facts({
						branch: 'topic-5',
						topLevel: '/Users/h/repo-restructure',
						baseRef: 'refs/heads/governance-restructure',
						hasExclude: false,
					}),
				),
			).toEqual({ kind: 'ready', notices: [NOTICE] });
		});
	});
});

function facts(overrides: Record<string, unknown>) {
	return {
		branch: 'spike',
		isValidName: true,
		topLevel: TOP,
		baseRef: 'refs/heads/main',
		baseSha: TIP,
		ignoreSource: '.gitignore',
		branchExists: false,
		pathExists: false,
		baseModuleEntries: ['.bin', 'vitest'],
		hasExclude: true,
		hooksPath: null,
		baseHookEntries: null,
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
