/**
 * Throwaway git repositories for the git-hook checkers' integration tests
 * (scripts/README.md § Staged-format checker › Tests). Each repository lives
 * under the OS temp directory, its git isolated from every global and system
 * configuration and from any git environment the test run inherited, and its
 * hooks are shims that run the checkers' real entries. An untracked, empty
 * `.prettierrc.json` pins prettier to its defaults. Nothing here touches
 * this repository's index or working tree.
 */

import { spawnSync } from 'node:child_process';
import {
	chmodSync,
	mkdirSync,
	mkdtempSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import path from 'node:path';

export type HookName = 'pre-commit' | 'pre-merge-commit' | 'commit-msg';

export type TempRepo = {
	root: string;
	worktree: string;
	hooks: string;
};

export type RunResult = {
	status: number | null;
	stdout: string;
	stderr: string;
};

/**
 * A fresh repository on branch `main`, no commit yet, with the named git hooks
 * installed as shims over the checkers' real entries.
 */
export function createTempRepo(hookNames: HookName[]): TempRepo {
	const root = mkdtempSync(path.join(tmpdir(), 'git-hook-checkers-'));
	const repo = {
		root,
		worktree: path.join(root, 'repo'),
		hooks: path.join(root, 'hooks'),
	};
	mkdirSync(repo.worktree);
	mkdirSync(repo.hooks);
	hookNames.forEach((hookName) => installHookShim(repo, hookName));
	runGit(repo, ['init', '--quiet', '--initial-branch=main']);
	runGit(repo, ['config', 'core.hooksPath', repo.hooks]);
	runGit(repo, ['config', 'commit.gpgsign', 'false']);
	runGit(repo, ['config', 'core.autocrlf', 'false']);
	writeWorktreeFile(repo, '.prettierrc.json', '{}\n');
	return repo;
}

export function removeTempRepo(repo: TempRepo): void {
	rmSync(repo.root, { recursive: true, force: true });
}

/** Runs git in the repository's worktree under the isolated environment. */
export function runGit(
	repo: TempRepo,
	args: string[],
	extraEnv: Record<string, string> = {},
): RunResult {
	return run(repo, 'git', args, extraEnv);
}

/** Runs a checker entry directly, as a hook would, from the worktree. */
export function runEntry(
	repo: TempRepo,
	entry: string,
	args: string[] = [],
	extraEnv: Record<string, string> = {},
): RunResult {
	const entryPath = path.join(scriptsDirectory(), entry);
	return run(repo, process.execPath, [entryPath, ...args], extraEnv);
}

export function writeWorktreeFile(
	repo: TempRepo,
	relativePath: string,
	content: string,
): void {
	const target = path.join(repo.worktree, relativePath);
	mkdirSync(path.dirname(target), { recursive: true });
	writeFileSync(target, content);
}

function installHookShim(repo: TempRepo, hookName: HookName): void {
	const entryPath = path.join(scriptsDirectory(), ENTRY_BY_HOOK[hookName]);
	const shim = `#!/bin/sh\nexec "${process.execPath}" "${entryPath}" "$@"\n`;
	const shimPath = path.join(repo.hooks, hookName);
	writeFileSync(shimPath, shim);
	chmodSync(shimPath, 0o755);
}

function run(
	repo: TempRepo,
	command: string,
	args: string[],
	extraEnv: Record<string, string>,
): RunResult {
	const result = spawnSync(command, args, {
		cwd: repo.worktree,
		env: { ...isolatedEnvironment(repo), ...extraEnv },
		encoding: 'utf8',
	});
	return {
		status: result.status,
		stdout: result.stdout,
		stderr: result.stderr,
	};
}

// WHY every GIT_* variable goes: a test run started from inside a git hook
// inherits GIT_DIR / GIT_INDEX_FILE / GIT_WORK_TREE, which would point the
// throwaway git at this repository; the config and pathspec variables would
// reshape its output. The two hook-control variables go so a case sets them
// deliberately or not at all.
function isolatedEnvironment(repo: TempRepo): NodeJS.ProcessEnv {
	const inherited = Object.fromEntries(
		Object.entries(process.env).filter(([name]) => isInheritable(name)),
	);
	return {
		...inherited,
		HOME: repo.root,
		GIT_CONFIG_GLOBAL: devNull,
		GIT_CONFIG_SYSTEM: devNull,
		GIT_CONFIG_NOSYSTEM: '1',
		GIT_CEILING_DIRECTORIES: repo.root,
		GIT_EDITOR: 'true',
		GIT_TERMINAL_PROMPT: '0',
		GIT_AUTHOR_NAME: 'test',
		GIT_AUTHOR_EMAIL: 'test@example.invalid',
		GIT_AUTHOR_DATE: '2026-01-01T00:00:00Z',
		GIT_COMMITTER_NAME: 'test',
		GIT_COMMITTER_EMAIL: 'test@example.invalid',
		GIT_COMMITTER_DATE: '2026-01-01T00:00:00Z',
	};
}

function isInheritable(name: string): boolean {
	const dropped = ['HUSKY', 'SKIP_GOVERNANCE_HOOKS', 'EDITOR', 'VISUAL'];
	return !name.startsWith('GIT_') && !dropped.includes(name);
}

function scriptsDirectory(): string {
	return path.resolve(__dirname, '..');
}

const ENTRY_BY_HOOK: Record<HookName, string> = {
	'pre-commit': 'check-staged-format.mjs',
	'pre-merge-commit': 'check-staged-format.mjs',
	'commit-msg': 'check-commit-message.mjs',
};
