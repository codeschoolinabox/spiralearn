import {
	chmodSync,
	existsSync,
	mkdirSync,
	readFileSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

import {
	createTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

// WHY a module of its own: the merge check's process tests are split across
// the check-merge-*.test.ts files so vitest runs them in parallel files, and
// they share these throwaway-repository builders. `repos` is each test file's
// own registry — module state is per file under vitest's per-file isolation —
// emptied by that file's afterEach.

// WHY markers: each merge step's script only records that it ran, and what CI
// it saw, in an ignored folder, and prints `step output: <name>`, a string
// joined at run time so npm's `> script` line, which echoes the command, never
// holds it — no real typecheck, test run or build starts, a step that ran is
// told from one that did not, and its own output from npm's line, which a
// silent npm leaves out.
export const STEP_NAMES = [
	'typecheck',
	'format:check',
	'test:unit',
	'lint',
	'check:governance',
	'test:hooks',
	'build',
];

// The entry runs seven `npm run` children; a loaded machine needs headroom.
export const TIMEOUT = 60_000;

export const repos: TempRepo[] = [];

type RepoOptions = {
	failing?: string;
	missing?: string;
	branch?: string;
	extra?: Record<string, string>;
	// The one path the branch's commit adds; `feature.md` is a top-level file,
	// so a tooling path — `src/feature.md` makes a branch with none.
	feature?: string;
};

// A base `main` two commits long (so `main~1` names a commit) and a branch one
// commit ahead of it, checked out, clean: the
// untracked `.prettierrc.json` createTempRepo writes is committed first, with
// a package.json whose seven scripts only write their markers.
export function readyRepo(options: RepoOptions = {}): TempRepo {
	const repo = createTempRepo([]);
	repos.push(repo);
	writeWorktreeFile(repo, '.gitignore', 'markers/\n');
	writeWorktreeFile(repo, 'package.json', packageJson(options));
	runGit(repo, ['add', '.prettierrc.json', '.gitignore', 'package.json']);
	runGit(repo, ['commit', '--quiet', '-m', 'base']);
	commitFile(repo, 'second.md', 's\n');
	runGit(repo, ['checkout', '--quiet', '-b', options.branch ?? 'feat']);
	commitFile(repo, options.feature ?? 'feature.md', 'f\n');
	return repo;
}

export function packageJson(options: RepoOptions): string {
	const scripts = Object.fromEntries(
		STEP_NAMES.filter((name) => name !== options.missing).map((name) => [
			name,
			options.extra?.[name] ??
				(name === options.failing ? failingScript(name) : markerScript(name)),
		]),
	);
	return `${JSON.stringify({ name: 'probe', private: true, scripts }, null, 2)}\n`;
}

function markerScript(name: string): string {
	return `node -e "require('fs').mkdirSync('markers',{recursive:true});require('fs').writeFileSync('markers/${markerFile(name)}',String(process.env.CI));console.log(['step','output:','${name}'].join(' '))"`;
}

function failingScript(name: string): string {
	return `node -e "require('fs').mkdirSync('markers',{recursive:true});require('fs').writeFileSync('markers/${markerFile(name)}','failed');process.exit(1)"`;
}

function markerFile(name: string): string {
	return name.replace(':', '-');
}

export function ranStep(repo: TempRepo, name: string): boolean {
	return existsSync(path.join(repo.worktree, 'markers', markerFile(name)));
}

export function readMarker(repo: TempRepo, name: string): string {
	return readFileSync(
		path.join(repo.worktree, 'markers', markerFile(name)),
		'utf8',
	);
}

export function commitFile(
	repo: TempRepo,
	relativePath: string,
	content: string,
): void {
	writeWorktreeFile(repo, relativePath, content);
	runGit(repo, ['add', relativePath]);
	runGit(repo, ['commit', '--quiet', '-m', relativePath]);
}

export function check(
	repo: TempRepo,
	args: string[],
	extraEnv: Record<string, string> = {},
): RunResult {
	return runEntry(repo, 'check-merge.mjs', args, extraEnv);
}

// WHY a wrapper script: a directory holding only `git` leaves `npm` unfindable,
// and a script that execs the real git by its absolute path works wherever git
// lives, which a symlink to it may not. `beforeExec` is shell that may answer
// a call itself.
export function pathWithGit(repo: TempRepo, beforeExec = ''): string {
	const git = spawnSync('sh', ['-c', 'command -v git'], {
		encoding: 'utf8',
	}).stdout.trim();
	const bin = path.join(repo.root, 'git-only');
	mkdirSync(bin);
	const wrapper = path.join(bin, 'git');
	writeFileSync(wrapper, `#!/bin/sh\n${beforeExec}exec "${git}" "$@"\n`);
	chmodSync(wrapper, 0o755);
	return bin;
}

export function revParse(repo: TempRepo, revision: string): string {
	return runGit(repo, ['rev-parse', '--verify', revision]).stdout.trim();
}

export function mergeCommandRef(stdout: string): string {
	const prefix = 'check-merge: merge with: git merge --no-ff ';
	return (
		stdout
			.split('\n')
			.find((line) => line.startsWith(prefix))
			?.slice(prefix.length) ?? ''
	);
}
