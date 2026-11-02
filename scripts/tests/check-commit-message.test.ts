import { describe, expect, it } from 'vitest';
import {
	createTempRepo,
	removeTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

// S4b-R334: the hook never blocks — it prints what it found, appends it to the
// message and lets the commit through. The findings themselves are pinned by
// the unit tests in lib/check-commit-message/tests/.
describe('check-commit-message as the commit-msg hook', () => {
	it('a message with findings still commits, the findings appended to it', () => {
		const repo = createTempRepo(['commit-msg']);
		try {
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			const result = commitWith(
				repo,
				['a.txt'],
				'add: a\n\nNo settings line.\n',
			);
			expect(result.status).toBe(0);
			expect(lastMessage(repo)).toContain('no settings line in the body');
		} finally {
			removeTempRepo(repo);
		}
	});

	it('a message with no findings is recorded as written', () => {
		const repo = createTempRepo(['commit-msg']);
		try {
			writeWorktreeFile(repo, 'table.md', RULINGS_TABLE);
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			const result = commitWith(repo, ['a.txt'], CLEAN_MESSAGE, {
				GOVERNANCE_RULINGS_TABLE: 'table.md',
			});
			expect(result.status).toBe(0);
			expect(lastMessage(repo)).toBe(CLEAN_MESSAGE.trim());
		} finally {
			removeTempRepo(repo);
		}
	});

	it('a run that cannot finish exits 0 and prints the cause', () => {
		const repo = createTempRepo(['commit-msg']);
		try {
			const result = runEntry(repo, 'check-commit-message.mjs', [
				'.git/no-such-message',
			]);
			expect(result.status).toBe(0);
			expect(result.stderr).toContain('could not finish');
		} finally {
			removeTempRepo(repo);
		}
	});

	it('the bypass passes and says so', () => {
		const repo = createTempRepo(['commit-msg']);
		try {
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			const result = commitWith(repo, ['a.txt'], 'add: a\n', {
				SKIP_GOVERNANCE_HOOKS: '1',
			});
			expect(result.status).toBe(0);
			expect(result.stdout + result.stderr).toContain('SKIP_GOVERNANCE_HOOKS');
		} finally {
			removeTempRepo(repo);
		}
	});
});

function commitWith(
	repo: TempRepo,
	paths: string[],
	message: string,
	extraEnv: Record<string, string> = {},
): RunResult {
	writeWorktreeFile(repo, '.git/test-message', message);
	runGit(repo, ['add', '--', ...paths]);
	return runGit(
		repo,
		['commit', '--quiet', '-F', '.git/test-message', '--', ...paths],
		extraEnv,
	);
}

function lastMessage(repo: TempRepo): string {
	return runGit(repo, ['log', '-1', '--format=%B']).stdout.trim();
}

const RULINGS_TABLE = [
	'| # | Item | Ruling |',
	'| --- | --- | --- |',
	'| S4b-R11 | Wave bar | "Confirm (Recommended)" |',
	'',
].join('\n');
const CLEAN_MESSAGE =
	'add: a\n\nwork: software · twin-doc: none · ddd: on · prospective\n\nchecklist 4, fresh: PROCEED 92%\n';
