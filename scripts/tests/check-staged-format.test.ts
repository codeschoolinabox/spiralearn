import { readFileSync, rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	createTempRepo,
	removeTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

describe('check-staged-format as the pre-commit and pre-merge-commit hooks', () => {
	describe("a peer's unformatted file staged beside our formatted one", () => {
		let repo: TempRepo;
		let peerEntryBefore: string;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'peer.md', UNFORMATTED_MD);
			runGit(repo, ['add', 'peer.md']);
			peerEntryBefore = runGit(repo, ['ls-files', '-s', 'peer.md']).stdout;
			writeWorktreeFile(repo, 'ours.md', FORMATTED_MD);
			runGit(repo, ['add', 'ours.md']);
			result = commitPaths(repo, ['ours.md']);
		});
		afterAll(() => removeTempRepo(repo));

		it('our pathspec commit passes', () => {
			expect(result.status).toBe(0);
		});

		it("the peer's index entry is unchanged", () => {
			expect(runGit(repo, ['ls-files', '-s', 'peer.md']).stdout).toBe(
				peerEntryBefore,
			);
		});

		it("the peer's working-tree bytes are unchanged", () => {
			expect(readFileSync(path.join(repo.worktree, 'peer.md'), 'utf8')).toBe(
				UNFORMATTED_MD,
			);
		});

		it("the peer's file is still staged", () => {
			expect(runGit(repo, ['diff', '--cached', '--name-only']).stdout).toBe(
				'peer.md\n',
			);
		});

		it('no stash entry exists', () => {
			expect(runGit(repo, ['stash', 'list']).stdout).toBe('');
		});
	});

	describe('our file formatted in the index but unformatted on disk', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'ours.md', FORMATTED_MD);
			runGit(repo, ['add', 'ours.md']);
			writeWorktreeFile(repo, 'ours.md', UNFORMATTED_MD);
			result = commitPaths(repo, ['ours.md']);
		});
		afterAll(() => removeTempRepo(repo));

		it('a pathspec commit, which takes the disk content, is blocked', () => {
			expect(result.status).toBe(1);
		});

		it('the finding names the path', () => {
			expect(result.stderr).toContain('ours.md');
		});

		it('a blocked commit leaves our working-tree bytes unchanged', () => {
			expect(readFileSync(path.join(repo.worktree, 'ours.md'), 'utf8')).toBe(
				UNFORMATTED_MD,
			);
		});

		it('a blocked commit leaves no stash entry', () => {
			expect(runGit(repo, ['stash', 'list']).stdout).toBe('');
		});

		it('only the base commit is recorded', () => {
			expect(runGit(repo, ['log', '--format=%s']).stdout).toBe('test commit\n');
		});
	});

	describe('a plain commit of a file formatted when staged, unformatted on disk', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'ours.md', FORMATTED_MD);
			runGit(repo, ['add', 'ours.md']);
			writeWorktreeFile(repo, 'ours.md', UNFORMATTED_MD);
			result = runGit(repo, ['commit', '--quiet', '-m', 'plain']);
		});
		afterAll(() => removeTempRepo(repo));

		it('passes: the staged blob is judged, not the disk', () => {
			expect(result.status).toBe(0);
		});
	});

	describe('a deleted path in the pathspec', () => {
		let repo: TempRepo;
		let result: RunResult;
		let unformattedBaseRepo: TempRepo;
		let unformattedBaseResult: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			rmSync(path.join(repo.worktree, 'base.md'));
			result = commitPaths(repo, ['base.md']);
			unformattedBaseRepo = createTempRepo(['pre-commit']);
			writeWorktreeFile(unformattedBaseRepo, 'old.md', UNFORMATTED_MD);
			runGit(unformattedBaseRepo, ['add', 'old.md']);
			commitPaths(unformattedBaseRepo, ['old.md'], {
				SKIP_GOVERNANCE_HOOKS: '1',
			});
			rmSync(path.join(unformattedBaseRepo.worktree, 'old.md'));
			unformattedBaseResult = commitPaths(unformattedBaseRepo, ['old.md']);
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(unformattedBaseRepo);
		});

		it('passes: a deleted path has no blob to judge', () => {
			expect(result.status).toBe(0);
		});

		it('passes when the deleted path last recorded unformatted content', () => {
			expect(unformattedBaseResult.status).toBe(0);
		});
	});

	describe('the first commit on a branch with no commit yet', () => {
		let blockedRepo: TempRepo;
		let passedRepo: TempRepo;

		beforeAll(() => {
			blockedRepo = createTempRepo(['pre-commit']);
			writeWorktreeFile(blockedRepo, 'first.md', UNFORMATTED_MD);
			runGit(blockedRepo, ['add', 'first.md']);
			passedRepo = createTempRepo(['pre-commit']);
			writeWorktreeFile(passedRepo, 'first.md', FORMATTED_MD);
			runGit(passedRepo, ['add', 'first.md']);
		});
		afterAll(() => {
			removeTempRepo(blockedRepo);
			removeTempRepo(passedRepo);
		});

		it('an unformatted first file is blocked', () => {
			expect(commitPaths(blockedRepo, ['first.md']).status).toBe(1);
		});

		it('a formatted first file passes', () => {
			expect(commitPaths(passedRepo, ['first.md']).status).toBe(0);
		});
	});

	describe('a rename', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			rmSync(path.join(repo.worktree, 'base.md'));
			writeWorktreeFile(repo, 'moved.md', UNFORMATTED_MD);
			runGit(repo, ['add', 'moved.md']);
			result = commitPaths(repo, ['base.md', 'moved.md']);
		});
		afterAll(() => removeTempRepo(repo));

		it('is blocked when the new path records unformatted content', () => {
			expect(result.status).toBe(1);
		});

		it('the finding names the new path', () => {
			expect(result.stderr).toContain('moved.md');
		});

		it('no finding names the deleted old path', () => {
			expect(result.stderr).not.toContain('base.md');
		});
	});

	describe('paths the checker never judges', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			symlinkSync('base.md', path.join(repo.worktree, 'link.md'));
			writeWorktreeFile(repo, '.prettierignore', 'ignored.md\n');
			writeWorktreeFile(repo, 'ignored.md', UNFORMATTED_MD);
			writeWorktreeFile(repo, 'notes.txt', '  loose   text\n');
			runGit(repo, ['add', 'link.md', 'ignored.md', 'notes.txt']);
			runGit(repo, [
				'update-index',
				'--add',
				'--cacheinfo',
				`160000,${'1'.repeat(40)},vendored`,
			]);
			result = runGit(repo, ['commit', '--quiet', '-m', 'never judged']);
		});
		afterAll(() => removeTempRepo(repo));

		it('a symlink, a prettier-ignored path, a parserless kind and a submodule all pass', () => {
			expect(result.status).toBe(0);
		});
	});

	describe('a parserless blob over 1 MiB', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'big.pdf', 'x'.repeat(2 * 1024 * 1024));
			runGit(repo, ['add', 'big.pdf']);
			result = commitPaths(repo, ['big.pdf']);
		});
		afterAll(() => removeTempRepo(repo));

		it('passes: a large blob prettier never judges does not block', () => {
			expect(result.status).toBe(0);
		});
	});

	describe('a parseable blob over 1 MiB', () => {
		let repo: TempRepo;
		let result: RunResult;
		let formattedRepo: TempRepo;
		let formattedResult: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(
				repo,
				'big.md',
				`${UNFORMATTED_MD}\n${'word '.repeat(400_000).trim()}\n`,
			);
			runGit(repo, ['add', 'big.md']);
			result = commitPaths(repo, ['big.md']);
			formattedRepo = repoWithBase();
			writeWorktreeFile(
				formattedRepo,
				'big.json',
				`{\n  "text": "${'x'.repeat(2 * 1024 * 1024)}"\n}\n`,
			);
			runGit(formattedRepo, ['add', 'big.json']);
			formattedResult = commitPaths(formattedRepo, ['big.json']);
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(formattedRepo);
		});

		it('is read whole and judged: its unformatted content blocks', () => {
			expect(result.status).toBe(1);
		});

		it('the finding names the path', () => {
			expect(result.stderr).toContain('big.md');
		});

		it('a formatted one passes: a capped or truncated read would break its syntax', () => {
			expect(formattedResult.status).toBe(0);
		});
	});

	describe('an unparseable blob', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'broken.json', '{\n');
			runGit(repo, ['add', 'broken.json']);
			result = commitPaths(repo, ['broken.json']);
		});
		afterAll(() => removeTempRepo(repo));

		it('is blocked', () => {
			expect(result.status).toBe(1);
		});

		it('the finding names the path', () => {
			expect(result.stderr).toContain('broken.json');
		});
	});

	describe('a symlink turned into an unformatted regular file', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			symlinkSync('base.md', path.join(repo.worktree, 'shape.md'));
			runGit(repo, ['add', 'shape.md']);
			commitPaths(repo, ['shape.md']);
			rmSync(path.join(repo.worktree, 'shape.md'));
			writeWorktreeFile(repo, 'shape.md', UNFORMATTED_MD);
			result = commitPaths(repo, ['shape.md']);
		});
		afterAll(() => removeTempRepo(repo));

		it('is blocked: a type change is a commit path', () => {
			expect(result.status).toBe(1);
		});

		it('the finding names the path', () => {
			expect(result.stderr).toContain('shape.md');
		});

		it('HEAD still records the path as a symlink', () => {
			expect(runGit(repo, ['ls-tree', 'HEAD', 'shape.md']).stdout).toMatch(
				/^120000 /,
			);
		});
	});

	describe('a path with a space in it', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'two words.md', UNFORMATTED_MD);
			runGit(repo, ['add', 'two words.md']);
			result = commitPaths(repo, ['two words.md']);
		});
		afterAll(() => removeTempRepo(repo));

		it('is blocked', () => {
			expect(result.status).toBe(1);
		});

		it('the finding names the path verbatim', () => {
			expect(result.stderr).toContain('two words.md');
		});
	});

	describe('the bypass', () => {
		let repo: TempRepo;
		let bypassed: RunResult;
		let notBypassed: RunResult;
		let noRepo: TempRepo;
		let bypassedOutsideRepo: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.md', UNFORMATTED_MD);
			runGit(repo, ['add', 'a.md']);
			notBypassed = commitPaths(repo, ['a.md'], { SKIP_GOVERNANCE_HOOKS: '0' });
			bypassed = commitPaths(repo, ['a.md'], { SKIP_GOVERNANCE_HOOKS: '1' });
			noRepo = createTempRepo([]);
			rmSync(path.join(noRepo.worktree, '.git'), { recursive: true });
			bypassedOutsideRepo = runEntry(noRepo, 'check-staged-format.mjs', [], {
				SKIP_GOVERNANCE_HOOKS: '1',
			});
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(noRepo);
		});

		it('SKIP_GOVERNANCE_HOOKS=0 is not the bypass', () => {
			expect(notBypassed.status).toBe(1);
		});

		it('SKIP_GOVERNANCE_HOOKS=1 passes an unformatted file', () => {
			expect(bypassed.status).toBe(0);
		});

		it('a bypassed run says so', () => {
			expect(bypassed.stdout + bypassed.stderr).toContain(
				'SKIP_GOVERNANCE_HOOKS',
			);
		});

		it('the bypass passes before git is asked anything', () => {
			expect(bypassedOutsideRepo.status).toBe(0);
		});
	});

	describe('a merge', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			runGit(repo, ['checkout', '--quiet', '-b', 'side']);
			writeWorktreeFile(repo, 'side.md', UNFORMATTED_MD);
			runGit(repo, ['add', 'side.md']);
			commitPaths(repo, ['side.md'], { SKIP_GOVERNANCE_HOOKS: '1' });
			runGit(repo, ['checkout', '--quiet', 'main']);
			writeWorktreeFile(repo, 'main.md', FORMATTED_MD);
			runGit(repo, ['add', 'main.md']);
			commitPaths(repo, ['main.md']);
			result = runGit(repo, ['merge', '--no-ff', '-m', 'Merge side', 'side']);
		});
		afterAll(() => removeTempRepo(repo));

		it('is blocked by an unformatted file the other side brought', () => {
			expect(result.status).not.toBe(0);
		});

		it('the finding names the path', () => {
			expect(result.stderr).toContain('side.md');
		});

		it('main holds its own commit past the base, so the merge is a real one', () => {
			expect(runGit(repo, ['rev-list', '--count', 'main']).stdout).toBe('2\n');
		});
	});

	describe('run where it cannot finish', () => {
		let repo: TempRepo;
		let result: RunResult;
		let brokenConfigRepo: TempRepo;
		let brokenConfigResult: RunResult;
		let missingPluginRepo: TempRepo;
		let missingPluginResult: RunResult;

		beforeAll(() => {
			repo = createTempRepo([]);
			rmSync(path.join(repo.worktree, '.git'), { recursive: true });
			result = runEntry(repo, 'check-staged-format.mjs');
			brokenConfigRepo = repoWithBase();
			writeWorktreeFile(brokenConfigRepo, '.prettierrc.json', '{ not json\n');
			writeWorktreeFile(brokenConfigRepo, 'ok.md', FORMATTED_MD);
			runGit(brokenConfigRepo, ['add', 'ok.md']);
			brokenConfigResult = commitPaths(brokenConfigRepo, ['ok.md']);
			missingPluginRepo = repoWithBase();
			writeWorktreeFile(
				missingPluginRepo,
				'.prettierrc.json',
				'{ "parser": "markdown", "plugins": ["./no-such-plugin.mjs"] }\n',
			);
			writeWorktreeFile(missingPluginRepo, 'ok.md', FORMATTED_MD);
			runGit(missingPluginRepo, ['add', 'ok.md']);
			missingPluginResult = commitPaths(missingPluginRepo, ['ok.md']);
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(brokenConfigRepo);
			removeTempRepo(missingPluginRepo);
		});

		it('outside any repository it fails closed', () => {
			expect(result.status).toBe(1);
		});

		it('the message names the checker', () => {
			expect(result.stderr).toContain('check-staged-format');
		});

		it('a prettier configuration that cannot be resolved fails closed', () => {
			expect(brokenConfigResult.status).toBe(1);
		});

		it('a configuration failure is the checker message, not a finding on the path', () => {
			expect(brokenConfigResult.stderr).toContain('check-staged-format');
		});

		it('a plugin that cannot load fails closed', () => {
			expect(missingPluginResult.status).toBe(1);
		});

		it('a plugin failure is not read as the path being unparseable', () => {
			expect(missingPluginResult.stderr).not.toContain('[commit-blob]');
		});
	});
});

function repoWithBase(): TempRepo {
	const repo = createTempRepo(['pre-commit', 'pre-merge-commit']);
	writeWorktreeFile(repo, 'base.md', FORMATTED_MD);
	runGit(repo, ['add', 'base.md']);
	commitPaths(repo, ['base.md']);
	return repo;
}

function commitPaths(
	repo: TempRepo,
	paths: string[],
	extraEnv: Record<string, string> = {},
): RunResult {
	return runGit(
		repo,
		['commit', '--quiet', '-m', 'test commit', '--', ...paths],
		extraEnv,
	);
}

// WHY these two: prettier's markdown formatting collapses the spaces after a
// heading marker, so the pair differs only in what the check judges.
const FORMATTED_MD = '# Title\n';
const UNFORMATTED_MD = '#   Title\n';
