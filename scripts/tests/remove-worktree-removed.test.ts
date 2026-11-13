import {
	existsSync,
	mkdirSync,
	readFileSync,
	renameSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	addAgentWorktree,
	commitIn,
	shimPath,
	subcommandOf,
	topLevelOf,
} from './worktree-repo.js';
import {
	TIMEOUT,
	repos,
	sharedTree,
	remove,
	gitShim,
	gitCalls,
	subcommands,
	listing,
	revParse,
} from './remove-worktree-repo.js';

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
});
