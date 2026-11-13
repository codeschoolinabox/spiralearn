import {
	existsSync,
	mkdirSync,
	readFileSync,
	renameSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import MAKE_LOCK_REASON from '../lib/worktree/make-lock-reason.mjs';

import {
	removeTempRepo,
	runGit,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';
import {
	addAgentWorktree,
	commitIn,
	createSharedTree,
	readCalls,
	runWorktreeEntry,
	shimPath,
	snapshot,
	subcommandOf,
	topLevelOf,
} from './worktree-repo.js';

// Each case runs the entry once and git a dozen times; a loaded machine needs
// headroom.
const TIMEOUT = 30_000;

const RIGHT_TO_LEFT_OVERRIDE = String.fromCodePoint(0x202e);

const repos: TempRepo[] = [];

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the remove command against throwaway repositories', () => {
	describe('removed (exit 0)', () => {
		it(
			'a merged, clean, unlocked agent worktree → exit 0, its registration and folder gone, its branch kept',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				const tip = revParse(repo, 'refs/heads/x');
				expect(remove(repo, ['x']).status).toBe(0);
				expect(listing(repo)).not.toContain(`${topLevelOf(repo)}/.worktrees/x`);
				expect(existsSync(worktree)).toBe(false);
				expect(revParse(repo, 'refs/heads/x')).toBe(tip);
			},
			TIMEOUT,
		);

		it(
			'its folder of links, .bin a link too → the decoy they point into is intact',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				remove(repo, ['x']);
				expect(
					readFileSync(
						path.join(repo.root, 'decoy', 'pkg', 'index.js'),
						'utf8',
					),
				).toBe('kept\n');
				expect(
					readFileSync(path.join(repo.root, 'decoy', 'bin', 'tool'), 'utf8'),
				).toBe('#!/bin/sh\n');
			},
			TIMEOUT,
		);

		it(
			'git removes it: one call, worktree remove .worktrees/x, made while the folder still existed',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				remove(repo, ['x']);
				const removals = gitCalls(repo)
					.filter((call) => subcommandOf(call.argv) === 'worktree')
					.filter((call) => call.argv.includes('remove'));
				expect(removals.map((call) => call.argv.slice(-3))).toEqual([
					['worktree', 'remove', '.worktrees/x'],
				]);
				expect(removals[0].lastArgumentExisted).toBe(true);
			},
			TIMEOUT,
		);

		it(
			'prints the removed path, quoted, and the branch left in place; nothing on stderr',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				const result = remove(repo, ['x']);
				expect(result.stdout).toBe(
					`remove-worktree: removed '${topLevelOf(repo)}/.worktrees/x'\n` +
						'remove-worktree: branch x left in place\n',
				);
				expect(result.stderr).toBe('');
			},
			TIMEOUT,
		);

		it(
			'a branch the base has moved past → removed',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				commitIn(repo, repo.worktree, 'b.txt', 'b\n');
				expect(remove(repo, ['x']).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'registered with its folder gone → removed and unregistered, with no status call',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				renameSync(worktree, path.join(repo.root, 'aside'));
				expect(remove(repo, ['x']).status).toBe(0);
				expect(listing(repo)).not.toContain(`${topLevelOf(repo)}/.worktrees/x`);
				expect(subcommands(repo)).not.toContain('status');
			},
			TIMEOUT,
		);
	});

	describe('refused (exit 3), nothing changed', () => {
		it.each([
			['no argument', [], ['invocation']],
			['two arguments', ['x', 'y'], ['invocation']],
			['a name the parser refuses', ['-x'], ['bad-name']],
		])(
			'%s → refused before git is asked anything',
			(_label, args, kinds) => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				expectRefused(repo, args, kinds);
				expect(gitCalls(repo)).toEqual([]);
			},
			TIMEOUT,
		);

		it(
			'a name git refuses (a..b) → bad-name, with what else applies',
			() => {
				const repo = sharedTree();
				expectRefused(
					repo,
					['a..b'],
					['bad-name', 'not-a-worktree', 'not-merged'],
				);
			},
			TIMEOUT,
		);

		it(
			'run from inside an agent worktree → nested, with what else applies',
			() => {
				const repo = sharedTree();
				const inside = addAgentWorktree(repo, 'y');
				expectRefused(
					repo,
					['x'],
					['nested', 'not-a-worktree', 'not-merged'],
					inside,
				);
			},
			TIMEOUT,
		);

		it(
			"the shared tree's HEAD detached → detached, and whether it merged unreadable",
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				runGit(repo, ['checkout', '--quiet', '--detach']);
				const result = expectRefused(repo, ['x'], ['detached', 'not-merged']);
				expect(result.stdout).toContain(
					'remove-worktree: refused (not-merged): whether the branch x is merged into the base could not be read\n',
				);
			},
			TIMEOUT,
		);

		it(
			'no worktree registered at .worktrees/x, the branch existing → not-a-worktree',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				const result = expectRefused(repo, ['x'], ['not-a-worktree']);
				expect(result.stdout).toContain(
					'remove-worktree: refused (not-a-worktree): no worktree is registered at .worktrees/x\n',
				);
			},
			TIMEOUT,
		);

		it(
			'the worktree at .worktrees/x on another branch → not-a-worktree',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				runGit(repo, [
					'worktree',
					'add',
					'--quiet',
					'.worktrees/x',
					'-b',
					'other',
				]);
				const result = expectRefused(repo, ['x'], ['not-a-worktree']);
				expect(result.stdout).toContain(
					'remove-worktree: refused (not-a-worktree): the worktree at .worktrees/x is not on the branch x\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a detached worktree at .worktrees/x → not-a-worktree',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				runGit(repo, [
					'worktree',
					'add',
					'--quiet',
					'--detach',
					'.worktrees/x',
				]);
				expectRefused(repo, ['x'], ['not-a-worktree']);
			},
			TIMEOUT,
		);

		it(
			'a stray folder at .worktrees/x that git has not registered → not-a-worktree, with no status call',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				mkdirSync(path.join(repo.worktree, '.worktrees', 'x'), {
					recursive: true,
				});
				writeFileSync(
					path.join(repo.worktree, '.worktrees', 'x', 'note.txt'),
					'n\n',
				);
				expectRefused(repo, ['x'], ['not-a-worktree']);
				expect(subcommands(repo)).not.toContain('status');
			},
			TIMEOUT,
		);

		it(
			'locked, its reason holding a line break → locked',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				runGit(repo, [
					'worktree',
					'lock',
					'--reason',
					'held\nby test',
					'.worktrees/x',
				]);
				const result = expectRefused(repo, ['x'], ['locked']);
				expect(result.stdout).toContain(
					'remove-worktree: refused (locked): git has the worktree at .worktrees/x locked\n' +
						'remove-worktree:   fix: ask the human: `git worktree unlock .worktrees/x` lifts the lock, then run the command again\n',
				);
			},
			TIMEOUT,
		);

		it(
			'an untracked, a modified and a staged path → unclean, each named',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				writeFileSync(path.join(worktree, 'new.txt'), 'n\n');
				writeFileSync(path.join(worktree, 'a.txt'), 'changed\n');
				writeFileSync(path.join(worktree, 's.txt'), 's\n');
				runGit(repo, ['-C', worktree, 'add', '--', 's.txt']);
				const result = expectRefused(repo, ['x'], ['unclean']);
				expect(result.stdout).toContain(
					'remove-worktree: refused (unclean): uncommitted in .worktrees/x: a.txt, s.txt, new.txt\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a status listing longer than 1 MiB → unclean, not a failed call',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				const listingFile = path.join(repo.root, 'long-status');
				// WHY short names: the refusal names every path, and the helper that
				// runs the entry captures at most 1 MiB; at 8 bytes a record and 6 a
				// printed path, the listing passes 1 MiB while the refusal stays under it.
				writeFileSync(
					listingFile,
					Array.from(
						{ length: 135_000 },
						(_unused, index) => `?? ${index.toString(36).padStart(4, '0')}\0`,
					).join(''),
				);
				const result = remove(
					repo,
					['x'],
					repo.worktree,
					gitShim(
						repo,
						`case " $* " in *" status "*) cat '${listingFile}'; exit 0 ;; esac`,
					),
				);
				expect(result.status).toBe(3);
				expect(refusalKinds(result.stdout)).toEqual(['unclean']);
				expect(result.stdout).toContain(
					`remove-worktree: refused (unclean): uncommitted in .worktrees/x: 0000, 0001, `,
				);
				expect(result.stderr).toBe('');
				expect(existsSync(path.join(repo.worktree, '.worktrees', 'x'))).toBe(
					true,
				);
			},
			TIMEOUT,
		);

		it(
			'the branch adds a commit the base lacks → not-merged',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				commitIn(repo, worktree, 'b.txt', 'b\n');
				const result = expectRefused(repo, ['x'], ['not-merged']);
				expect(result.stdout).toContain(
					'remove-worktree: refused (not-merged): the branch x has commits the base, refs/heads/main, lacks\n',
				);
			},
			TIMEOUT,
		);

		it(
			'locked, unclean and not merged at once → every refusal, in that order',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				commitIn(repo, worktree, 'b.txt', 'b\n');
				writeFileSync(path.join(worktree, 'new.txt'), 'n\n');
				runGit(repo, ['worktree', 'lock', '.worktrees/x']);
				expectRefused(repo, ['x'], ['locked', 'unclean', 'not-merged']);
			},
			TIMEOUT,
		);
	});

	describe('could not run (exit 2)', () => {
		it(
			'outside a repository → exit 2, the failed call named on stderr, nothing on stdout',
			() => {
				const repo = sharedTree();
				const outside = path.join(repo.root, 'outside');
				mkdirSync(outside);
				const result = remove(repo, ['x'], outside);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'remove-worktree: could not run: git rev-parse --show-toplevel failed: fatal: not a git repository (or any of the parent directories): .git\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a git found by PATH that refuses the removal with an empty first stderr line → exit 2, the cause its exit status',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				const refusingBin = path.join(repo.root, 'refusing-bin');
				mkdirSync(refusingBin);
				writeFileSync(
					path.join(refusingBin, 'git'),
					[
						'#!/bin/sh',
						`case " $* " in *" worktree remove "*) printf '\\nsaid no\\n' >&2; exit 1 ;; esac`,
						`exec '${repo.root}/shims/git' "$@"`,
						'',
					].join('\n'),
					{ mode: 0o755 },
				);
				const result = remove(repo, ['x'], repo.worktree, {
					PATH: `${refusingBin}${path.delimiter}${shimPath(repo)}`,
				});
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'remove-worktree: could not run: git worktree remove .worktrees/x failed: exit status 1\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a git killed by a signal while listing the status → exit 2, the cause its signal, the worktree kept',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				writeFileSync(path.join(worktree, 'new.txt'), 'n\n');
				const result = remove(
					repo,
					['x'],
					repo.worktree,
					gitShim(repo, `case " $* " in *" status "*) kill -KILL $$ ;; esac`),
				);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'remove-worktree: could not run: git --no-optional-locks status --porcelain=v1 -z --untracked-files=all --ignore-submodules=none --no-renames failed: signal SIGKILL\n',
				);
				expect(existsSync(path.join(worktree, 'new.txt'))).toBe(true);
			},
			TIMEOUT,
		);

		it(
			'no git on PATH → exit 2, the cause the error of the git that could not be started',
			() => {
				const repo = sharedTree();
				addAgentWorktree(repo, 'x');
				const emptyBin = path.join(repo.root, 'empty-bin');
				mkdirSync(emptyBin);
				const result = remove(repo, ['x'], repo.worktree, { PATH: emptyBin });
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'remove-worktree: could not run: git rev-parse --local-env-vars failed: spawnSync git ENOENT\n',
				);
			},
			TIMEOUT,
		);

		it(
			'git exiting 128 on the merge test → exit 2, the cause its first stderr line, the worktree kept',
			() => {
				const repo = sharedTree();
				const worktree = addAgentWorktree(repo, 'x');
				const result = remove(
					repo,
					['x'],
					repo.worktree,
					gitShim(
						repo,
						`case " $* " in *" merge-base "*) echo 'fatal: boom' >&2; exit 128 ;; esac`,
					),
				);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toMatch(
					/^remove-worktree: could not run: git merge-base --is-ancestor [0-9a-f]+ [0-9a-f]+ failed: fatal: boom\n$/,
				);
				expect(existsSync(worktree)).toBe(true);
			},
			TIMEOUT,
		);

		it(
			'.worktrees a regular file → exit 2, the cause the file system error, not a worktree folder gone',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				writeFileSync(path.join(repo.worktree, '.worktrees'), 'f\n');
				const result = remove(repo, ['x']);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toMatch(
					/^remove-worktree: could not run: ENOTDIR/,
				);
			},
			TIMEOUT,
		);
	});

	// S4 slice (make lock): the worker unskips this block
	describe.skip('the make lock', () => {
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

function sharedTree(folderName?: string): TempRepo {
	const repo = createSharedTree(folderName);
	repos.push(repo);
	return repo;
}

function remove(
	repo: TempRepo,
	args: string[],
	cwd = repo.worktree,
	extraEnv: Record<string, string> = {},
): RunResult {
	// WHY LC_ALL=C: a git built with gettext translates its messages, and one
	// row expects git's own English line.
	return runWorktreeEntry(repo, 'remove-worktree.mjs', args, cwd, {
		PATH: shimPath(repo),
		LC_ALL: 'C',
		...extraEnv,
	});
}

/**
 * An environment whose `PATH` finds a `git` that runs `line` first, then the
 * recording shim.
 */
function gitShim(repo: TempRepo, line: string): Record<string, string> {
	const bin = path.join(repo.root, 'fake-bin');
	mkdirSync(bin);
	writeFileSync(
		path.join(bin, 'git'),
		['#!/bin/sh', line, `exec '${repo.root}/shims/git' "$@"`, ''].join('\n'),
		{ mode: 0o755 },
	);
	return { PATH: `${bin}${path.delimiter}${shimPath(repo)}` };
}

/** Runs the command, expects exit 3 with exactly these refusals, in order, and nothing changed. */
function expectRefused(
	repo: TempRepo,
	args: string[],
	kinds: string[],
	cwd = repo.worktree,
): RunResult {
	const before = snapshot(repo);
	const result = remove(repo, args, cwd);
	expect(result.status).toBe(3);
	expect(refusalKinds(result.stdout)).toEqual(kinds);
	expect(snapshot(repo)).toBe(before);
	return result;
}

function refusalKinds(stdout: string): string[] {
	return [
		...stdout.matchAll(/^remove-worktree: refused \(([a-z-]+)\): /gm),
	].map((match) => match[1]);
}

/** Locks the agent worktree `branch` with the make lock's reason. */
function makeLock(repo: TempRepo, branch: string): void {
	runGit(repo, [
		'worktree',
		'lock',
		'--reason',
		MAKE_LOCK_REASON,
		`.worktrees/${branch}`,
	]);
}

function gitCalls(repo: TempRepo) {
	return readCalls(repo).filter((call) => call.command === 'git');
}

function subcommands(repo: TempRepo) {
	return gitCalls(repo).map((call) => subcommandOf(call.argv));
}

function listing(repo: TempRepo): string {
	return runGit(repo, ['worktree', 'list', '--porcelain', '-z']).stdout;
}

function revParse(repo: TempRepo, revision: string): string {
	return runGit(repo, ['rev-parse', '--verify', revision]).stdout.trim();
}

/** The snapshot's refs and every path not under `.worktrees/x`. */
function outsideTheWorktree(repo: TempRepo) {
	const { refs, paths } = JSON.parse(snapshot(repo)) as {
		refs: string;
		paths: string[];
	};
	const worktree = path.join(repo.worktree, '.worktrees', 'x');
	return {
		refs,
		paths: paths.filter((entry) => !entry.split(' ')[1].startsWith(worktree)),
	};
}
