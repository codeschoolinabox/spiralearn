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

		it.skip('the clone’s HEAD is the repository’s HEAD', () => {
			expect(clone.headSha).toBe(
				runGit(repo, ['rev-parse', 'HEAD']).stdout.trim(),
			);
		});

		it.skip('the clone holds the committed file', () => {
			expect(existsSync(path.join(clone.directory, 'committed.md'))).toBe(true);
		});

		it.skip('the clone holds the committed content, not the dirty edit', () => {
			expect(
				readFileSync(path.join(clone.directory, 'edited.md'), 'utf8'),
			).toBe('as committed\n');
		});

		it.skip('the clone holds no staged file', () => {
			expect(existsSync(path.join(clone.directory, 'staged.md'))).toBe(false);
		});

		it.skip('the clone holds no untracked file', () => {
			expect(existsSync(path.join(clone.directory, 'untracked.md'))).toBe(
				false,
			);
		});

		it.skip('the clone’s origin is the repository’s origin URL', () => {
			expect(clone.originUrl).toBe('git@github.com:example/repo.git');
		});

		it.skip('the repository’s status is unchanged', () => {
			expect(runGit(repo, ['status', '--porcelain']).stdout).toBe(statusBefore);
		});

		it.skip('the repository’s index is unchanged', () => {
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

		it.skip('the clone is of the given repository, not the inherited one', () => {
			expect(existsSync(path.join(clone.directory, 'ours.md'))).toBe(true);
		});
	});

	describe('a repository with no origin', () => {
		let repo: TempRepo;
		let temporaryRoot: string;
		let originUrl: string | null;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			temporaryRoot = mkdtempSync(path.join(tmpdir(), 'ci-act-test-'));
			originUrl = stageHeadClone({
				repositoryRoot: repo.worktree,
				branch: 'main',
				temporaryRoot,
				environment: isolatedEnvironment(repo),
			}).originUrl;
		});
		afterAll(() => {
			removeTempRepo(repo);
			rmSync(temporaryRoot, { recursive: true, force: true });
		});

		it.skip('the clone has no origin', () => {
			expect(originUrl).toBeNull();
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

		it.skip('throws', () => {
			expect(failure).toBeInstanceOf(Error);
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
