import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { expect } from 'vitest';

import { runGit, type RunResult, type TempRepo } from './temp-repo.js';
import {
	addSharedInstall,
	createSharedTree,
	readCalls,
	runWorktreeEntry,
	shimPath,
	snapshot,
	subcommandOf,
} from './worktree-repo.js';

// WHY a module of its own: the make command's process tests share these
// builders across the make-worktree-*.test.ts files, split so vitest runs them
// in parallel files. `repos` is each test file's own registry — module state is
// per file under vitest's per-file isolation — emptied by that file's
// afterEach.

// Each case runs the entry once and git a dozen times; a loaded machine needs
// headroom.
export const TIMEOUT = 30_000;

export const RIGHT_TO_LEFT_OVERRIDE = String.fromCodePoint(0x202e);

export const NOTICE =
	"make-worktree: notice: the shared tree's .claude/settings.local.json lacks the governance exclude, so a session launched there that reads under .worktrees/ also loads this worktree's CLAUDE.md and AGENTS.md; the line is the human's to add (scripts/README.md § Agent worktrees, governance exclude)\n";

export const EXCLUDE = '{ "claudeMdExcludes": ["**/.worktrees/**"] }\n';

export const repos: TempRepo[] = [];

/** A shared tree with one commit and the shared install. */
export function sharedTree(folderName?: string): TempRepo {
	const repo = sharedTreeWithoutInstall(folderName);
	addSharedInstall(repo);
	return repo;
}

export function sharedTreeWithoutInstall(folderName?: string): TempRepo {
	const repo = createSharedTree(folderName);
	repos.push(repo);
	return repo;
}

export function make(
	repo: TempRepo,
	args: string[],
	cwd = repo.worktree,
	extraEnv: Record<string, string> = {},
): RunResult {
	// WHY LC_ALL=C: a git built with gettext translates its messages, and two
	// rows expect git's own English lines.
	return runWorktreeEntry(repo, 'make-worktree.mjs', args, cwd, {
		PATH: shimPath(repo),
		LC_ALL: 'C',
		...extraEnv,
	});
}

/** A `PATH` holding only a `git` that runs `body`, under the temp root. */
export function fakeGit(repo: TempRepo, body: string): string {
	const bin = path.join(repo.root, 'fake-bin');
	mkdirSync(bin);
	writeFileSync(path.join(bin, 'git'), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
	return bin;
}

/** Runs the command, expects exit 3 with exactly these refusals, in order, and nothing changed. */
export function expectRefused(
	repo: TempRepo,
	args: string[],
	kinds: string[],
	cwd = repo.worktree,
): RunResult {
	const before = snapshot(repo);
	const result = make(repo, args, cwd);
	expect(result.status).toBe(3);
	expect(refusalKinds(result.stdout)).toEqual(kinds);
	expect(snapshot(repo)).toBe(before);
	return result;
}

function refusalKinds(stdout: string): string[] {
	return [...stdout.matchAll(/^make-worktree: refused \(([a-z-]+)\): /gm)].map(
		(match) => match[1],
	);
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

/**
 * The snapshot's refs but `refs/heads/x`, and every path but `.worktrees/x`'s
 * and the `.worktrees` folder itself, which git makes where it is absent.
 */
export function outsideTheWorktree(repo: TempRepo) {
	const { refs, paths } = JSON.parse(snapshot(repo)) as {
		refs: string;
		paths: string[];
	};
	const worktrees = path.join(repo.worktree, '.worktrees');
	const worktree = path.join(worktrees, 'x');
	return {
		refs: refs.split('\n').filter((line) => !line.startsWith('refs/heads/x ')),
		paths: paths.filter((entry) => {
			const entryPath = entry.split(' ')[1];
			return entryPath !== worktrees && !entryPath.startsWith(worktree);
		}),
	};
}
