import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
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

describe('check-commit-message as the commit-msg hook', () => {
	describe('the settings line', () => {
		let repo: TempRepo;
		let without: RunResult;
		let inSubject: RunResult;
		let withLine: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			without = commitWith(repo, ['a.txt'], 'add: a\n\nNo settings line.\n');
			inSubject = commitWith(repo, ['a.txt'], `${SETTINGS}\n`);
			withLine = commitWith(repo, ['a.txt'], `add: a\n\n${SETTINGS}\n`);
		});
		afterAll(() => removeTempRepo(repo));

		it('a message without one is blocked', () => {
			expect(without.status).toBe(1);
		});

		it('the finding shows the form with every dial at its default', () => {
			expect(without.stderr).toContain(
				"(the human's dials, an unset one at its default)",
			);
		});

		it('a message with one passes', () => {
			expect(withLine.status).toBe(0);
		});

		it('one in the subject is not recognized', () => {
			expect(inSubject.status).toBe(1);
		});
	});

	describe('a body above the word ceiling', () => {
		let repo: TempRepo;
		let result: RunResult;
		let shortBody: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			// WHY 227: the settings and review lines are 24 body words, so the
			// body is 251.
			const longBody = `${SETTINGS}\n\n${'word '.repeat(227)}\n`;
			result = commitWith(repo, ['a.txt'], `add: a\n\n${longBody}`);
			writeWorktreeFile(repo, 'b.txt', 'b\n');
			shortBody = commitWith(repo, ['b.txt'], `add: b\n\n${SETTINGS}\n`);
		});
		afterAll(() => removeTempRepo(repo));

		it('a 251-word body is blocked', () => {
			expect(result.status).toBe(1);
		});

		it('prints the word-ceiling error', () => {
			expect(result.stderr).toContain('error [word-ceiling]');
		});

		it('a body at or under it prints no word-ceiling finding', () => {
			expect(shortBody.stdout + shortBody.stderr).not.toContain('word-ceiling');
		});
	});

	describe('ruling labels', () => {
		let repo: TempRepo;
		let misquotedWithTable: RunResult;
		let misquotedWithoutTable: RunResult;
		let unreadableTable: RunResult;
		let matchedWithTable: RunResult;
		let noRulingRow: RunResult;
		let directoryTable: RunResult;
		let oversizedTable: RunResult;
		let escapedCause: RunResult;
		let oneMiBTable: RunResult;
		let relativeTable: RunResult;
		let relativeFromSubdirectory: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			const table = path.join(repo.root, 'rulings.md');
			writeFileSync(table, RULINGS_TABLE);
			const missing = path.join(repo.root, 'no-such-table.md');
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			// WHY each path is committed twice: the second commit has something to
			// record only if the first was blocked, so a wrongly passed first
			// commit also fails the second case.
			misquotedWithTable = commitWith(repo, ['a.txt'], MISQUOTED, {
				GOVERNANCE_RULINGS_TABLE: table,
			});
			misquotedWithoutTable = commitWith(repo, ['a.txt'], MISQUOTED, {
				GOVERNANCE_RULINGS_TABLE: '',
			});
			writeWorktreeFile(repo, 'b.txt', 'b\n');
			unreadableTable = commitWith(repo, ['b.txt'], MATCHED, {
				GOVERNANCE_RULINGS_TABLE: missing,
			});
			matchedWithTable = commitWith(repo, ['b.txt'], MATCHED, {
				GOVERNANCE_RULINGS_TABLE: table,
			});
			const bareTable = path.join(repo.root, 'bare.md');
			writeFileSync(bareTable, '| R1 | Branch | "Worktree" | live |\n');
			writeWorktreeFile(repo, 'c.txt', 'c\n');
			noRulingRow = commitWith(repo, ['c.txt'], MATCHED, {
				GOVERNANCE_RULINGS_TABLE: bareTable,
			});
			const directory = path.join(repo.root, 'table-directory');
			mkdirSync(directory);
			writeWorktreeFile(repo, 'd.txt', 'd\n');
			directoryTable = commitWith(repo, ['d.txt'], MATCHED, {
				GOVERNANCE_RULINGS_TABLE: directory,
			});
			const oversized = path.join(repo.root, 'oversized.md');
			writeFileSync(oversized, `${RULINGS_TABLE}${'x'.repeat(1024 * 1024)}\n`);
			writeWorktreeFile(repo, 'e.txt', 'e\n');
			oversizedTable = commitWith(repo, ['e.txt'], MATCHED, {
				GOVERNANCE_RULINGS_TABLE: oversized,
			});
			writeWorktreeFile(repo, 'f.txt', 'f\n');
			escapedCause = commitWith(repo, ['f.txt'], MATCHED, {
				GOVERNANCE_RULINGS_TABLE: path.join(repo.root, 'no\u001b[31m.md'),
			});
			const oneMiB = path.join(repo.root, 'one-mib.md');
			writeFileSync(
				oneMiB,
				RULINGS_TABLE.padEnd(1024 * 1024 - 1, 'x').concat('\n'),
			);
			writeWorktreeFile(repo, 'g.txt', 'g\n');
			oneMiBTable = commitWith(repo, ['g.txt'], MISQUOTED, {
				GOVERNANCE_RULINGS_TABLE: oneMiB,
			});
			writeWorktreeFile(repo, 'rulings-relative.md', RULINGS_TABLE);
			writeWorktreeFile(repo, 'h.txt', 'h\n');
			relativeTable = commitWith(repo, ['h.txt'], MISQUOTED, {
				GOVERNANCE_RULINGS_TABLE: 'rulings-relative.md',
			});
			writeWorktreeFile(repo, '.git/relative-message', MISQUOTED);
			writeWorktreeFile(repo, 'sub/keep.txt', '');
			relativeFromSubdirectory = runEntryFrom(
				repo,
				'sub',
				['../.git/relative-message'],
				{ GOVERNANCE_RULINGS_TABLE: 'rulings-relative.md' },
			);
		});
		afterAll(() => removeTempRepo(repo));

		it('a misquoted label is blocked with the table set', () => {
			expect(misquotedWithTable.status).toBe(1);
		});

		it('the block is the ruling-label error', () => {
			expect(misquotedWithTable.stderr).toContain('error [ruling-label]');
		});

		it('with the table variable empty the same message passes', () => {
			expect(misquotedWithoutTable.status).toBe(0);
		});

		it('with it empty the advisory says the labels were not checked', () => {
			expect(misquotedWithoutTable.stderr).toContain('advisory [ruling-label]');
		});

		it('a table path that cannot be read blocks', () => {
			expect(unreadableTable.status).toBe(1);
		});

		it('the unreadable table is a could-not-finish block', () => {
			expect(unreadableTable.stderr).toContain('could not finish');
		});

		it('a table holding no ruling row blocks', () => {
			expect(noRulingRow.status).toBe(1);
		});

		it('the table with no ruling row is a could-not-finish block', () => {
			expect(noRulingRow.stderr).toContain('could not finish');
		});

		it("the table with no ruling row's cause names its path", () => {
			expect(noRulingRow.stderr).toContain('bare.md');
		});

		it('a table that is a directory blocks', () => {
			expect(directoryTable.status).toBe(1);
		});

		it("the directory table's cause names its path", () => {
			expect(directoryTable.stderr).toContain('table-directory');
		});

		it('a table over 1 MiB blocks', () => {
			expect(oversizedTable.status).toBe(1);
		});

		it('a table of exactly 1 MiB is read and judged', () => {
			expect(oneMiBTable.stderr).toContain('error [ruling-label]');
		});

		it('a relative table path resolves against the worktree root', () => {
			expect(relativeTable.stderr).toContain('error [ruling-label]');
		});

		it('run from a subdirectory, a relative table path still resolves against the worktree root', () => {
			expect(relativeFromSubdirectory.stderr).toContain('error [ruling-label]');
		});

		it('a cause quoting an escape character blocks', () => {
			expect(escapedCause.status).toBe(1);
		});

		it('the cause prints the escape character escaped', () => {
			expect(escapedCause.stderr).toContain('\\u{1b}');
		});

		it('the cause prints no raw escape character', () => {
			expect(escapedCause.stderr).not.toContain('\u001b');
		});

		it('a label matching its row passes with the table set', () => {
			expect(matchedWithTable.status).toBe(0);
		});
	});

	describe('the body lines', () => {
		let repo: TempRepo;
		let noReviewLine: RunResult;
		let withReviewLine: RunResult;
		let triggerWithoutPass: RunResult;
		let triggerWithPass: RunResult;
		let governanceWithChecklist4: RunResult;
		let governanceWithChecklist6: RunResult;
		let unstagedTriggerPath: RunResult;
		let peerStagedTriggerPath: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			noReviewLine = commitWith(repo, ['a.txt'], `add: a\n\n${DIALS}\n`);
			withReviewLine = commitWith(
				repo,
				['a.txt'],
				`add: a\n\n${DIALS}\n\n${REVIEW_LINE}\n`,
			);
			writeWorktreeFile(repo, 'scripts/x.mjs', 'export default 1;\n');
			triggerWithoutPass = commitWith(
				repo,
				['scripts/x.mjs'],
				`add: x\n\n${DIALS}\n\n${REVIEW_LINE}\n`,
			);
			triggerWithPass = commitWith(
				repo,
				['scripts/x.mjs'],
				`add: x\n\n${DIALS}\n\n${REVIEW_LINE}\nsecurity trace (staged): PROCEED 90%\n`,
			);
			writeWorktreeFile(repo, 'HUMANS.md', '# Humans\n');
			governanceWithChecklist4 = commitWith(
				repo,
				['HUMANS.md'],
				`docs: humans\n\n${DIALS}\n\n${REVIEW_LINE}\n`,
			);
			governanceWithChecklist6 = commitWith(
				repo,
				['HUMANS.md'],
				`docs: humans\n\n${DIALS}\n\nchecklist 6, fresh: PROCEED 88%\n`,
			);
			writeWorktreeFile(repo, 'scripts/x.mjs', 'export default 2;\n');
			unstagedTriggerPath = commitWithoutAdd(
				repo,
				['scripts/x.mjs'],
				`fix: x\n\n${DIALS}\n\n${REVIEW_LINE}\n`,
			);
			writeWorktreeFile(repo, 'scripts/peer.mjs', 'export default 3;\n');
			runGit(repo, ['add', 'scripts/peer.mjs']);
			writeWorktreeFile(repo, 'c.txt', 'c\n');
			peerStagedTriggerPath = commitWith(
				repo,
				['c.txt'],
				`add: c\n\n${DIALS}\n\n${REVIEW_LINE}\n`,
			);
		});
		afterAll(() => removeTempRepo(repo));

		it('a body with no review line is blocked', () => {
			expect(noReviewLine.status).toBe(1);
		});

		it('the block is the review-line error', () => {
			expect(noReviewLine.stderr).toContain('error [review-line]');
		});

		it('a body with a review line passes', () => {
			expect(withReviewLine.status).toBe(0);
		});

		it('with the table variable unset, the ruling-label advisory is printed', () => {
			expect(withReviewLine.stderr).toContain('advisory [ruling-label]');
		});

		it('a staged trigger path with no trace pass line is blocked', () => {
			expect(triggerWithoutPass.status).toBe(1);
		});

		it('the block is the pass-line error', () => {
			expect(triggerWithoutPass.stderr).toContain('error [pass-line]');
		});

		it('a staged trigger path with a trace pass line passes', () => {
			expect(triggerWithPass.status).toBe(0);
		});

		it('a staged HUMANS.md with only a checklist 4 line is blocked', () => {
			expect(governanceWithChecklist4.status).toBe(1);
		});

		it('a staged HUMANS.md with a checklist 6, fresh line passes', () => {
			expect(governanceWithChecklist6.status).toBe(0);
		});

		it('a trigger path committed by pathspec without git add, no pass line, is blocked', () => {
			expect(unstagedTriggerPath.status).toBe(1);
		});

		it("a peer's staged trigger path does not fire on our pathspec commit", () => {
			expect(peerStagedTriggerPath.status).toBe(0);
		});
	});

	describe('settings-line and word-ceiling blocks', () => {
		let repo: TempRepo;
		let ceremonyLine: RunResult;
		let twoLines: RunResult;
		let longSubjectParagraph: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			ceremonyLine = commitWith(
				repo,
				['a.txt'],
				`add: a\n\nwork: software · twin-doc: none · ceremony: medium · prospective\n\n${REVIEW_LINE}\n`,
			);
			writeWorktreeFile(repo, 'b.txt', 'b\n');
			twoLines = commitWith(
				repo,
				['b.txt'],
				`add: b\n\n${SETTINGS}\n\n${DIALS}\n`,
			);
			writeWorktreeFile(repo, 'c.txt', 'c\n');
			longSubjectParagraph = commitWith(
				repo,
				['c.txt'],
				`add: c\n${'word '.repeat(300)}\n\n${SETTINGS}\n`,
			);
		});
		afterAll(() => removeTempRepo(repo));

		it('a settings line carrying ceremony: is blocked', () => {
			expect(ceremonyLine.status).toBe(1);
		});

		it('the ceremony block is a settings-line error', () => {
			expect(ceremonyLine.stderr).toContain('error [settings-line]');
		});

		it('two settings lines are blocked', () => {
			expect(twoLines.status).toBe(1);
		});

		it('the two-line block is a settings-line error', () => {
			expect(twoLines.stderr).toContain('error [settings-line]');
		});

		it('a 300-word subject paragraph with no blank line is blocked', () => {
			expect(longSubjectParagraph.status).toBe(1);
		});

		it('the long subject paragraph is a word-ceiling error', () => {
			expect(longSubjectParagraph.stderr).toContain('error [word-ceiling]');
		});
	});

	describe('exempt commits pass with an unreadable table', () => {
		let repo: TempRepo;
		let merged: RunResult;
		let reverted: RunResult;
		let ordinary: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			const missing = {
				GOVERNANCE_RULINGS_TABLE: path.join(repo.root, 'nope'),
			};
			runGit(repo, ['checkout', '--quiet', '-b', 'side']);
			writeWorktreeFile(repo, 'scripts/side.mjs', 'export default 1;\n');
			commitWith(
				repo,
				['scripts/side.mjs'],
				`add: side\n\n${SETTINGS}\nsecurity trace (staged): PROCEED 90%\n`,
			);
			runGit(repo, ['checkout', '--quiet', 'main']);
			merged = runGit(
				repo,
				['merge', '--no-ff', '-m', 'Merge side', 'side'],
				missing,
			);
			writeWorktreeFile(repo, 'r.txt', 'one\n');
			commitWith(repo, ['r.txt'], `add: r\n\n${SETTINGS}\n`);
			runGit(repo, ['revert', '--no-commit', 'HEAD']);
			reverted = runGit(repo, ['commit', '--no-edit'], missing);
			writeWorktreeFile(repo, 'o.txt', 'o\n');
			ordinary = commitWith(
				repo,
				['o.txt'],
				`add: o\n\n${SETTINGS}\n`,
				missing,
			);
		});
		afterAll(() => removeTempRepo(repo));

		it('a merge bringing a trigger path passes with an unreadable table', () => {
			expect(merged.status).toBe(0);
		});

		it('a revert finished with git commit passes with an unreadable table', () => {
			expect(reverted.status).toBe(0);
		});

		it('an ordinary commit with the same unreadable table is blocked', () => {
			expect(ordinary.status).toBe(1);
		});
	});

	describe('pin markers', () => {
		let repo: TempRepo;
		let addedPins: RunResult;
		let peerRemovalOurCommit: RunResult;
		let ourRemovalBare: RunResult;
		let ourRemovalSigned: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'peer.test.ts', PINNED_TEST);
			writeWorktreeFile(repo, 'ours.test.ts', PINNED_TEST);
			addedPins = commitWith(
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
			// WHY one removal is committed twice: the signed commit has something to
			// record only if the bare one was blocked, so a wrongly passed bare
			// commit also fails the signed case.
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

		it('test files that add markers need no pin-change line', () => {
			expect(addedPins.status).toBe(0);
		});

		it("a peer's staged removal does not block our pathspec commit", () => {
			expect(peerRemovalOurCommit.status).toBe(0);
		});

		it('our own removal without a pin-change line is blocked', () => {
			expect(ourRemovalBare.status).toBe(1);
		});

		it('our own removal with a pin-change line passes', () => {
			expect(ourRemovalSigned.status).toBe(0);
		});

		it('no stash entry exists', () => {
			expect(runGit(repo, ['stash', 'list']).stdout).toBe('');
		});
	});

	describe('merges', () => {
		let repo: TempRepo;
		let automatic: RunResult;
		let concluded: RunResult;
		let mergeSubjectByHand: RunResult;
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
			writeWorktreeFile(repo, 'hand.txt', 'hand\n');
			mergeSubjectByHand = commitWith(
				repo,
				['hand.txt'],
				"Merge branch 'side'\n\nNo settings line.\n",
			);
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

		it('an automatic merge without a settings line passes', () => {
			expect(automatic.status).toBe(0);
		});

		it('a conflicted merge finished with git commit passes', () => {
			expect(concluded.status).toBe(0);
		});

		it('a merge-like message with no merge in progress is judged', () => {
			expect(mergeSubjectByHand.status).toBe(1);
		});

		it("a squash merge's commit is judged like any commit", () => {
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

		it("a revert finished with git commit, keeping git's line, passes", () => {
			expect(finished.status).toBe(0);
		});

		it("a peer's commit while a revert is pending, naming another commit, is judged", () => {
			expect(peerNamingAnotherCommit.status).toBe(1);
		});

		it("a peer's commit with a settings line passes while a revert is pending", () => {
			expect(peerWithSettingsLine.status).toBe(0);
		});

		it("the peer's commit clears the revert state", () => {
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

		it('is judged like any commit, whatever its message says', () => {
			expect(result.status).toBe(1);
		});

		it('the block is the ordinary settings-line finding', () => {
			expect(result.stderr).toContain(
				"(the human's dials, an unset one at its default)",
			);
		});
	});

	describe('a finding whose path holds an escape character', () => {
		let repo: TempRepo;
		let result: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, ESCAPED_MESSAGE_FILE, 'add: a\n\nNo line.\n');
			result = runEntry(repo, 'check-commit-message.mjs', [
				ESCAPED_MESSAGE_FILE,
			]);
		});
		afterAll(() => removeTempRepo(repo));

		it('prints the path escaped in the settings-line error', () => {
			expect(result.stderr).toContain(
				'error [settings-line] .git/message\\u{1b}[31m:',
			);
		});

		it('prints no raw escape character', () => {
			expect(result.stderr).not.toContain('\u001b');
		});
	});

	describe('the bypass', () => {
		let repo: TempRepo;
		let bare: TempRepo;
		let notOne: RunResult;
		let result: RunResult;
		let beforeAnything: RunResult;

		beforeAll(() => {
			repo = repoWithBase();
			writeWorktreeFile(repo, 'a.txt', 'a\n');
			notOne = commitWith(repo, ['a.txt'], 'add: a\n', {
				SKIP_GOVERNANCE_HOOKS: '0',
			});
			result = commitWith(repo, ['a.txt'], 'add: a\n', {
				SKIP_GOVERNANCE_HOOKS: '1',
			});
			bare = createTempRepo([]);
			rmSync(path.join(bare.worktree, '.git'), { recursive: true });
			beforeAnything = runEntry(
				bare,
				'check-commit-message.mjs',
				['no-such-message-file'],
				{ SKIP_GOVERNANCE_HOOKS: '1' },
			);
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(bare);
		});

		it('SKIP_GOVERNANCE_HOOKS=0 is not the bypass', () => {
			expect(notOne.status).toBe(1);
		});

		it('passes a message without a settings line', () => {
			expect(result.status).toBe(0);
		});

		it('a bypassed run says so', () => {
			expect(result.stdout + result.stderr).toContain('SKIP_GOVERNANCE_HOOKS');
		});

		it('the bypass passes before the message file or git is read', () => {
			expect(beforeAnything.status).toBe(0);
		});
	});

	describe('run where it cannot finish', () => {
		let repo: TempRepo;
		let broken: TempRepo;
		let missingFile: RunResult;
		let outsideRepo: RunResult;
		let noArgument: RunResult;
		let unreadableIndex: RunResult;
		let missingBlob: RunResult;

		beforeAll(() => {
			repo = createTempRepo([]);
			missingFile = runEntry(repo, 'check-commit-message.mjs', [
				'no-such-message-file',
			]);
			rmSync(path.join(repo.worktree, '.git'), { recursive: true });
			writeWorktreeFile(repo, 'MESSAGE', `add: a\n\n${SETTINGS}\n`);
			outsideRepo = runEntry(repo, 'check-commit-message.mjs', ['MESSAGE']);
			broken = repoWithBase();
			writeWorktreeFile(broken, '.git/MESSAGE', `add: a\n\n${SETTINGS}\n`);
			noArgument = runEntry(broken, 'check-commit-message.mjs');
			writeWorktreeFile(broken, '.git/garbage-index', 'not an index\n');
			unreadableIndex = runEntry(
				broken,
				'check-commit-message.mjs',
				['.git/MESSAGE'],
				{ GIT_INDEX_FILE: path.join(broken.worktree, '.git/garbage-index') },
			);
			runGit(broken, [
				'update-index',
				'--add',
				'--cacheinfo',
				`100644,${'f'.repeat(40)},gone.test.ts`,
			]);
			missingBlob = runEntry(broken, 'check-commit-message.mjs', [
				'.git/MESSAGE',
			]);
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(broken);
		});

		it('a missing message file fails closed', () => {
			expect(missingFile.status).toBe(1);
		});

		it('outside any repository it fails closed', () => {
			expect(outsideRepo.status).toBe(1);
		});

		it('the message names the checker', () => {
			expect(missingFile.stderr).toContain('check-commit-message');
		});

		it('the missing-file message names the file', () => {
			expect(missingFile.stderr).toContain('no-such-message-file');
		});

		it('outside a repository the message names the checker', () => {
			expect(outsideRepo.stderr).toContain('check-commit-message');
		});

		it('no message-file argument fails closed', () => {
			expect(noArgument.status).toBe(1);
		});

		it('a hook index git cannot list fails closed', () => {
			expect(unreadableIndex.status).toBe(1);
		});

		it('a test-file blob git cannot read fails closed', () => {
			expect(missingBlob.status).toBe(1);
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

function runEntryFrom(
	repo: TempRepo,
	directory: string,
	args: string[],
	extraEnv: Record<string, string>,
): RunResult {
	const result = spawnSync(process.execPath, [ENTRY, ...args], {
		cwd: path.join(repo.worktree, directory),
		env: { ...isolatedEnvironment(repo), ...extraEnv },
		encoding: 'utf8',
	});
	return {
		status: result.status,
		stdout: result.stdout,
		stderr: result.stderr,
	};
}

function commitWithoutAdd(
	repo: TempRepo,
	paths: string[],
	message: string,
): RunResult {
	writeWorktreeFile(repo, '.git/test-message', message);
	return runGit(repo, [
		'commit',
		'--quiet',
		'-F',
		'.git/test-message',
		'--',
		...paths,
	]);
}

const DIALS =
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: trace · prospective';
const REVIEW_LINE = 'checklist 4, fresh: PROCEED 92%';
const SETTINGS = `${DIALS}\n\n${REVIEW_LINE}`;

const RULINGS_TABLE = [
	'| # | Item | Ruling |',
	'| --- | --- | --- |',
	'| S4b-R11 | Wave bar | "Confirm (Recommended)" (answered 2026-10-05 local) |',
	'',
].join('\n');
const MISQUOTED = `add: a\n\n${SETTINGS}\n\nRulings: S4b-R11 "Wave bar: Confirm (Recommended)" (2026-10-05).\n`;
const MATCHED = `add: b\n\n${SETTINGS}\n\nRulings: S4b-R11 "Confirm (Recommended)" (2026-10-05).\n`;

const ESCAPED_MESSAGE_FILE = '.git/message\u001b[31m';

const ENTRY = path.resolve(__dirname, '..', 'check-commit-message.mjs');

// WHY the marker is assembled: a test file whose source carried the marker
// whole would itself hold a pin, and removing it later would trip the very
// check under test.
const MARKER = ['//', 'PINNED('].join(' ');
const PINNED_TEST = `${MARKER}human 2026-09-24: one is one)\nexpect(1).toBe(1);\n`;
const UNPINNED_TEST = 'expect(1).toBe(1);\n';
