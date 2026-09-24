import { existsSync, rmSync } from 'node:fs';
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

describe('check-commit-message as the commit-msg hook', () => {
	describe('the settings line', () => {
		let repo: TempRepo;
		let without: RunResult;
		let withLine: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			without = commitWith(repo, ['a.txt'], 'add: a\n\nNo settings line.\n');
			withLine = commitWith(repo, ['a.txt'], `add: a\n\n${SETTINGS}\n`);
		});
		afterAll(() => removeTempRepo(repo));

		it.skip('a message without one is blocked', () => {
			expect(without.status).toBe(1);
		});

		it.skip('the finding shows the form with the ceremony level left open', () => {
			expect(without.stderr).toContain("<the human's level, or unset>");
		});

		it.skip('a message with one passes', () => {
			expect(withLine.status).toBe(0);
		});
	});

	describe('a body above the word ceiling', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			const longBody = `${SETTINGS}\n\n${'word '.repeat(300)}\n`;
			result = commitWith(repo, ['a.txt'], `add: a\n\n${longBody}`);
		});
		afterAll(() => removeTempRepo(repo));

		it.skip('commits', () => {
			expect(result.status).toBe(0);
		});

		it.skip('prints the word-ceiling advisory', () => {
			expect(result.stdout + result.stderr).toContain('250');
		});
	});

	describe('pin markers', () => {
		let repo: TempRepo;
		let peerRemovalOurCommit: RunResult;
		let ourRemovalBare: RunResult;
		let ourRemovalSigned: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'peer.test.ts', PINNED_TEST);
			writeWorktreeFile(repo, 'ours.test.ts', PINNED_TEST);
			commitWith(
				repo,
				['peer.test.ts', 'ours.test.ts'],
				`add: tests\n\n${SETTINGS}\n`,
			);
			writeWorktreeFile(repo, 'peer.test.ts', UNPINNED_TEST);
			runGit(repo, ['add', 'peer.test.ts']);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			peerRemovalOurCommit = commitWith(
				repo,
				['a.txt'],
				`add: a\n\n${SETTINGS}\n`,
			);
			writeWorktreeFile(repo, 'ours.test.ts', UNPINNED_TEST);
			ourRemovalBare = commitWith(
				repo,
				['ours.test.ts'],
				`fix: unpin\n\n${SETTINGS}\n`,
			);
			ourRemovalSigned = commitWith(
				repo,
				['ours.test.ts'],
				`fix: unpin\n\n${SETTINGS}\npin-change: human 2026-09-24 "the rule changed"\n`,
			);
		});
		afterAll(() => removeTempRepo(repo));

		it.skip("a peer's staged removal does not block our pathspec commit", () => {
			expect(peerRemovalOurCommit.status).toBe(0);
		});

		it.skip('our own removal without a pin-change line is blocked', () => {
			expect(ourRemovalBare.status).toBe(1);
		});

		it.skip('our own removal with a pin-change line passes', () => {
			expect(ourRemovalSigned.status).toBe(0);
		});

		it.skip('no stash entry exists', () => {
			expect(runGit(repo, ['stash', 'list']).stdout).toBe('');
		});
	});

	describe('merges', () => {
		let repo: TempRepo;
		let automatic: RunResult;
		let concluded: RunResult;
		let squashed: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			branchWithFile(repo, 'side', 'side.txt', 'side\n');
			automatic = runGit(repo, [
				'merge',
				'--no-ff',
				'-m',
				'Merge side',
				'side',
			]);
			branchWithFile(repo, 'clash', 'base.txt', 'clash\n');
			writeWorktreeFile(repo, 'base.txt', 'main\n');
			commitWith(repo, ['base.txt'], `fix: main\n\n${SETTINGS}\n`);
			runGit(repo, ['merge', 'clash']);
			writeWorktreeFile(repo, 'base.txt', 'resolved\n');
			runGit(repo, ['add', 'base.txt']);
			concluded = runGit(repo, ['commit', '--no-edit']);
			runGit(repo, ['checkout', '--quiet', '-b', 'squash']);
			writeWorktreeFile(repo, 'squash.txt', 'squash\n');
			commitWith(repo, ['squash.txt'], 'add: squash\n', {
				SKIP_GOVERNANCE_HOOKS: '1',
			});
			runGit(repo, ['checkout', '--quiet', 'main']);
			runGit(repo, ['merge', '--squash', 'squash']);
			squashed = runGit(repo, ['commit', '--no-edit']);
		});
		afterAll(() => removeTempRepo(repo));

		it.skip('an automatic merge without a settings line passes', () => {
			expect(automatic.status).toBe(0);
		});

		it.skip('a conflicted merge finished with git commit passes', () => {
			expect(concluded.status).toBe(0);
		});

		it.skip("a squash merge's commit is judged like any commit", () => {
			expect(squashed.status).toBe(1);
		});
	});

	describe('reverts', () => {
		let repo: TempRepo;
		let finished: RunResult;
		let peerNamingAnotherCommit: RunResult;
		let peerWithSettingsLine: RunResult;
		let revertStateAfterPeer: boolean;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'r.txt', 'one\n');
			commitWith(repo, ['r.txt'], `add: r\n\n${SETTINGS}\n`);
			runGit(repo, ['revert', '--no-commit', 'HEAD']);
			finished = runGit(repo, ['commit', '--no-edit']);
			runGit(repo, ['revert', '--no-commit', 'HEAD']);
			writeWorktreeFile(repo, 'peer.txt', 'peer\n');
			peerNamingAnotherCommit = commitWith(
				repo,
				['peer.txt'],
				`add: peer\n\nThis reverts commit ${'f'.repeat(40)}.\n`,
			);
			peerWithSettingsLine = commitWith(
				repo,
				['peer.txt'],
				`add: peer\n\n${SETTINGS}\n`,
			);
			revertStateAfterPeer = existsSync(
				path.join(repo.worktree, '.git', 'REVERT_HEAD'),
			);
		});
		afterAll(() => removeTempRepo(repo));

		it.skip("a revert finished with git commit, keeping git's line, passes", () => {
			expect(finished.status).toBe(0);
		});

		it.skip("a peer's commit while a revert is pending, naming another commit, is judged", () => {
			expect(peerNamingAnotherCommit.status).toBe(1);
		});

		it.skip("a peer's commit with a settings line passes while a revert is pending", () => {
			expect(peerWithSettingsLine.status).toBe(0);
		});

		it.skip("the peer's commit clears the revert state", () => {
			expect(revertStateAfterPeer).toBe(false);
		});
	});

	describe('a revert written by hand', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'base.txt', 'changed\n');
			commitWith(repo, ['base.txt'], `fix: change\n\n${SETTINGS}\n`);
			writeWorktreeFile(repo, 'base.txt', 'base\n');
			result = commitWith(
				repo,
				['base.txt'],
				`Revert "fix: change"\n\nThis reverts commit ${'e'.repeat(40)}.\n`,
			);
		});
		afterAll(() => removeTempRepo(repo));

		it.skip('is judged like any commit, whatever its message says', () => {
			expect(result.status).toBe(1);
		});
	});

	describe('the bypass', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			result = commitWith(repo, ['a.txt'], 'add: a\n', {
				SKIP_GOVERNANCE_HOOKS: '1',
			});
		});
		afterAll(() => removeTempRepo(repo));

		it.skip('passes a message without a settings line', () => {
			expect(result.status).toBe(0);
		});
	});

	describe('run where it cannot finish', () => {
		let repo: TempRepo;
		let missingFile: RunResult;
		let outsideRepo: RunResult;

		beforeAll(() => {
			repo = createTempRepo([]);
			missingFile = runEntry(repo, 'check-commit-message.mjs', [
				'no-such-message-file',
			]);
			rmSync(path.join(repo.worktree, '.git'), { recursive: true });
			writeWorktreeFile(repo, 'MESSAGE', `add: a\n\n${SETTINGS}\n`);
			outsideRepo = runEntry(repo, 'check-commit-message.mjs', ['MESSAGE']);
		});
		afterAll(() => removeTempRepo(repo));

		it.skip('a missing message file fails closed', () => {
			expect(missingFile.status).toBe(1);
		});

		it.skip('outside any repository it fails closed', () => {
			expect(outsideRepo.status).toBe(1);
		});

		it.skip('the message names the checker', () => {
			expect(missingFile.stderr).toContain('check-commit-message');
		});
	});
});

function repoWithBase(): TempRepo {
	const repo = createTempRepo(['commit-msg']);
	writeWorktreeFile(repo, 'base.txt', 'base\n');
	commitWith(repo, ['base.txt'], `add: base\n\n${SETTINGS}\n`);
	return repo;
}

function branchWithFile(
	repo: TempRepo,
	branch: string,
	file: string,
	content: string,
): void {
	runGit(repo, ['checkout', '--quiet', '-b', branch]);
	writeWorktreeFile(repo, file, content);
	commitWith(repo, [file], `add: ${file}\n\n${SETTINGS}\n`);
	runGit(repo, ['checkout', '--quiet', 'main']);
}

function commitWith(
	repo: TempRepo,
	paths: string[],
	message: string,
	extraEnv: Record<string, string> = {},
): RunResult {
	writeWorktreeFile(repo, '.git/test-message', message);
	runGit(repo, [
		'add',
		'--',
		...paths.filter((file) => existsSync(path.join(repo.worktree, file))),
	]);
	return runGit(
		repo,
		['commit', '--quiet', '-F', '.git/test-message', '--', ...paths],
		extraEnv,
	);
}

const SETTINGS =
	'work: software · twin-doc: none · ceremony: medium · prospective';

// WHY the marker is assembled: a test file whose source carried the marker
// whole would itself hold a pin, and removing it later would trip the very
// check under test.
const MARKER = ['//', 'PINNED('].join(' ');
const PINNED_TEST = `${MARKER}human 2026-09-24: one is one)\nexpect(1).toBe(1);\n`;
const UNPINNED_TEST = 'expect(1).toBe(1);\n';
