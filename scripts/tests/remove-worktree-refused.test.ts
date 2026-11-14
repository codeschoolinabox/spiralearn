import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit } from './temp-repo.js';
import { addAgentWorktree, commitIn } from './worktree-repo.js';
import {
	TIMEOUT,
	repos,
	sharedTree,
	remove,
	gitShim,
	expectRefused,
	refusalKinds,
	gitCalls,
	subcommands,
} from './remove-worktree-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the remove command against throwaway repositories', () => {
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
});
