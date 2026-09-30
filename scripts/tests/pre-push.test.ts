import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import judgePush from '../lib/pre-push/judge-push.mjs';
import parsePushLines from '../lib/pre-push/parse-push-lines.mjs';
import type { PushLine } from '../lib/pre-push/types.mjs';
import {
	createBareRemote,
	createTempRepo,
	installRecordingHook,
	removeTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type Recording,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

describe('the pre-push hook against throwaway repositories', () => {
	describe('what git hands a pre-push hook', () => {
		let repo: TempRepo;
		let remote: string;
		let readRecording: () => Recording;
		let head: string;
		let mainPush: Recording;
		let headPush: Recording;
		let parentPush: Recording;
		let annotatedTagPush: Recording;
		let lightweightTagPush: Recording;
		let deletionPush: Recording;
		let followTagsPush: Recording;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, ['branch', 'side']);
			remote = createBareRemote(repo);
			writeWorktreeFile(repo, 'b.md', 'b\n');
			runGit(repo, ['add', 'b.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'second']);
			writeWorktreeFile(repo, 'c.md', 'c\n');
			runGit(repo, ['add', 'c.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'third']);
			head = revParse(repo, 'HEAD');
			runGit(repo, ['tag', '-a', 'v1', '-m', 'v1']);
			runGit(repo, ['tag', 'v0', 'HEAD~']);
			readRecording = installRecordingHook(repo, 'pre-push');
			mainPush = pushAndRecord(repo, readRecording, ['origin', 'main']);
			headPush = pushAndRecord(repo, readRecording, ['origin', 'HEAD:main']);
			parentPush = pushAndRecord(repo, readRecording, ['origin', 'HEAD~:main']);
			annotatedTagPush = pushAndRecord(repo, readRecording, ['origin', 'v1']);
			lightweightTagPush = pushAndRecord(repo, readRecording, ['origin', 'v0']);
			deletionPush = pushAndRecord(repo, readRecording, ['origin', ':side']);
			followTagsPush = pushAndRecord(repo, readRecording, [
				'--follow-tags',
				'origin',
				'main',
			]);
		});
		afterAll(() => {
			removeTempRepo(repo);
		});

		it.skip('a push of main is one line whose local object is HEAD', () => {
			expect(parsePushLines(mainPush.stdin)).toMatchObject([
				{ localObject: head },
			]);
		});

		it.skip('a push of main is checked on HEAD', () => {
			expect(judge(repo, mainPush)).toEqual({ kind: 'check', headSha: head });
		});

		it.skip('the hook’s arguments are the remote’s name and URL', () => {
			expect(mainPush.args).toEqual(['origin', remote]);
		});

		it.skip('HEAD:main is checked on HEAD', () => {
			expect(judge(repo, headPush)).toEqual({ kind: 'check', headSha: head });
		});

		it.skip('HEAD~:main is refused as not HEAD', () => {
			expect(judge(repo, parentPush)).toMatchObject({
				refusals: [{ kind: 'not-head' }],
			});
		});

		it.skip('an annotated tag at HEAD sends the tag object, not HEAD', () => {
			expect(parsePushLines(annotatedTagPush.stdin)[0]?.localObject).not.toBe(
				head,
			);
		});

		it.skip('an annotated tag at HEAD is checked once peeled', () => {
			expect(judge(repo, annotatedTagPush)).toEqual({
				kind: 'check',
				headSha: head,
			});
		});

		it.skip('a lightweight tag at HEAD~ is refused', () => {
			expect(judge(repo, lightweightTagPush)).toMatchObject({
				refusals: [{ kind: 'not-head' }],
			});
		});

		it.skip('a deletion is refused', () => {
			expect(judge(repo, deletionPush)).toMatchObject({
				refusals: [{ kind: 'deletion' }],
			});
		});

		it.skip('--follow-tags sends two lines', () => {
			expect(parsePushLines(followTagsPush.stdin)).toHaveLength(2);
		});

		it.skip('--follow-tags at HEAD is checked once', () => {
			expect(judge(repo, followTagsPush)).toEqual({
				kind: 'check',
				headSha: head,
			});
		});

		it.skip('a new remote ref carries the all-zero remote object', () => {
			expect(parsePushLines(annotatedTagPush.stdin)).toMatchObject([
				{ remoteObject: ZERO },
			]);
		});
	});

	describe('an up-to-date push', () => {
		let repo: TempRepo;
		let status: number | null;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			createBareRemote(repo);
			installRecordingHook(repo, 'pre-push');
			status = push(repo, ['origin', 'main']).status;
		});
		afterAll(() => {
			removeTempRepo(repo);
		});

		it.skip('still runs the hook, which the recording hook refuses', () => {
			expect(status).not.toBe(0);
		});
	});

	describe('refusals through the hook’s own entry', () => {
		let repo: TempRepo;
		let remote: string;
		let remoteBefore: string;
		let parentPush: RunResult;
		let deletionPush: RunResult;
		let tagPush: RunResult;
		let mixedPush: RunResult;
		let upToDatePush: RunResult;

		beforeAll(() => {
			repo = createTempRepo(['pre-push']);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			runGit(repo, ['branch', 'side']);
			remote = createBareRemote(repo);
			writeWorktreeFile(repo, 'b.md', 'b\n');
			runGit(repo, ['add', 'b.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'second']);
			writeWorktreeFile(repo, 'c.md', 'c\n');
			runGit(repo, ['add', 'c.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'third']);
			runGit(repo, ['tag', 'v0', 'HEAD~']);
			remoteBefore = refsOf(repo, remote);
			parentPush = push(repo, ['origin', 'HEAD~:main']);
			deletionPush = push(repo, ['origin', ':side']);
			tagPush = push(repo, ['origin', 'v0']);
			mixedPush = push(repo, ['origin', 'main', 'HEAD~:side']);
			upToDatePush = push(repo, ['origin', 'side']);
		});
		afterAll(() => {
			removeTempRepo(repo);
		});

		it.skip('a push of HEAD~ is refused', () => {
			expect(parentPush.status).not.toBe(0);
		});

		it.skip('the refusal names the remote ref', () => {
			expect(parentPush.stderr).toContain('refs/heads/main');
		});

		it.skip('the refusal names its fix, pushing HEAD', () => {
			expect(parentPush.stderr).toContain('push HEAD');
		});

		it.skip('a deletion is refused, naming --no-verify', () => {
			expect(deletionPush.stderr).toContain('--no-verify');
		});

		it.skip('a tag not at HEAD is refused, naming the tag', () => {
			expect(tagPush.stderr).toContain('refs/tags/v0');
		});

		it.skip('a push mixing HEAD and HEAD~ is refused, naming the refused line', () => {
			expect(mixedPush.stderr).toContain('refs/heads/side');
		});

		it.skip('no refused push moved the remote', () => {
			expect(refsOf(repo, remote)).toBe(remoteBefore);
		});

		it.skip('an up-to-date push passes with one line and no check', () => {
			expect(upToDatePush.status).toBe(0);
		});
	});

	describe('refusals through the entry, exit 3', () => {
		let repo: TempRepo;
		let parent: string;
		let treeTag: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			writeWorktreeFile(repo, 'b.md', 'b\n');
			runGit(repo, ['add', 'b.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'second']);
			parent = revParse(repo, 'HEAD~');
			treeTag = revParse(repo, 'HEAD^{tree}');
		});
		afterAll(() => {
			removeTempRepo(repo);
		});

		it.skip('a line not at HEAD exits 3', () => {
			expect(
				runEntry(
					repo,
					'pre-push.mjs',
					['origin', 'x'],
					{},
					`refs/heads/main ${parent} refs/heads/main ${ZERO}\n`,
				).status,
			).toBe(3);
		});

		it.skip('a deletion exits 3', () => {
			expect(
				runEntry(
					repo,
					'pre-push.mjs',
					['origin', 'x'],
					{},
					`(delete) ${ZERO} refs/heads/side ${parent}\n`,
				).status,
			).toBe(3);
		});

		it.skip('an object that is not a commit exits 3', () => {
			expect(
				runEntry(
					repo,
					'pre-push.mjs',
					['origin', 'x'],
					{},
					`refs/tags/tree ${treeTag} refs/tags/tree ${ZERO}\n`,
				).status,
			).toBe(3);
		});

		it.skip('an object that is not a commit names --no-verify', () => {
			expect(
				runEntry(
					repo,
					'pre-push.mjs',
					['origin', 'x'],
					{},
					`refs/tags/tree ${treeTag} refs/tags/tree ${ZERO}\n`,
				).stderr,
			).toContain('--no-verify');
		});
	});

	describe('runs where the hook cannot finish', () => {
		let repo: TempRepo;
		let other: TempRepo;
		let otherHead: string;
		let outside: string;

		beforeAll(() => {
			repo = createTempRepo([]);
			writeWorktreeFile(repo, 'a.md', 'a\n');
			runGit(repo, ['add', 'a.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'base']);
			other = createTempRepo([]);
			writeWorktreeFile(other, 'o.md', 'o\n');
			runGit(other, ['add', 'o.md']);
			runGit(other, ['commit', '--quiet', '-m', 'other']);
			otherHead = revParse(other, 'HEAD');
			outside = mkdtempSync(path.join(tmpdir(), 'pre-push-outside-'));
		});
		afterAll(() => {
			removeTempRepo(repo);
			removeTempRepo(other);
			rmSync(outside, { recursive: true, force: true });
		});

		it.skip('empty stdin passes', () => {
			expect(
				runEntry(repo, 'pre-push.mjs', ['origin', 'x'], {}, '').status,
			).toBe(0);
		});

		it.skip('empty stdin prints its one line', () => {
			expect(
				runEntry(repo, 'pre-push.mjs', ['origin', 'x'], {}, '').stdout,
			).toContain('nothing to push');
		});

		it.skip('a malformed push line fails closed with 2', () => {
			expect(
				runEntry(repo, 'pre-push.mjs', ['origin', 'x'], {}, 'nonsense\n')
					.status,
			).toBe(2);
		});

		it.skip('outside any repository, a push line fails closed with 2', () => {
			expect(
				runEntry(
					{ root: outside, worktree: outside, hooks: outside },
					'pre-push.mjs',
					['origin', 'x'],
					{},
					`refs/heads/main ${otherHead} refs/heads/main ${ZERO}\n`,
				).status,
			).toBe(2);
		});

		it.skip('an inherited GIT_DIR naming another repository does not redirect the judgement', () => {
			expect(
				runEntry(
					repo,
					'pre-push.mjs',
					['origin', 'x'],
					{ GIT_DIR: path.join(other.worktree, '.git') },
					`refs/heads/main ${otherHead} refs/heads/main ${ZERO}\n`,
				).status,
			).toBe(3);
		});
	});
});

function push(repo: TempRepo, args: string[]): RunResult {
	return runGit(repo, ['push', '--quiet', ...args]);
}

// WHY the recording hook refuses every push: nothing the test pushes lands,
// so each push sees the same remote. The remote holds only `base`, two commits
// behind HEAD, so neither HEAD nor HEAD~ is up to date there.
function pushAndRecord(
	repo: TempRepo,
	readRecording: () => Recording,
	args: string[],
): Recording {
	push(repo, args);
	return readRecording();
}

function revParse(repo: TempRepo, revision: string): string {
	return runGit(repo, ['rev-parse', revision]).stdout.trim();
}

function refsOf(repo: TempRepo, remote: string): string {
	return runGit(repo, ['ls-remote', remote]).stdout;
}

// The judgement the entry makes, from the recorded stdin and facts read from
// the throwaway repository: each non-deletion local object peeled to a commit.
function judge(repo: TempRepo, recording: Recording) {
	const lines: PushLine[] = parsePushLines(recording.stdin);
	const commitOf = Object.fromEntries(
		lines.map((line) => [line.localObject, peel(repo, line.localObject)]),
	);
	return judgePush(lines, { headSha: revParse(repo, 'HEAD'), commitOf });
}

function peel(repo: TempRepo, object: string): string | null {
	const result = runGit(repo, [
		'rev-parse',
		'--verify',
		'--quiet',
		`${object}^{commit}`,
	]);
	return result.status === 0 ? result.stdout.trim() : null;
}

const ZERO = '0'.repeat(40);
