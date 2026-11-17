/**
 * Throwaway git repositories for the git-hook checkers' integration tests
 * (scripts/README.md § Staged-format checker › Tests). Each repository lives
 * under the OS temp directory, its git isolated from every global and system
 * configuration and from any git environment the test run inherited, and its
 * hooks are shims that run the checkers' real entries. An untracked, empty
 * `.prettierrc.json` pins prettier to its defaults. Nothing here touches
 * this repository's index or working tree. For the pre-push hook's tests a
 * repository can gain a local bare remote, pushed to only inside its temp root
 * so no test ever reaches a real remote, and a recording hook that keeps what
 * git hands it and refuses every push, so nothing lands. For an entry's
 * could-not-run rows, a `PATH` can hold only a fake `git`, or nothing at all.
 */

import { spawnSync } from 'node:child_process';
import {
	chmodSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import path from 'node:path';

export type HookName = 'pre-commit' | 'pre-merge-commit' | 'pre-push';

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

/** What git handed the recording hook on its last run. */
export type Recording = {
	stdin: string;
	args: string[];
	cwd: string;
};

/**
 * A fresh repository on branch `main`, no commit yet, with the named git hooks
 * installed as shims over the checkers' real entries. Its objects are named
 * with SHA-1 unless `objectFormat` asks for SHA-256.
 */
export function createTempRepo(
	hookNames: HookName[],
	objectFormat: 'sha1' | 'sha256' = 'sha1',
): TempRepo {
	const root = mkdtempSync(path.join(tmpdir(), 'git-hook-checkers-'));
	const repo = {
		root,
		worktree: path.join(root, 'repo'),
		hooks: path.join(root, 'hooks'),
	};
	mkdirSync(repo.worktree);
	mkdirSync(repo.hooks);
	hookNames.forEach((hookName) => installHookShim(repo, hookName));
	runGit(repo, [
		'init',
		'--quiet',
		'--initial-branch=main',
		`--object-format=${objectFormat}`,
	]);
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

/**
 * Runs a checker entry directly, as a hook would, from the worktree, with
 * `input` on its stdin.
 */
export function runEntry(
	repo: TempRepo,
	entry: string,
	args: string[] = [],
	extraEnv: Record<string, string> = {},
	input = '',
): RunResult {
	const entryPath = path.join(scriptsDirectory(), entry);
	return run(repo, process.execPath, [entryPath, ...args], extraEnv, input);
}

/** A `PATH` holding only a `git` that runs `body`, under the temp root. */
export function fakeGit(repo: TempRepo, body: string): string {
	const bin = path.join(repo.root, 'fake-bin');
	mkdirSync(bin);
	writeFileSync(path.join(bin, 'git'), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
	return bin;
}

/** A `PATH` holding nothing, under the temp root: no git can be started. */
export function emptyBin(repo: TempRepo): string {
	const empty = path.join(repo.root, 'empty-bin');
	mkdirSync(empty);
	return empty;
}

/**
 * A bare clone of the repository under its temp root, added as its `origin`;
 * returns the bare repository's path. Call it after the first commit.
 */
export function createBareRemote(repo: TempRepo): string {
	const remote = path.join(repo.root, 'remote.git');
	runGit(repo, ['clone', '--bare', '--quiet', repo.worktree, remote]);
	runGit(repo, ['remote', 'add', 'origin', remote]);
	return remote;
}

/**
 * Replaces the named hook with one that keeps its stdin, arguments and working
 * directory and exits 1, so git aborts the push; returns a reader of the last
 * run's recording.
 */
export function installRecordingHook(
	repo: TempRepo,
	hookName: HookName,
): () => Recording {
	const record = path.join(repo.root, `${hookName}-recording`);
	mkdirSync(record, { recursive: true });
	const hook = [
		'#!/bin/sh',
		`cat > "${record}/stdin"`,
		`printf '%s\n' "$@" > "${record}/args"`,
		`pwd > "${record}/cwd"`,
		'exit 1',
		'',
	].join('\n');
	const hookPath = path.join(repo.hooks, hookName);
	writeFileSync(hookPath, hook);
	chmodSync(hookPath, 0o755);
	return () => ({
		stdin: readFileSync(path.join(record, 'stdin'), 'utf8'),
		args: readFileSync(path.join(record, 'args'), 'utf8')
			.split('\n')
			.filter((arg) => arg !== ''),
		cwd: readFileSync(path.join(record, 'cwd'), 'utf8').trim(),
	});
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
	input = '',
): RunResult {
	const result = spawnSync(command, args, {
		cwd: repo.worktree,
		env: { ...isolatedEnvironment(repo), ...extraEnv },
		encoding: 'utf8',
		input,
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
// deliberately or not at all, and so does `CI`, dropped defensively: a run
// under CI must not change what any case judges.
export function isolatedEnvironment(repo: TempRepo): NodeJS.ProcessEnv {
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
	const dropped = ['HUSKY', 'SKIP_GOVERNANCE_HOOKS', 'EDITOR', 'VISUAL', 'CI'];
	return !name.startsWith('GIT_') && !dropped.includes(name);
}

function scriptsDirectory(): string {
	return path.resolve(__dirname, '..');
}

const ENTRY_BY_HOOK: Record<HookName, string> = {
	'pre-commit': 'check-staged-format.mjs',
	'pre-merge-commit': 'check-staged-format.mjs',
	'pre-push': 'pre-push.mjs',
};
