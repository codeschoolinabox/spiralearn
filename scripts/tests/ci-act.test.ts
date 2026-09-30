import {
	existsSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	rmSync,
} from 'node:fs';
import { devNull, tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import stageHeadClone from '../lib/ci-act/stage-head-clone.mjs';
import type { HeadClone } from '../lib/ci-act/types.mjs';
import {
	createTempRepo,
	removeTempRepo,
	runGit,
	writeWorktreeFile,
	type TempRepo,
} from './temp-repo.js';

describe('stageHeadClone against a throwaway repository', () => {
	describe('a repository with a peer’s dirty, staged and untracked work', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let clone: HeadClone;
		let statusBefore: string;
		let indexBefore: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'committed.md', 'committed\n');
			writeWorktreeFile(repo, 'edited.md', 'as committed\n');
			runGit(repo, ['add', 'committed.md', 'edited.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, [
				'remote',
				'add',
				'origin',
				'git@github.com:example/repo.git',
			]);
			writeWorktreeFile(repo, 'edited.md', 'dirty edit\n');
			writeWorktreeFile(repo, 'staged.md', 'staged\n');
			runGit(repo, ['add', 'staged.md']);
			writeWorktreeFile(repo, 'untracked.md', 'untracked\n');
			statusBefore = runGit(repo, ['status', '--porcelain']).stdout;
			indexBefore = runGit(repo, ['ls-files', '-s']).stdout;
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			clone = stageHeadClone({
				repositoryRoot: repo.worktree,
				branch: 'main',
				temporaryRoot,
				environment: isolatedEnvironment(repo),
			});
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it('the clone’s HEAD is the repository’s HEAD', () => {
			expect(clone.headSha).toBe(
				runGit(repo, ['rev-parse', 'HEAD']).stdout.trim(),
			);
		});

		it('the clone holds the committed file', () => {
			expect(existsSync(path.join(clone.directory, 'committed.md'))).toBe(true);
		});

		it('the clone holds the committed content, not the dirty edit', () => {
			expect(
				readFileSync(path.join(clone.directory, 'edited.md'), 'utf8'),
			).toBe('as committed\n');
		});

		it('the clone holds no staged file', () => {
			expect(existsSync(path.join(clone.directory, 'staged.md'))).toBe(false);
		});

		it('the clone holds no untracked file', () => {
			expect(existsSync(path.join(clone.directory, 'untracked.md'))).toBe(
				false,
			);
		});

		it('the clone’s origin is the repository’s origin URL', () => {
			expect(clone.originUrl).toBe('git@github.com:example/repo.git');
		});

		it('the clone’s own origin remote is set to that URL', () => {
			expect(
				runGit(cloneAsRepo(clone, temporaryRoot), [
					'remote',
					'get-url',
					'origin',
				]).stdout.trim(),
			).toBe('git@github.com:example/repo.git');
		});

		it('the clone is shallow', () => {
			expect(
				runGit(cloneAsRepo(clone, temporaryRoot), [
					'rev-parse',
					'--is-shallow-repository',
				]).stdout.trim(),
			).toBe('true');
		});

		it('the clone lives directly under the given temp root', () => {
			expect(path.dirname(clone.directory)).toBe(temporaryRoot);
		});

		it('the repository’s status is unchanged', () => {
			expect(runGit(repo, ['status', '--porcelain']).stdout).toBe(statusBefore);
		});

		it('the repository’s index is unchanged', () => {
			expect(runGit(repo, ['ls-files', '-s']).stdout).toBe(indexBefore);
		});
	});

	describe('an inherited GIT_DIR and GIT_INDEX_FILE pointing at another repository', () => {
		let repo: TempRepo;
		let other: TempRepo;
		let temporaryRoot: string;
		let clone: HeadClone;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'ours.md', 'ours\n');
			runGit(repo, ['add', 'ours.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'ours']);
			other = createTempRepo([]);
			writeWorktreeFile(other, 'theirs.md', 'theirs\n');
			runGit(other, ['add', 'theirs.md']);
			runGit(other, ['commit', '--quiet', '-m', 'theirs']);
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			clone = stageHeadClone({
				repositoryRoot: repo.worktree,
				branch: 'main',
				temporaryRoot,
				environment: {
					...isolatedEnvironment(repo),
					GIT_DIR: path.join(other.worktree, '.git'),
					GIT_INDEX_FILE: path.join(other.worktree, '.git', 'index'),
				},
			});
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(other);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it('the clone is of the given repository, not the inherited one', () => {
			expect(existsSync(path.join(clone.directory, 'ours.md'))).toBe(true);
		});
	});

	describe('a repository with no origin', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let clone: HeadClone;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			clone = stageHeadClone({
				repositoryRoot: repo.worktree,
				branch: 'main',
				temporaryRoot,
				environment: isolatedEnvironment(repo),
			});
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it('the clone has no origin', () => {
			expect(clone.originUrl).toBeNull();
		});

		it('the clone keeps no remote at all', () => {
			expect(runGit(cloneAsRepo(clone, temporaryRoot), ['remote']).stdout).toBe(
				'',
			);
		});
	});

	describe('a branch the repository does not have', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let failure: unknown;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			failure = errorFrom(() =>
				stageHeadClone({
					repositoryRoot: repo.worktree,
					branch: 'nope',
					temporaryRoot,
					environment: isolatedEnvironment(repo),
				}),
			);
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it('throws', () => {
			expect(failure).toBeInstanceOf(Error);
		});

		it.skip('marks the failure as could not stage', () => {
			expect(failure).toMatchObject({ kind: 'could-not-stage' });
		});

		it('leaves nothing under the temp root', () => {
			expect(readdirSync(temporaryRoot)).toEqual([]);
		});
	});

	describe('a branch other than the one HEAD is on', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let failure: unknown;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, ['branch', 'other']);
			writeWorktreeFile(repo, 'b.md', 'b\n');
			runGit(repo, ['add', 'b.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'main moves on']);
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			failure = errorFrom(() =>
				stageHeadClone({
					repositoryRoot: repo.worktree,
					branch: 'other',
					temporaryRoot,
					environment: isolatedEnvironment(repo),
				}),
			);
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it('throws, since the clone’s HEAD is not the recorded HEAD', () => {
			expect(failure).toBeInstanceOf(Error);
		});

		it.skip('marks the failure as could not stage', () => {
			expect(failure).toMatchObject({ kind: 'could-not-stage' });
		});

		it('leaves nothing under the temp root', () => {
			expect(readdirSync(temporaryRoot)).toEqual([]);
		});
	});

	describe('a given commit that is the branch’s tip', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let clone: HeadClone;
		let tip: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			tip = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			clone = stageHeadClone({
				repositoryRoot: repo.worktree,
				branch: 'main',
				givenCommit: tip,
				temporaryRoot,
				environment: isolatedEnvironment(repo),
			});
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it.skip('the clone’s HEAD is the given commit', () => {
			expect(clone.headSha).toBe(tip);
		});
	});

	describe('a given commit that is the tip of a branch HEAD is not on', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let clone: HeadClone;
		let sideTip: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, ['checkout', '--quiet', '-b', 'side']);
			writeWorktreeFile(repo, 'side.md', 'side\n');
			runGit(repo, ['add', 'side.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'side']);
			sideTip = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			runGit(repo, ['checkout', '--quiet', 'main']);
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			clone = stageHeadClone({
				repositoryRoot: repo.worktree,
				branch: 'side',
				givenCommit: sideTip,
				temporaryRoot,
				environment: isolatedEnvironment(repo),
			});
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it.skip('the clone’s HEAD is the given commit, not HEAD', () => {
			expect(clone.headSha).toBe(sideTip);
		});
	});

	describe('a given commit that is not the branch’s tip', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let failure: unknown;
		let given: string;
		let tip: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			given = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			writeWorktreeFile(repo, 'b.md', 'b\n');
			runGit(repo, ['add', 'b.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'main moves on']);
			tip = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			failure = errorFrom(() =>
				stageHeadClone({
					repositoryRoot: repo.worktree,
					branch: 'main',
					givenCommit: given,
					temporaryRoot,
					environment: isolatedEnvironment(repo),
				}),
			);
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it.skip('throws, since the clone’s HEAD is not the given commit', () => {
			expect(failure).toBeInstanceOf(Error);
		});

		it.skip('marks the failure as not the given commit', () => {
			expect(failure).toMatchObject({ kind: 'not-the-given-commit' });
		});

		it.skip('names the given commit', () => {
			expect(failure).toMatchObject({
				message: expect.stringContaining(given),
			});
		});

		it.skip('names the branch’s tip', () => {
			expect(failure).toMatchObject({ message: expect.stringContaining(tip) });
		});

		it.skip('carries a fix naming the commit being pushed', () => {
			expect(failure).toMatchObject({
				fix: expect.stringContaining('commit being pushed'),
			});
		});

		it.skip('leaves nothing under the temp root', () => {
			expect(readdirSync(temporaryRoot)).toEqual([]);
		});
	});
});

// The environment handed to stageHeadClone: the test run's own variables plus
// the throwaway repository's config isolation (no global or system config, HOME
// inside its root). Unlike temp-repo.ts's runGit environment, it does NOT strip
// GIT_* itself — stripping the repository-local ones is stageHeadClone's job,
// and the inherited-GIT_DIR case above feeds it values it must strip.
function isolatedEnvironment(repo: TempRepo): Record<string, string> {
	return {
		...(process.env as Record<string, string>),
		HOME: repo.root,
		GIT_CONFIG_GLOBAL: devNull,
		GIT_CONFIG_SYSTEM: devNull,
		GIT_CONFIG_NOSYSTEM: '1',
		GIT_TERMINAL_PROMPT: '0',
	};
}

// The clone as temp-repo.ts's runGit expects a repository: its worktree is the
// clone, and the isolated HOME sits in the temp root beside it.
function cloneAsRepo(clone: HeadClone, temporaryRoot: string): TempRepo {
	return {
		root: temporaryRoot,
		worktree: clone.directory,
		hooks: temporaryRoot,
	};
}

// WHY a helper: the failed-stage case asserts two things about one attempt —
// that it threw, and what it left under the temp root — so the attempt runs
// once in beforeAll and its error is kept, without a try/catch in any test.
function errorFrom(attempt: () => unknown): unknown {
	try {
		attempt();
		return null;
	} catch (error) {
		return error;
	}
}
