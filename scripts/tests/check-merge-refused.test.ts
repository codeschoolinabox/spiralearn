import { chmodSync, existsSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	commitFile,
	check,
	ranStep,
	readyRepo,
	repos,
	revParse,
	TIMEOUT,
} from './check-merge-repo.js';
import {
	createTempRepo,
	removeTempRepo,
	runGit,
	writeWorktreeFile,
} from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the merge check against throwaway repositories', () => {
	describe('refused before the steps (exit 3, no step run)', () => {
		it.each([
			['main~1'],
			['main^'],
			['main@{1}'],
			['main:a'],
			['ma*'],
			['nope'],
			['team'],
			['MAIN'],
		])(
			'base %s → base-not-branch, exit 3',
			(base) => {
				const repo = readyRepo();
				runGit(repo, ['branch', 'team/x', 'main']);
				// WHY one it: the status and the refusal kind together say it was
				// refused for the right reason.
				expect(check(repo, [base])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						'check-merge: refused (base-not-branch)',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a base given as revision syntax → no merge step ran',
			() => {
				const repo = readyRepo();
				check(repo, ['main~1']);
				expect(ranStep(repo, 'typecheck')).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'a detached HEAD → detached, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (detached)'),
				});
			},
			TIMEOUT,
		);

		it(
			'HEAD on the base → head-is-base, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', 'main']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						'check-merge: refused (head-is-base)',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'the base moved on after the branch left it → not-inside, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', 'main']);
				commitFile(repo, 'main-only.md', 'm\n');
				runGit(repo, ['checkout', '--quiet', 'feat']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (not-inside)'),
				});
			},
			TIMEOUT,
		);

		it(
			'a replace ref grafting the base into the branch is ignored → not-inside, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', 'main']);
				commitFile(repo, 'main-only.md', 'm\n');
				runGit(repo, ['checkout', '--quiet', 'feat']);
				runGit(repo, [
					'replace',
					'--graft',
					revParse(repo, 'feat'),
					revParse(repo, 'main'),
				]);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (not-inside)'),
				});
			},
			TIMEOUT,
		);

		it(
			'a core.fsmonitor hook in the repository’s configuration never runs',
			() => {
				const repo = readyRepo();
				const hook = path.join(repo.root, 'fsmonitor-hook');
				const ran = path.join(repo.root, 'fsmonitor-ran');
				writeFileSync(hook, `#!/bin/sh\ntouch "${ran}"\nprintf 'token\\0'\n`);
				chmodSync(hook, 0o755);
				runGit(repo, ['config', 'core.fsmonitor', hook]);
				const { status } = check(repo, ['main']);
				expect([existsSync(ran), status]).toEqual([false, 0]);
			},
			TIMEOUT,
		);

		it(
			'a dirty submodule that the repository’s configuration says to ignore is still unclean → exit 3',
			() => {
				const repo = readyRepo();
				const inner = createTempRepo([]);
				repos.push(inner);
				commitFile(inner, 'inner.md', 'i\n');
				runGit(repo, [
					'-c',
					'protocol.file.allow=always',
					'submodule',
					'add',
					'--quiet',
					inner.worktree,
					'sub',
				]);
				runGit(repo, ['commit', '--quiet', '-m', 'add the submodule']);
				runGit(repo, ['config', 'submodule.sub.ignore', 'all']);
				writeWorktreeFile(repo, 'sub/inner.md', 'dirty\n');
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('uncommitted: sub'),
				});
			},
			TIMEOUT,
		);

		it(
			'the branch adds nothing to the base → merged, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['branch', '--force', 'main', 'feat']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (merged)'),
				});
			},
			TIMEOUT,
		);

		it(
			'an untracked file → unclean, naming it, exit 3',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'stray.txt', 's\n');
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('uncommitted: stray.txt'),
				});
			},
			TIMEOUT,
		);

		it(
			'an unclean worktree → no merge step ran',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'stray.txt', 's\n');
				check(repo, ['main']);
				expect(ranStep(repo, 'typecheck')).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'an untracked file in a folder → unclean, naming its whole path',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'dir/stray.txt', 's\n');
				expect(check(repo, ['main']).stdout).toContain(
					'uncommitted: dir/stray.txt',
				);
			},
			TIMEOUT,
		);

		it(
			'an ignored file does not count → ready',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'markers/old', 'x\n');
				expect(check(repo, ['main']).status).toBe(0);
			},
			TIMEOUT,
		);
	});
});
