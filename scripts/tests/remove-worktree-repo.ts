import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect } from 'vitest';

import MAKE_LOCK_REASON from '../lib/worktree/make-lock-reason.mjs';

import { runGit, type RunResult, type TempRepo } from './temp-repo.js';
import {
	createSharedTree,
	readCalls,
	runWorktreeEntry,
	shimPath,
	snapshot,
	subcommandOf,
} from './worktree-repo.js';

// WHY a module of its own: the remove command's process tests share these
// builders across the remove-worktree-*.test.ts files, split so vitest runs
// them in parallel files. `repos` is each test file's own registry — module
// state is per file under vitest's per-file isolation — emptied by that file's
// afterEach.

// Each case runs the entry once and git a dozen times; a loaded machine needs
// headroom.
export const TIMEOUT = 30_000;

export const RIGHT_TO_LEFT_OVERRIDE = String.fromCodePoint(0x202e);

export const repos: TempRepo[] = [];

export function sharedTree(folderName?: string): TempRepo {
	const repo = createSharedTree(folderName);
	repos.push(repo);
	return repo;
}

export function remove(
	repo: TempRepo,
	args: string[],
	cwd = repo.worktree,
	extraEnv: Record<string, string> = {},
): RunResult {
	// WHY LC_ALL=C: a git built with gettext translates its messages, and one
	// row expects git's own English line.
	return runWorktreeEntry(repo, 'remove-worktree.mjs', args, cwd, {
		PATH: shimPath(repo),
		LC_ALL: 'C',
		...extraEnv,
	});
}

/**
 * An environment whose `PATH` finds a `git` that runs `line` first, then the
 * recording shim.
 */
export function gitShim(repo: TempRepo, line: string): Record<string, string> {
	const bin = path.join(repo.root, 'fake-bin');
	mkdirSync(bin);
	writeFileSync(
		path.join(bin, 'git'),
		['#!/bin/sh', line, `exec '${repo.root}/shims/git' "$@"`, ''].join('\n'),
		{ mode: 0o755 },
	);
	return { PATH: `${bin}${path.delimiter}${shimPath(repo)}` };
}

/** Runs the command, expects exit 3 with exactly these refusals, in order, and nothing changed. */
export function expectRefused(
	repo: TempRepo,
	args: string[],
	kinds: string[],
	cwd = repo.worktree,
): RunResult {
	const before = snapshot(repo);
	const result = remove(repo, args, cwd);
	expect(result.status).toBe(3);
	expect(refusalKinds(result.stdout)).toEqual(kinds);
	expect(snapshot(repo)).toBe(before);
	return result;
}

export function refusalKinds(stdout: string): string[] {
	return [
		...stdout.matchAll(/^remove-worktree: refused \(([a-z-]+)\): /gm),
	].map((match) => match[1]);
}

/** Locks the agent worktree `branch` with the make lock's reason. */
export function makeLock(repo: TempRepo, branch: string): void {
	runGit(repo, [
		'worktree',
		'lock',
		'--reason',
		MAKE_LOCK_REASON,
		`.worktrees/${branch}`,
	]);
}

export function gitCalls(repo: TempRepo) {
	return readCalls(repo).filter((call) => call.command === 'git');
}

export function subcommands(repo: TempRepo) {
	return gitCalls(repo).map((call) => subcommandOf(call.argv));
}

export function listing(repo: TempRepo): string {
	return runGit(repo, ['worktree', 'list', '--porcelain', '-z']).stdout;
}

export function revParse(repo: TempRepo, revision: string): string {
	return runGit(repo, ['rev-parse', '--verify', revision]).stdout.trim();
}

/** The snapshot's refs and every path not under `.worktrees/x`. */
export function outsideTheWorktree(repo: TempRepo) {
	const { refs, paths } = JSON.parse(snapshot(repo)) as {
		refs: string;
		paths: string[];
	};
	const worktree = path.join(repo.worktree, '.worktrees', 'x');
	return {
		refs,
		paths: paths.filter((entry) => !entry.split(' ')[1].startsWith(worktree)),
	};
}
