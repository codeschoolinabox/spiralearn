import { appendFileSync, mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit } from './temp-repo.js';
import { addAgentWorktree } from './worktree-repo.js';
import {
	TIMEOUT,
	repos,
	sharedTree,
	sharedTreeWithoutInstall,
	make,
	expectRefused,
	gitCalls,
} from './make-worktree-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the make command against throwaway repositories', () => {
	describe('refused (exit 3), nothing changed', () => {
		it.each([
			['no argument', [], ['invocation']],
			['two arguments', ['x', 'y'], ['invocation']],
			['a name the parser refuses', ['-x'], ['bad-name']],
		])(
			'%s → refused before git is asked anything',
			(_label, args, kinds) => {
				const repo = sharedTree();
				expectRefused(repo, args, kinds);
				expect(gitCalls(repo)).toEqual([]);
			},
			TIMEOUT,
		);

		it(
			'a name git refuses (a..b) → bad-name',
			() => {
				expectRefused(sharedTree(), ['a..b'], ['bad-name']);
			},
			TIMEOUT,
		);

		it(
			'run from inside an agent worktree → nested',
			() => {
				const repo = sharedTree();
				const inside = addAgentWorktree(repo, 'y');
				expectRefused(repo, ['x'], ['nested'], inside);
			},
			TIMEOUT,
		);

		it(
			"the shared tree's HEAD detached → detached, and no tip read",
			() => {
				const repo = sharedTree();
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expectRefused(repo, ['x'], ['detached']);
				expect(
					gitCalls(repo).filter((call) => call.argv.includes('--verify')),
				).toEqual([]);
			},
			TIMEOUT,
		);

		it.each([
			['no rule ignores .worktrees/x', 'node_modules/\n', ''],
			['a rule only in .git/info/exclude', 'node_modules/\n', '/.worktrees/\n'],
			[
				'.worktrees/* then !.worktrees/x',
				'node_modules/\n.worktrees/*\n!.worktrees/x\n',
				'',
			],
		])(
			'%s → not-ignored',
			(_label, gitignore, exclude) => {
				const repo = sharedTree();
				writeFileSync(path.join(repo.worktree, '.gitignore'), gitignore);
				const info = path.join(repo.worktree, '.git', 'info');
				mkdirSync(info, { recursive: true });
				appendFileSync(path.join(info, 'exclude'), exclude);
				expectRefused(repo, ['x'], ['not-ignored']);
			},
			TIMEOUT,
		);

		it(
			'the only rule in .worktrees/.gitignore → not-ignored',
			() => {
				const repo = sharedTree();
				writeFileSync(
					path.join(repo.worktree, '.gitignore'),
					'node_modules/\n',
				);
				mkdirSync(path.join(repo.worktree, '.worktrees'));
				writeFileSync(
					path.join(repo.worktree, '.worktrees', '.gitignore'),
					'*\n',
				);
				expectRefused(repo, ['x'], ['not-ignored']);
			},
			TIMEOUT,
		);

		it(
			'a branch named x → branch-exists',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				expectRefused(repo, ['x'], ['branch-exists']);
			},
			TIMEOUT,
		);

		it(
			'a branch named x → exactly two lines on stdout, the failure and its fix, and nothing on stderr',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				const result = make(repo, ['x']);
				expect(result.stdout).toBe(
					'make-worktree: refused (branch-exists): a branch named x exists\n' +
						'make-worktree:   fix: choose another branch name: an existing branch is never reused\n',
				);
				expect(result.stderr).toBe('');
			},
			TIMEOUT,
		);

		it(
			'a stray folder at .worktrees/x → path-exists',
			() => {
				const repo = sharedTree();
				mkdirSync(path.join(repo.worktree, '.worktrees', 'x'), {
					recursive: true,
				});
				expectRefused(repo, ['x'], ['path-exists']);
			},
			TIMEOUT,
		);

		it(
			'run from a subfolder, a stray folder at <top>/.worktrees/x → path-exists',
			() => {
				const repo = sharedTree();
				const sub = path.join(repo.worktree, 'sub');
				mkdirSync(sub);
				mkdirSync(path.join(repo.worktree, '.worktrees', 'x'), {
					recursive: true,
				});
				expectRefused(repo, ['x'], ['path-exists'], sub);
			},
			TIMEOUT,
		);

		it(
			'a dangling link at .worktrees/x → path-exists',
			() => {
				const repo = sharedTree();
				mkdirSync(path.join(repo.worktree, '.worktrees'));
				symlinkSync(
					path.join(repo.root, 'missing'),
					path.join(repo.worktree, '.worktrees', 'x'),
				);
				expectRefused(repo, ['x'], ['path-exists']);
			},
			TIMEOUT,
		);

		it(
			'no node_modules/ in the shared tree → no-install',
			() => {
				expectRefused(sharedTreeWithoutInstall(), ['x'], ['no-install']);
			},
			TIMEOUT,
		);

		it(
			'detached, the branch and the path existing and no install at once → every refusal, in that order',
			() => {
				const repo = sharedTreeWithoutInstall();
				runGit(repo, ['branch', 'x']);
				mkdirSync(path.join(repo.worktree, '.worktrees', 'x'), {
					recursive: true,
				});
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expectRefused(
					repo,
					['x'],
					['detached', 'branch-exists', 'path-exists', 'no-install'],
				);
			},
			TIMEOUT,
		);
	});
});
