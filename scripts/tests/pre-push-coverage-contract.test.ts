import { chmodSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

import { isolatedEnvironment, removeTempRepo, runGit } from './temp-repo.js';
import {
	TIMEOUT,
	repos,
	trackedRepo,
	body,
	commit,
	coverage,
	commitAt,
	repositoryState,
	configureGoneUpstream,
	revParse,
} from './pre-push-coverage-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the push coverage check against throwaway repositories', () => {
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
});
