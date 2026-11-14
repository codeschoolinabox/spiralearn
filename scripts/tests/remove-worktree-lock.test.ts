import { existsSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import MAKE_LOCK_REASON from '../lib/worktree/make-lock-reason.mjs';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	addAgentWorktree,
	commitIn,
	readCalls,
	subcommandOf,
	topLevelOf,
} from './worktree-repo.js';
import {
	TIMEOUT,
	RIGHT_TO_LEFT_OVERRIDE,
	repos,
	sharedTree,
	remove,
	gitShim,
	expectRefused,
	makeLock,
	gitCalls,
	subcommands,
	listing,
	revParse,
	outsideTheWorktree,
} from './remove-worktree-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the remove command against throwaway repositories', () => {
	describe('the make lock', () => {
		it(
			'a merged, clean worktree holding the make lock → exit 0, removed, its branch kept',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				makeLock(repo, 'x');
				const tip = revParse(repo, 'refs/heads/x');
				const result = remove(repo, ['x']);
				expect(result.status).toBe(0);
				expect(result.stdout).toBe(
					`remove-worktree: removed '${topLevelOf(repo)}/.worktrees/x'\n` +
						'remove-worktree: branch x left in place\n',
				);
				expect(result.stderr).toBe('');
				expect(listing(repo)).not.toContain(`${topLevelOf(repo)}/.worktrees/x`);
				expect(existsSync(worktree)).toBe(false);
				expect(revParse(repo, 'refs/heads/x')).toBe(tip);
			},
			TIMEOUT,
		);

		it(
			'unlock, then remove: two worktree calls, in that order, neither forced',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				makeLock(repo, 'x');
				remove(repo, ['x']);
				const writes = gitCalls(repo)
					.filter((call) => subcommandOf(call.argv) === 'worktree')
					.map((call) => call.argv.slice(-3))
					.filter(([, verb]) => verb === 'unlock' || verb === 'remove');
				expect(writes).toEqual([
					['worktree', 'unlock', '.worktrees/x'],
					['worktree', 'remove', '.worktrees/x'],
				]);
			},
			TIMEOUT,
		);

		it(
			'an unlocked worktree → no unlock call',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				remove(repo, ['x']);
				expect(
					gitCalls(repo).filter((call) => call.argv.includes('unlock')),
				).toEqual([]);
			},
			TIMEOUT,
		);

		it(
			'the make lock with its folder gone → removed and unregistered',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				makeLock(repo, 'x');
				renameSync(worktree, path.join(repo.root, 'aside'));
				expect(remove(repo, ['x']).status).toBe(0);
				expect(listing(repo)).not.toContain(`${topLevelOf(repo)}/.worktrees/x`);
			},
			TIMEOUT,
		);

		it(
			'git refuses the unlock → exit 2, the cause named, still locked with the make lock',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				makeLock(repo, 'x');
				const result = remove(
					repo,
					['x'],
					repo.worktree,
					gitShim(repo, `case " $* " in *" worktree unlock "*) exit 1 ;; esac`),
				);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'remove-worktree: could not run: git worktree unlock .worktrees/x failed: exit status 1\n',
				);
				expect(existsSync(worktree)).toBe(true);
				expect(listing(repo)).toContain(`locked ${MAKE_LOCK_REASON}`);
			},
			TIMEOUT,
		);

		it(
			'git refuses the removal after the unlock → exit 2, the worktree kept and left unlocked',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				makeLock(repo, 'x');
				const result = remove(
					repo,
					['x'],
					repo.worktree,
					gitShim(repo, `case " $* " in *" worktree remove "*) exit 1 ;; esac`),
				);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'remove-worktree: could not run: git worktree remove .worktrees/x failed: exit status 1\n',
				);
				expect(existsSync(worktree)).toBe(true);
				expect(listing(repo)).toContain(`${topLevelOf(repo)}/.worktrees/x`);
				expect(listing(repo)).not.toContain('\u0000locked');
			},
			TIMEOUT,
		);

		it(
			'never on the make-lock path: no --force or -f, no branch subcommand, no npm call, nothing outside .worktrees/x',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				makeLock(repo, 'x');
				const before = outsideTheWorktree(repo);
				expect(remove(repo, ['x']).status).toBe(0);
				expect(
					gitCalls(repo).filter((call) =>
						call.argv.some((arg) => arg === '-f' || arg.startsWith('--force')),
					),
				).toEqual([]);
				expect(subcommands(repo)).not.toContain('branch');
				expect(
					readCalls(repo).filter((call) => call.command !== 'git'),
				).toEqual([]);
				expect(outsideTheWorktree(repo)).toEqual(before);
			},
			TIMEOUT,
		);

		it(
			'a lock with any other reason → refused (locked), the lock left in place',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				runGit(repo, [
					'worktree',
					'lock',
					'--reason',
					`${MAKE_LOCK_REASON}-x`,
					'.worktrees/x',
				]);
				expectRefused(repo, ['x'], ['locked']);
				expect(listing(repo)).toContain(`locked ${MAKE_LOCK_REASON}-x`);
				expect(
					gitCalls(repo).filter((call) => call.argv.includes('unlock')),
				).toEqual([]);
			},
			TIMEOUT,
		);
	});

	describe('never', () => {
		it(
			'across a removal and a refusal, no git call carries --force or -f, or the branch subcommand',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				addAgentWorktree(repo, 'y');
				runGit(repo, ['worktree', 'lock', '.worktrees/y']);
				remove(repo, ['x']);
				remove(repo, ['y']);
				const calls = gitCalls(repo);
				expect(calls.length).toBeGreaterThan(0);
				expect(
					calls.filter((call) =>
						call.argv.some((arg) => arg === '-f' || arg.startsWith('--force')),
					),
				).toEqual([]);
				expect(subcommands(repo)).not.toContain('branch');
			},
			TIMEOUT,
		);

		it(
			'no npm or npx call',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				remove(repo, ['x']);
				expect(
					readCalls(repo).filter((call) => call.command !== 'git'),
				).toEqual([]);
			},
			TIMEOUT,
		);

		it(
			'a removal changes no path outside .worktrees/x, and no ref',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				const before = outsideTheWorktree(repo);
				remove(repo, ['x']);
				expect(outsideTheWorktree(repo)).toEqual(before);
			},
			TIMEOUT,
		);
	});

	describe('printed', () => {
		it(
			'a top level holding a quote and a right-to-left override → quoted for a shell, the override escaped',
			() => {
				const repo = sharedTree(`it's ${RIGHT_TO_LEFT_OVERRIDE}repo`);
				addAgentWorktree(repo, 'x');
				const top = topLevelOf(repo).replace(
					RIGHT_TO_LEFT_OVERRIDE,
					'\\u{202e}',
				);
				expect(remove(repo, ['x']).stdout).toBe(
					`remove-worktree: removed '${top.replace("'", "'\\''")}/.worktrees/x'\n` +
						'remove-worktree: branch x left in place\n',
				);
			},
			TIMEOUT,
		);

		it(
			'an uncommitted path holding a line feed and a right-to-left override → named escaped, on one line',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				writeFileSync(
					path.join(worktree, `e\n${RIGHT_TO_LEFT_OVERRIDE}.txt`),
					'n\n',
				);
				const result = expectRefused(repo, ['x'], ['unclean']);
				expect(result.stdout).toContain(
					'remove-worktree: refused (unclean): uncommitted in .worktrees/x: e\\u{a}\\u{202e}.txt\n',
				);
			},
			TIMEOUT,
		);
	});

	describe('the isolated git environment', () => {
		it(
			"an inherited GIT_DIR naming another repository → ignored, this tree's worktree removed",
			() => {
				const repo = sharedTree();
				const other = sharedTree('other');
				addAgentWorktree(repo, 'x');
				const result = remove(repo, ['x'], repo.worktree, {
					GIT_DIR: path.join(other.worktree, '.git'),
				});
				expect(result.status).toBe(0);
				expect(listing(repo)).not.toContain(`${topLevelOf(repo)}/.worktrees/x`);
			},
			TIMEOUT,
		);

		it(
			'a core.fsmonitor hook in the configuration → never run',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				const hook = path.join(repo.root, 'fsmonitor-hook');
				const ran = path.join(repo.root, 'fsmonitor-ran');
				writeFileSync(hook, `#!/bin/sh\ntouch '${ran}'\n`, { mode: 0o755 });
				runGit(repo, ['config', 'core.fsmonitor', hook]);
				writeFileSync(path.join(worktree, 'new.txt'), 'n\n');
				remove(repo, ['x']);
				expect(existsSync(ran)).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'a replace ref grafting the branch into the base → ignored, not-merged',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				commitIn(repo, worktree, 'b.txt', 'b\n');
				const tree = revParse(repo, 'refs/heads/main^{tree}');
				const fake = runGit(repo, [
					'commit-tree',
					'-p',
					revParse(repo, 'refs/heads/x'),
					'-m',
					'fake',
					tree,
				]).stdout.trim();
				runGit(repo, ['replace', revParse(repo, 'refs/heads/main'), fake]);
				expectRefused(repo, ['x'], ['not-merged']);
			},
			TIMEOUT,
		);

		it(
			'status.showUntrackedFiles=no in the configuration, an untracked file in the worktree → unclean, the file kept',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				runGit(repo, ['config', 'status.showUntrackedFiles', 'no']);
				writeFileSync(path.join(worktree, 'precious.txt'), 'p\n');
				expectRefused(repo, ['x'], ['unclean']);
				expect(existsSync(path.join(worktree, 'precious.txt'))).toBe(true);
			},
			TIMEOUT,
		);
	});
});
