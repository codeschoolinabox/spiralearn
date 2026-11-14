import {
	chmodSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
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

// WHY a module of its own: the push coverage check's process tests share these
// builders across the pre-push-coverage-*.test.ts files, split so vitest runs
// them in parallel files. `repos` is each test file's own registry — module
// state is per file under vitest's per-file isolation — emptied by that file's
// afterEach.

export const TIMEOUT = 60_000;

export const repos: TempRepo[] = [];

// A repository on main with one base commit and no origin/main.
export function baseRepo(): TempRepo {
	const repo = createTempRepo([]);
	repos.push(repo);
	runGit(repo, ['add', '.prettierrc.json']);
	runGit(repo, ['commit', '--quiet', '-m', `chore: base\n\n${body('off')}`]);
	return repo;
}

// baseRepo with refs/remotes/origin/main at its base commit: an empty range.
export function trackedRepo(): TempRepo {
	const repo = baseRepo();
	runGit(repo, [
		'update-ref',
		'refs/remotes/origin/main',
		revParse(repo, 'HEAD'),
	]);
	return repo;
}

export function body(level: string): string {
	return `what and why.\n\nwork: software · twin-doc: none · ddd: on · tests: full · review: opus · security: ${level} · prospective`;
}

export function commit(
	repo: TempRepo,
	relativePath: string,
	messageBody: string,
	subject: string,
): string {
	writeWorktreeFile(repo, relativePath, `${subject.length}\n`);
	runGit(repo, ['add', relativePath]);
	runGit(repo, ['commit', '--quiet', '-m', subject, '-m', messageBody]);
	return revParse(repo, 'HEAD');
}

export function coverage(
	repo: TempRepo,
	args: string[] = [],
	extraEnv: Record<string, string> = {},
): RunResult {
	return runEntry(repo, 'pre-push-coverage.mjs', args, extraEnv);
}

export function commitAt(
	repo: TempRepo,
	relativePath: string,
	subject: string,
	date: string,
): string {
	writeWorktreeFile(repo, relativePath, `${subject}\n`);
	runGit(repo, ['add', relativePath]);
	runGit(repo, ['commit', '--quiet', '-m', subject, '-m', body('diff')], {
		GIT_AUTHOR_DATE: date,
		GIT_COMMITTER_DATE: date,
	});
	return revParse(repo, 'HEAD');
}

// Every ref, the index and the config, byte for byte, and the status.
export function repositoryState(repo: TempRepo): string[] {
	const gitDirectory = path.join(repo.worktree, '.git');
	return [
		runGit(repo, ['for-each-ref']).stdout,
		readFileSync(path.join(gitDirectory, 'index'), 'base64'),
		readFileSync(path.join(gitDirectory, 'config'), 'utf8'),
		runGit(repo, ['status', '--porcelain']).stdout,
	];
}

// An upstream git can map to a remote-tracking ref that does not exist.
export function configureGoneUpstream(repo: TempRepo, merge: string): void {
	runGit(repo, ['config', 'remote.origin.url', 'nowhere']);
	runGit(repo, [
		'config',
		'remote.origin.fetch',
		'+refs/heads/*:refs/remotes/origin/*',
	]);
	runGit(repo, ['config', 'branch.main.remote', 'origin']);
	runGit(repo, ['config', 'branch.main.merge', merge]);
}

export function revParse(repo: TempRepo, revision: string): string {
	return runGit(repo, ['rev-parse', '--verify', revision]).stdout.trim();
}

// A commit carrying a gpgsig header whose tree is its parent's: no change.
export function writeSignedCommit(repo: TempRepo): void {
	const object = `tree ${revParse(repo, 'HEAD^{tree}')}\nparent ${revParse(repo, 'HEAD')}\nauthor test <t@example.invalid> 1767225600 +0000\ncommitter test <t@example.invalid> 1767225600 +0000\ngpgsig -----BEGIN PGP SIGNATURE-----\n \n abc\n -----END PGP SIGNATURE-----\n\ndocs: signed\n\n${body('off')}\n`;
	const objectFile = path.join(repo.root, 'signed-object');
	writeFileSync(objectFile, object);
	const sha = runGit(repo, [
		'hash-object',
		'-t',
		'commit',
		'-w',
		objectFile,
	]).stdout.trim();
	runGit(repo, ['update-ref', 'refs/heads/main', sha]);
}

// A signature check that a stray `git log` or `git show` would start.
export function configureFakeGpg(repo: TempRepo): void {
	const gpg = path.join(repo.root, 'fake-gpg');
	writeFileSync(gpg, '#!/bin/sh\nexit 1\n');
	chmodSync(gpg, 0o755);
	runGit(repo, ['config', 'log.showSignature', 'true']);
	runGit(repo, ['config', 'gpg.program', gpg]);
}

// The one case the throwaway repositories cannot run from their worktree.
export function runOutsideRepository(): RunResult {
	const outside = mkdtempSync(path.join(tmpdir(), 'push-coverage-outside-'));
	const result = spawnSync(
		process.execPath,
		[path.resolve(__dirname, '..', 'pre-push-coverage.mjs')],
		{
			cwd: outside,
			encoding: 'utf8',
			env: {
				...Object.fromEntries(
					Object.entries(process.env).filter(
						([name]) => !name.startsWith('GIT_'),
					),
				),
				GIT_CEILING_DIRECTORIES: tmpdir(),
			},
		},
	);
	rmSync(outside, { recursive: true, force: true });
	return {
		status: result.status,
		stdout: result.stdout,
		stderr: result.stderr,
	};
}
