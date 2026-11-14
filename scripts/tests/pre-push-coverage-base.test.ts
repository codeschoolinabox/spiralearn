import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	TIMEOUT,
	repos,
	baseRepo,
	trackedRepo,
	body,
	commit,
	coverage,
	configureGoneUpstream,
	revParse,
} from './pre-push-coverage-repo.js';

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
});
