import {
	chmodSync,
	existsSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

import {
	createTempRepo,
	isolatedEnvironment,
	removeTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

const TIMEOUT = 60_000;

const repos: TempRepo[] = [];

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the push coverage check against throwaway repositories', () => {
	describe('zero', () => {
		it(
			'an empty range → exit 0, nothing to put to the human',
			() => {
				const repo = trackedRepo();
				expect(coverage(repo)).toMatchObject({
					status: 0,
					stdout: expect.stringContaining(
						'push coverage: 0 listed, 0 owed — nothing to put to the human',
					),
				});
			},
			TIMEOUT,
		);
	});

	describe('the base', () => {
		it(
			'no upstream → refs/remotes/origin/main, named with its commit',
			() => {
				const repo = baseRepo();
				const base = revParse(repo, 'HEAD');
				runGit(repo, ['update-ref', 'refs/remotes/origin/main', base]);
				commit(repo, 'a.md', body('off'), 'docs: a');
				expect(coverage(repo).stdout).toContain(
					`push coverage: base refs/remotes/origin/main at ${base}`,
				);
			},
			TIMEOUT,
		);

		it(
			'a configured upstream → that ref, not origin/main',
			() => {
				const repo = baseRepo();
				runGit(repo, [
					'update-ref',
					'refs/remotes/origin/main',
					revParse(repo, 'HEAD'),
				]);
				runGit(repo, ['branch', 'trunk']);
				runGit(repo, ['checkout', '--quiet', '-b', 'feat']);
				runGit(repo, ['config', 'branch.feat.remote', '.']);
				runGit(repo, ['config', 'branch.feat.merge', 'refs/heads/trunk']);
				commit(repo, 'a.md', body('off'), 'docs: a');
				expect(coverage(repo).stdout).toContain(
					'push coverage: base refs/heads/trunk at',
				);
			},
			TIMEOUT,
		);

		it(
			'an upstream that names no commit → exit 1, never origin/main',
			() => {
				const repo = baseRepo();
				runGit(repo, [
					'update-ref',
					'refs/remotes/origin/main',
					revParse(repo, 'HEAD'),
				]);
				configureGoneUpstream(repo, 'refs/heads/gone');
				expect(coverage(repo).status).toBe(1);
			},
			TIMEOUT,
		);

		it(
			'no upstream and no origin/main → exit 1',
			() => {
				const repo = baseRepo();
				expect(coverage(repo).status).toBe(1);
			},
			TIMEOUT,
		);

		it(
			'a tag spelled origin/main never stands in for the remote-tracking ref',
			() => {
				const repo = baseRepo();
				const base = revParse(repo, 'HEAD');
				runGit(repo, ['update-ref', 'refs/remotes/origin/main', base]);
				commit(repo, 'a.md', body('off'), 'docs: a');
				runGit(repo, ['tag', 'origin/main', 'HEAD']);
				expect(coverage(repo).stdout).toContain(
					`push coverage: base refs/remotes/origin/main at ${base}`,
				);
			},
			TIMEOUT,
		);

		it(
			'a local branch spelled origin/main never stands in for it either',
			() => {
				const repo = baseRepo();
				const base = revParse(repo, 'HEAD');
				runGit(repo, ['update-ref', 'refs/remotes/origin/main', base]);
				commit(repo, 'a.md', body('off'), 'docs: a');
				runGit(repo, ['branch', 'origin/main', 'HEAD']);
				expect(coverage(repo).stdout).toContain(', 1 commit');
			},
			TIMEOUT,
		);
	});

	describe('could not finish (exit 1)', () => {
		it(
			'any argument → exit 1',
			() => {
				const repo = trackedRepo();
				expect(coverage(repo, ['--all'])).toMatchObject({
					status: 1,
					stderr:
						'push coverage: could not finish: the check takes no argument\n',
				});
			},
			TIMEOUT,
		);

		it(
			'a detached HEAD → exit 1',
			() => {
				const repo = trackedRepo();
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expect(coverage(repo)).toMatchObject({
					status: 1,
					stderr:
						'push coverage: could not finish: HEAD is detached: no branch to push\n',
				});
			},
			TIMEOUT,
		);

		it(
			'outside a repository → exit 1',
			() => {
				const outside = mkdtempSync(
					path.join(tmpdir(), 'push-coverage-outside-'),
				);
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
				expect(result.status).toBe(1);
			},
			TIMEOUT,
		);

		it(
			'exit 1 → its cause on stderr, opening with the check’s words',
			() => {
				const repo = baseRepo();
				expect(coverage(repo).stderr).toMatch(
					/^push coverage: could not finish: /,
				);
			},
			TIMEOUT,
		);
	});

	describe('the range and its statuses', () => {
		it(
			'one docs commit at off the trigger leaves alone → unlisted, exit 0',
			() => {
				const repo = trackedRepo();
				commit(repo, 'notes.md', body('off'), 'docs: notes');
				expect(coverage(repo)).toMatchObject({
					status: 0,
					stdout: expect.stringContaining(
						'0 covered, 1 unlisted, 0 listed, 0 owed',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit at off touching scripts/ → listed, fired, exit 3',
			() => {
				const repo = trackedRepo();
				const sha = commit(repo, 'scripts/x.mjs', body('off'), 'add: x');
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						`push coverage:   ${sha} add: x — fired: path scripts/x.mjs`,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit at diff with no line → owed, exit 3',
			() => {
				const repo = trackedRepo();
				const sha = commit(repo, 'notes.md', body('diff'), 'docs: notes');
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						`push coverage:   ${sha} docs: notes — at diff`,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit at trace with its own trace pass line → covered, exit 0',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'scripts/x.mjs',
					`${body('trace')}\nsecurity trace (staged), fresh: PROCEED 90%\n`,
					'add: x',
				);
				expect(coverage(repo)).toMatchObject({
					status: 0,
					stdout: expect.stringContaining(
						'1 covered, 0 unlisted, 0 listed, 0 owed',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a later body naming the commit one by one covers it',
			() => {
				const repo = trackedRepo();
				const first = commit(repo, 'notes.md', body('diff'), 'docs: notes');
				commit(
					repo,
					'more.md',
					`${body('off')}\nsecurity diff, ${first.slice(0, 8)}: PROCEED 90%\n`,
					'docs: more',
				);
				expect(coverage(repo).stdout).toContain(
					'1 covered, 1 unlisted, 0 listed, 0 owed',
				);
			},
			TIMEOUT,
		);

		it(
			'a commit with the retired ceremony key → listed, exit 3',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'notes.md',
					'what.\n\nwork: software · twin-doc: none · ceremony: full · prospective\n',
					'docs: old',
				);
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						'push coverage: listed — a retired ceremony key (1):',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit with no settings line → listed, exit 3',
			() => {
				const repo = trackedRepo();
				commit(repo, 'notes.md', 'just prose.\n', 'docs: bare');
				expect(coverage(repo).stdout).toContain(
					'push coverage: listed — no settings line (1):',
				);
			},
			TIMEOUT,
		);

		it(
			'a merge commit → listed as a merge, exit 3',
			() => {
				const repo = trackedRepo();
				runGit(repo, ['checkout', '--quiet', '-b', 'side']);
				commit(repo, 'side.md', body('off'), 'docs: side');
				runGit(repo, ['checkout', '--quiet', 'main']);
				commit(repo, 'main.md', body('off'), 'docs: main');
				runGit(repo, ['merge', '--quiet', '--no-ff', '--no-edit', 'side']);
				expect(coverage(repo).stdout).toContain(
					'push coverage: listed — merge commits, whose messages no hook judged (1):',
				);
			},
			TIMEOUT,
		);

		it(
			'the range is read oldest first',
			() => {
				const repo = trackedRepo();
				const first = commit(repo, 'a.md', body('diff'), 'docs: first');
				const second = commit(repo, 'b.md', body('diff'), 'docs: second');
				const stdout = coverage(repo).stdout;
				expect(stdout.indexOf(`${first} docs: first`)).toBeLessThan(
					stdout.indexOf(`${second} docs: second`),
				);
			},
			TIMEOUT,
		);
	});

	describe('more of the contract', () => {
		it(
			'an upstream configured with no fetch refspec to map it → exit 1, never origin/main',
			() => {
				const repo = trackedRepo();
				runGit(repo, ['config', 'branch.main.remote', 'origin']);
				runGit(repo, ['config', 'branch.main.merge', 'refs/heads/gone']);
				expect(coverage(repo).status).toBe(1);
			},
			TIMEOUT,
		);

		it(
			'a two-line subject paragraph → its first line printed',
			() => {
				const repo = trackedRepo();
				const sha = commit(repo, 'n.md', body('diff'), 'docs: one\ntwo');
				expect(coverage(repo).stdout).toContain(`${sha} docs: one — at diff`);
			},
			TIMEOUT,
		);

		it(
			'a line that covers nothing quoting the result words → still exit 0',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'n.md',
					`${body('off')}\nsecurity diff, deadbeef1: PROCEED 90% put them to the human before the push\n`,
					'docs: n',
				);
				expect(coverage(repo).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'an inherited GIT_DIR never redirects the check',
			() => {
				const repo = trackedRepo();
				const other = trackedRepo();
				commit(other, 'scripts/x.mjs', body('off'), 'add: x');
				expect(
					coverage(repo, [], { GIT_DIR: path.join(other.worktree, '.git') })
						.status,
				).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'the cause of exit 1 is printed escaped',
			() => {
				const repo = trackedRepo();
				configureGoneUpstream(repo, 'refs/heads/gone\u202e');
				expect(coverage(repo).stderr).toContain('\\u{202e}');
			},
			TIMEOUT,
		);

		it(
			'a second security line in a body, the pass line, covers',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'n.md',
					`${body('diff')}\nsecurity diff, deadbeef1: PAUSE 50%\n\nsecurity diff (staged): PROCEED 90%\n`,
					'docs: n',
				);
				expect(coverage(repo).stdout).toContain(
					'1 covered, 0 unlisted, 0 listed, 0 owed',
				);
			},
			TIMEOUT,
		);
	});

	describe('the trigger and the range order', () => {
		it(
			'a commit the trigger cannot read → listed with its cause, exit 3',
			() => {
				const repo = trackedRepo();
				const tree = spawnSync('git', ['mktree', '--missing'], {
					cwd: repo.worktree,
					input: `100644 blob ${'1'.repeat(40)}\tnotes.md\n`,
					encoding: 'utf8',
					env: isolatedEnvironment(repo),
				}).stdout.trim();
				const blobless = runGit(repo, [
					'commit-tree',
					tree,
					'-p',
					revParse(repo, 'HEAD'),
					'-m',
					`docs: blobless\n\n${body('off')}`,
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', blobless]);
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						`${blobless} docs: blobless — the trigger could not finish:`,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'parents come before their children even when a commit is dated before its parent',
			() => {
				const repo = trackedRepo();
				const parent = commitAt(
					repo,
					'c.md',
					'docs: c',
					'2026-01-03T00:00:00Z',
				);
				runGit(repo, ['checkout', '--quiet', '-b', 'side']);
				const child = commitAt(repo, 'b.md', 'docs: b', '2026-01-02T00:00:00Z');
				runGit(repo, ['checkout', '--quiet', 'main']);
				commitAt(repo, 'a.md', 'docs: a', '2026-01-04T00:00:00Z');
				runGit(repo, ['merge', '--quiet', '--no-ff', '--no-edit', 'side'], {
					GIT_COMMITTER_DATE: '2026-01-05T00:00:00Z',
				});
				const stdout = coverage(repo).stdout;
				expect(stdout.indexOf(`${parent} docs: c`)).toBeLessThan(
					stdout.indexOf(`${child} docs: b`),
				);
			},
			TIMEOUT,
		);

		it(
			'a multi-line cause is cut to its first line',
			() => {
				const repo = trackedRepo();
				runGit(repo, ['config', 'branch.main.remote', 'origin']);
				runGit(repo, [
					'config',
					'branch.main.merge',
					'refs/heads/gone\nsecond',
				]);
				expect(coverage(repo).stderr).not.toContain('second');
			},
			TIMEOUT,
		);
	});

	describe('what it never does', () => {
		it(
			'a replace ref changes nothing: the commit is read as written',
			() => {
				const repo = trackedRepo();
				const real = commit(repo, 'notes.md', body('diff'), 'docs: real');
				const decoy = runGit(repo, [
					'commit-tree',
					`${real}^{tree}`,
					'-p',
					`${real}^`,
					'-m',
					`docs: decoy\n\n${body('off')}`,
				]).stdout.trim();
				runGit(repo, ['replace', real, decoy]);
				expect(coverage(repo).stdout).toContain(`${real} docs: real — at diff`);
			},
			TIMEOUT,
		);

		it(
			'a signed commit under log.showSignature never runs a gpg program',
			() => {
				const repo = trackedRepo();
				const object = `tree ${revParse(repo, 'HEAD^{tree}')}\nparent ${revParse(repo, 'HEAD')}\nauthor test <t@example.invalid> 1767225600 +0000\ncommitter test <t@example.invalid> 1767225600 +0000\ngpgsig -----BEGIN PGP SIGNATURE-----\n \n abc\n -----END PGP SIGNATURE-----\n\ndocs: signed\n\n${body('off')}\n`;
				const objectFile = path.join(repo.root, 'object');
				writeFileSync(objectFile, object);
				const sha = runGit(repo, [
					'hash-object',
					'-t',
					'commit',
					'-w',
					objectFile,
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', sha]);
				const marker = path.join(repo.root, 'gpg-ran');
				const gpg = path.join(repo.root, 'fake-gpg');
				writeFileSync(gpg, `#!/bin/sh\ntouch "${marker}"\nexit 1\n`);
				chmodSync(gpg, 0o755);
				runGit(repo, ['config', 'log.showSignature', 'true']);
				runGit(repo, ['config', 'gpg.program', gpg]);
				coverage(repo);
				expect(existsSync(marker)).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'it writes nothing: refs, index, config and status unchanged',
			() => {
				const repo = trackedRepo();
				commit(repo, 'scripts/x.mjs', body('off'), 'add: x');
				const before = repositoryState(repo);
				coverage(repo);
				expect(repositoryState(repo)).toEqual(before);
			},
			TIMEOUT,
		);
	});

	describe('untrusted text', () => {
		it(
			'a subject over 200 characters → cut at 200, then …',
			() => {
				const repo = trackedRepo();
				const subject = `docs: ${'x'.repeat(250)}`;
				const sha = commit(repo, 'notes.md', body('diff'), subject);
				expect(coverage(repo).stdout).toContain(
					`push coverage:   ${sha} ${subject.slice(0, 200)}… — at diff`,
				);
			},
			TIMEOUT,
		);

		it(
			'a subject that pastes a settings line is no settings line: the commit reads its body',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'notes.md',
					'just prose.\n',
					'work: software · twin-doc: none · security: off · prospective',
				);
				expect(coverage(repo).stdout).toContain(
					'push coverage: listed — no settings line (1):',
				);
			},
			TIMEOUT,
		);

		it(
			'every printed line opens with the check’s own words',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'notes.md',
					body('diff'),
					'work: software · twin-doc: none · security: trace · prospective',
				);
				expect(coverage(repo).stdout).toMatch(/^(push coverage: [^\n]*\n)+$/);
			},
			TIMEOUT,
		);

		it(
			'a bidirectional control in a subject is printed escaped',
			() => {
				const repo = trackedRepo();
				const sha = commit(repo, 'notes.md', body('diff'), 'docs: a\u202eb');
				expect(coverage(repo).stdout).toContain(
					`push coverage:   ${sha} docs: a\\u{202e}b — at diff`,
				);
			},
			TIMEOUT,
		);
	});

	describe('statuses and causes pinned to the exact contract', () => {
		it(
			'a signed commit at off that changes no trigger path → exit 0',
			() => {
				const repo = trackedRepo();
				writeSignedCommit(repo);
				configureFakeGpg(repo);
				expect(coverage(repo).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'a commit at off touching scripts/ → exit 3, refs, index and config unchanged',
			() => {
				const repo = trackedRepo();
				commit(repo, 'scripts/x.mjs', body('off'), 'add: x');
				const before = repositoryState(repo);
				expect(coverage(repo).status).toBe(3);
				expect(repositoryState(repo)).toEqual(before);
			},
			TIMEOUT,
		);

		it(
			'an upstream configured with no fetch refspec to map it → its cause names the branch’s merge value',
			() => {
				const repo = trackedRepo();
				runGit(repo, ['config', 'branch.main.remote', 'origin']);
				runGit(repo, ['config', 'branch.main.merge', 'refs/heads/gone']);
				expect(coverage(repo)).toMatchObject({
					status: 1,
					stderr:
						'push coverage: could not finish: the upstream branch.main.merge = refs/heads/gone maps to no ref\n',
				});
			},
			TIMEOUT,
		);

		it(
			'an upstream that names no commit → its cause names the ref',
			() => {
				const repo = trackedRepo();
				configureGoneUpstream(repo, 'refs/heads/gone');
				expect(coverage(repo)).toMatchObject({
					status: 1,
					stderr:
						'push coverage: could not finish: the base refs/remotes/origin/gone names no commit\n',
				});
			},
			TIMEOUT,
		);

		it(
			'a git call that fails outside a repository → its cause names the call and git’s first line',
			() => {
				const result = runOutsideRepository();
				expect(result.status).toBe(1);
				expect(result.stderr).toMatch(
					/^push coverage: could not finish: git rev-parse --show-toplevel failed: fatal: not a git repository[^\n]*\n$/,
				);
			},
			TIMEOUT,
		);

		it(
			'a commit object that cannot be parsed → exit 1, its cause on stderr',
			() => {
				const repo = trackedRepo();
				const object = `tree ${revParse(repo, 'HEAD^{tree}')}\nparent ${revParse(repo, 'HEAD')}\nauthor test <t@example.invalid> 1767225600 +0000\ncommitter test <t@example.invalid> 1767225600 +0000\n`;
				const objectFile = path.join(repo.root, 'headers-only-object');
				writeFileSync(objectFile, object);
				const sha = runGit(repo, [
					'hash-object',
					'-t',
					'commit',
					'-w',
					'--literally',
					objectFile,
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', sha]);
				expect(coverage(repo)).toMatchObject({
					status: 1,
					stdout: '',
					stderr: expect.stringMatching(
						/^push coverage: could not finish: [^\n]+\n$/,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit whose message holds only a comment → listed with an empty subject, exit 3',
			() => {
				const repo = trackedRepo();
				const sha = runGit(repo, [
					'commit-tree',
					'HEAD^{tree}',
					'-p',
					'HEAD',
					'-m',
					'# a comment',
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', sha]);
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(`push coverage:   ${sha} \n`),
				});
			},
			TIMEOUT,
		);

		it(
			'git cannot start → exit 1, its cause names the first call and why',
			() => {
				const repo = trackedRepo();
				expect(coverage(repo, [], { PATH: '/nonexistent' })).toMatchObject({
					status: 1,
					stderr: expect.stringMatching(
						/^push coverage: could not finish: git rev-parse --local-env-vars failed: [^\n]*ENOENT[^\n]*\n$/,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a root commit at off touching scripts/ → listed, fired, exit 3',
			() => {
				const repo = trackedRepo();
				commit(repo, 'scripts/x.mjs', body('off'), 'add: x');
				const root = runGit(repo, [
					'commit-tree',
					'HEAD^{tree}',
					'-m',
					`add: root\n\n${body('off')}`,
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', root]);
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(`${root} add: root — fired:`),
				});
			},
			TIMEOUT,
		);
	});
});

// A repository on main with one base commit and no origin/main.
function baseRepo(): TempRepo {
	const repo = createTempRepo([]);
	repos.push(repo);
	runGit(repo, ['add', '.prettierrc.json']);
	runGit(repo, ['commit', '--quiet', '-m', `chore: base\n\n${body('off')}`]);
	return repo;
}

// baseRepo with refs/remotes/origin/main at its base commit: an empty range.
function trackedRepo(): TempRepo {
	const repo = baseRepo();
	runGit(repo, [
		'update-ref',
		'refs/remotes/origin/main',
		revParse(repo, 'HEAD'),
	]);
	return repo;
}

function body(level: string): string {
	return `what and why.\n\nwork: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: ${level} · prospective\n\nchecklist 4, fresh: PROCEED 90%`;
}

function commit(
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

function coverage(
	repo: TempRepo,
	args: string[] = [],
	extraEnv: Record<string, string> = {},
): RunResult {
	return runEntry(repo, 'pre-push-coverage.mjs', args, extraEnv);
}

function commitAt(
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
function repositoryState(repo: TempRepo): string[] {
	const gitDirectory = path.join(repo.worktree, '.git');
	return [
		runGit(repo, ['for-each-ref']).stdout,
		readFileSync(path.join(gitDirectory, 'index'), 'base64'),
		readFileSync(path.join(gitDirectory, 'config'), 'utf8'),
		runGit(repo, ['status', '--porcelain']).stdout,
	];
}

// An upstream git can map to a remote-tracking ref that does not exist.
function configureGoneUpstream(repo: TempRepo, merge: string): void {
	runGit(repo, ['config', 'remote.origin.url', 'nowhere']);
	runGit(repo, [
		'config',
		'remote.origin.fetch',
		'+refs/heads/*:refs/remotes/origin/*',
	]);
	runGit(repo, ['config', 'branch.main.remote', 'origin']);
	runGit(repo, ['config', 'branch.main.merge', merge]);
}

function revParse(repo: TempRepo, revision: string): string {
	return runGit(repo, ['rev-parse', '--verify', revision]).stdout.trim();
}

// A commit carrying a gpgsig header whose tree is its parent's: no change.
function writeSignedCommit(repo: TempRepo): void {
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
function configureFakeGpg(repo: TempRepo): void {
	const gpg = path.join(repo.root, 'fake-gpg');
	writeFileSync(gpg, '#!/bin/sh\nexit 1\n');
	chmodSync(gpg, 0o755);
	runGit(repo, ['config', 'log.showSignature', 'true']);
	runGit(repo, ['config', 'gpg.program', gpg]);
}

// The one case the throwaway repositories cannot run from their worktree.
function runOutsideRepository(): RunResult {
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
