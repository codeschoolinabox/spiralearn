import {
	chmodSync,
	existsSync,
	mkdirSync,
	readFileSync,
	statSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit, type TempRepo } from './temp-repo.js';
import { commitIn, runWorktreeEntry, shimPath } from './worktree-repo.js';
import { TIMEOUT, repos, sharedTree, make } from './make-worktree-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

// WHY a husky-shaped folder of our own: the runner is husky's shape — each
// stub sources `h`, which runs `<its folder>/../<hook name>` — so the test pins
// that the branch's own `.husky/<hook>` runs, without installing husky.
const RUNNER =
	'#!/bin/sh\nsh -e "$(dirname "$(dirname "$0")")/$(basename "$0")" "$@"\n';
const STUB = '#!/bin/sh\n. "$(dirname "$0")/h"\n';

/** A shared tree whose `core.hooksPath` is the relative `.husky/_`, as here. */
function huskyTree(): TempRepo {
	const repo = sharedTree();
	const log = hookLog(repo);
	const husky = path.join(repo.worktree, '.husky');
	const runner = path.join(husky, '_');
	mkdirSync(runner, { recursive: true });
	writeFileSync(path.join(runner, '.gitignore'), '*\n');
	writeExecutable(path.join(runner, 'h'), RUNNER);
	writeExecutable(path.join(runner, 'pre-commit'), STUB);
	writeExecutable(path.join(runner, 'pre-merge-commit'), STUB);
	for (const hook of ['pre-commit', 'pre-merge-commit']) {
		writeFileSync(
			path.join(husky, hook),
			`echo "${hook} $(git rev-parse --show-toplevel)" >> '${log}'\n`,
		);
	}
	runGit(repo, ['config', 'core.hooksPath', '.husky/_']);
	runGit(repo, ['add', '--', '.husky/pre-commit', '.husky/pre-merge-commit']);
	runGit(repo, ['commit', '--quiet', '-m', 'husky']);
	return repo;
}

function writeExecutable(file: string, text: string): void {
	writeFileSync(file, text);
	chmodSync(file, 0o755);
}

function hookLog(repo: TempRepo): string {
	return path.join(repo.root, 'hook-log');
}

function readHookLog(repo: TempRepo): string[] {
	const log = hookLog(repo);
	return existsSync(log) ? readFileSync(log, 'utf8').trim().split('\n') : [];
}

function worktreeOf(repo: TempRepo): string {
	return path.join(repo.worktree, '.worktrees', 'x');
}

describe('the make command copies a relative hooks path', () => {
	it(
		'copies each file of .husky/_ with its mode, and the worktree stays clean',
		() => {
			const repo = huskyTree();
			const result = make(repo, ['x']);
			expect(result.status).toBe(0);
			expect(result.stdout).not.toContain('git hooks will not run');
			const copy = path.join(worktreeOf(repo), '.husky', '_');
			for (const name of [
				'.gitignore',
				'h',
				'pre-commit',
				'pre-merge-commit',
			]) {
				const shared = path.join(repo.worktree, '.husky', '_', name);
				const copied = path.join(copy, name);
				expect(readFileSync(copied, 'utf8')).toBe(readFileSync(shared, 'utf8'));
				expect(statSync(copied).mode).toBe(statSync(shared).mode);
				expect(statSync(copied).isFile()).toBe(true);
			}
			expect(
				runGit(repo, [
					'-C',
					worktreeOf(repo),
					'status',
					'--porcelain',
					'--untracked-files=all',
				]).stdout,
			).toBe('');
		},
		TIMEOUT,
	);

	it(
		"a commit and a merge in the agent worktree run the branch's own hooks there",
		() => {
			const repo = huskyTree();
			expect(make(repo, ['x']).status).toBe(0);
			const worktree = worktreeOf(repo);
			const top = runGit(repo, [
				'-C',
				worktree,
				'rev-parse',
				'--show-toplevel',
			]).stdout.trim();
			commitIn(repo, worktree, 'w.txt', 'w\n');
			commitIn(repo, repo.worktree, 'm.txt', 'm\n');
			runGit(repo, [
				'-C',
				worktree,
				'merge',
				'--quiet',
				'--no-ff',
				'-m',
				'base',
				'main',
			]);
			expect(readHookLog(repo).filter((line) => line.endsWith(top))).toEqual([
				`pre-commit ${top}`,
				`pre-merge-commit ${top}`,
			]);
		},
		TIMEOUT,
	);

	it(
		'the remove command still removes a merged worktree holding the copy',
		() => {
			const repo = huskyTree();
			expect(make(repo, ['x']).status).toBe(0);
			expect(existsSync(path.join(worktreeOf(repo), '.husky', '_', 'h'))).toBe(
				true,
			);
			commitIn(repo, worktreeOf(repo), 'w.txt', 'w\n');
			runGit(repo, ['merge', '--quiet', '--no-ff', '-m', 'x', 'refs/heads/x']);
			const result = runWorktreeEntry(
				repo,
				'remove-worktree.mjs',
				['x'],
				repo.worktree,
				{ PATH: shimPath(repo), LC_ALL: 'C' },
			);
			expect(result.status).toBe(0);
			expect(existsSync(worktreeOf(repo))).toBe(false);
		},
		TIMEOUT,
	);

	it(
		'no .husky/_ in the shared tree → made, with the missing notice last',
		() => {
			const repo = huskyTree();
			runGit(repo, ['config', 'core.hooksPath', 'no-such-folder']);
			const result = make(repo, ['x']);
			expect(result.status).toBe(0);
			expect(result.stdout.trimEnd().split('\n').at(-1)).toBe(
				"make-worktree: notice: git hooks will not run in this worktree: core.hooksPath, no-such-folder, names no folder in the shared tree to copy; the human's install there makes it (scripts/README.md § Agent worktrees, hooks copy)",
			);
			expect(existsSync(path.join(worktreeOf(repo), 'no-such-folder'))).toBe(
				false,
			);
		},
		TIMEOUT,
	);

	it(
		'an absolute hooks path → nothing copied, no hooks notice',
		() => {
			const repo = sharedTree();
			const result = make(repo, ['x']);
			expect(result.status).toBe(0);
			expect(result.stdout).not.toContain('git hooks will not run');
			expect(existsSync(path.join(worktreeOf(repo), '.husky', '_'))).toBe(
				false,
			);
		},
		TIMEOUT,
	);

	it(
		'an unset hooks path → made, nothing copied, no hooks notice',
		() => {
			const repo = sharedTree();
			runGit(repo, ['config', '--unset', 'core.hooksPath']);
			const result = make(repo, ['x']);
			expect(result.status).toBe(0);
			expect(result.stdout).not.toContain('git hooks will not run');
			expect(existsSync(path.join(worktreeOf(repo), '.husky', '_'))).toBe(
				false,
			);
		},
		TIMEOUT,
	);

	it(
		'a relative hooks path naming a regular file → made, with the missing notice last',
		() => {
			const repo = huskyTree();
			runGit(repo, ['config', 'core.hooksPath', 'a.txt']);
			const result = make(repo, ['x']);
			expect(result.status).toBe(0);
			expect(result.stdout.trimEnd().split('\n').at(-1)).toBe(
				"make-worktree: notice: git hooks will not run in this worktree: core.hooksPath, a.txt, names no folder in the shared tree to copy; the human's install there makes it (scripts/README.md § Agent worktrees, hooks copy)",
			);
		},
		TIMEOUT,
	);

	it(
		'a relative hooks path naming a folder it cannot list → exit 2 on EACCES, nothing made',
		() => {
			const repo = huskyTree();
			const locked = path.join(repo.worktree, 'locked-hooks');
			mkdirSync(locked);
			runGit(repo, ['config', 'core.hooksPath', 'locked-hooks']);
			chmodSync(locked, 0o000);
			try {
				const result = make(repo, ['x']);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toMatch(/^make-worktree: could not run: EACCES/);
				expect(existsSync(worktreeOf(repo))).toBe(false);
			} finally {
				chmodSync(locked, 0o755);
			}
		},
		TIMEOUT,
	);

	it(
		'a link or a folder inside .husky/_ is not copied',
		() => {
			const repo = huskyTree();
			mkdirSync(path.join(repo.worktree, '.husky', '_', 'sub'));
			symlinkSync(
				path.join(repo.worktree, 'a.txt'),
				path.join(repo.worktree, '.husky', '_', 'ln'),
			);
			const result = make(repo, ['x']);
			expect(result.status).toBe(0);
			expect(
				existsSync(path.join(worktreeOf(repo), '.husky', '_', 'sub')),
			).toBe(false);
			expect(existsSync(path.join(worktreeOf(repo), '.husky', '_', 'ln'))).toBe(
				false,
			);
		},
		TIMEOUT,
	);

	it(
		'a branch that tracks a file of .husky/_ → exit 2 on the clash, the worktree left half-made',
		() => {
			const repo = huskyTree();
			runGit(repo, ['add', '-f', '--', '.husky/_/h']);
			runGit(repo, ['commit', '--quiet', '-m', 'track h']);
			const result = make(repo, ['x']);
			expect(result.status).toBe(2);
			expect(result.stderr).toMatch(/^make-worktree: could not run: .*EEXIST/);
			expect(existsSync(worktreeOf(repo))).toBe(true);
		},
		TIMEOUT,
	);
});
