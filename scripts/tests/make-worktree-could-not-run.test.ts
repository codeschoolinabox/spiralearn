import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import MAKE_LOCK_REASON from '../lib/worktree/make-lock-reason.mjs';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	addAgentWorktree,
	addSharedInstall,
	createUnbornSharedTree,
	topLevelOf,
	writeHook,
} from './worktree-repo.js';
import {
	TIMEOUT,
	RIGHT_TO_LEFT_OVERRIDE,
	NOTICE,
	repos,
	sharedTree,
	sharedTreeWithoutInstall,
	make,
	fakeGit,
	expectRefused,
	listing,
	revParse,
} from './make-worktree-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the make command against throwaway repositories', () => {
	describe('could not run (exit 2)', () => {
		it(
			'outside a repository → exit 2, the failed call named on stderr, nothing on stdout',
			() => {
				const repo = sharedTree();
				const outside = path.join(repo.root, 'outside');
				mkdirSync(outside);
				const result = make(repo, ['x'], outside);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'make-worktree: could not run: git rev-parse --show-toplevel failed: fatal: not a git repository (or any of the parent directories): .git\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a base with no commit yet → exit 2, the failed call named, nothing made',
			() => {
				const repo = createUnbornSharedTree();
				repos.push(repo);
				addSharedInstall(repo);
				const result = make(repo, ['x']);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'make-worktree: could not run: git rev-parse --verify --end-of-options HEAD^{commit} failed: fatal: Needed a single revision\n',
				);
				expect(listing(repo)).not.toContain('/.worktrees/');
			},
			TIMEOUT,
		);

		it(
			'a post-checkout hook that exits 1 silently → exit 2, the failed call named, the worktree left registered and locked, with no folder of links',
			() => {
				const repo = sharedTree();
				const tip = revParse(repo, 'refs/heads/main');
				writeHook(repo, 'post-checkout', 'exit 1');
				const result = make(repo, ['x']);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					`make-worktree: could not run: git worktree add --quiet --no-track --lock --reason=${MAKE_LOCK_REASON} -b x .worktrees/x ${tip} failed: exit status 1\n`,
				);
				expect(listing(repo)).toContain(
					`worktree ${topLevelOf(repo)}/.worktrees/x\0`,
				);
				expect(
					existsSync(
						path.join(repo.worktree, '.worktrees', 'x', 'node_modules'),
					),
				).toBe(false);
				expect(listing(repo)).toContain(`\0locked ${MAKE_LOCK_REASON}\0`);
			},
			TIMEOUT,
		);

		it(
			'a shared node_modules/.bin that is a file → exit 2, the error named, the worktree left registered',
			() => {
				const repo = sharedTree();
				const bin = path.join(repo.worktree, 'node_modules', '.bin');
				rmSync(bin, { recursive: true });
				writeFileSync(bin, 'not a folder\n');
				const result = make(repo, ['x']);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					`make-worktree: could not run: ENOTDIR: not a directory, scandir '${topLevelOf(repo)}/node_modules/.bin'\n`,
				);
				expect(listing(repo)).toContain(
					`worktree ${topLevelOf(repo)}/.worktrees/x\0`,
				);
			},
			TIMEOUT,
		);

		it(
			'a post-checkout hook writing two lines to stderr, one holding a right-to-left override → its first line as the cause, escaped',
			() => {
				const repo = sharedTree();
				const tip = revParse(repo, 'refs/heads/main');
				writeHook(
					repo,
					'post-checkout',
					"printf 'hook \\342\\200\\256said no\\nsecond\\n' >&2; exit 1",
				);
				expect(make(repo, ['x']).stderr).toBe(
					`make-worktree: could not run: git worktree add --quiet --no-track --lock --reason=${MAKE_LOCK_REASON} -b x .worktrees/x ${tip} failed: hook \\u{202e}said no\n`,
				);
			},
			TIMEOUT,
		);

		it(
			'a post-checkout hook writing an empty line, then text, to stderr and exiting 1 → the cause names the exit status, not the text',
			() => {
				const repo = sharedTree();
				const tip = revParse(repo, 'refs/heads/main');
				writeHook(repo, 'post-checkout', "printf '\\nsecond\\n' >&2; exit 1");
				expect(make(repo, ['x']).stderr).toBe(
					`make-worktree: could not run: git worktree add --quiet --no-track --lock --reason=${MAKE_LOCK_REASON} -b x .worktrees/x ${tip} failed: exit status 1\n`,
				);
			},
			TIMEOUT,
		);

		it(
			'no git on the PATH → exit 2, the first call named with the spawn error',
			() => {
				const repo = sharedTree();
				const empty = path.join(repo.root, 'empty-bin');
				mkdirSync(empty);
				const result = make(repo, ['x'], repo.worktree, { PATH: empty });
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'make-worktree: could not run: git rev-parse --local-env-vars failed: spawnSync git ENOENT\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a git that exits 7 writing fatal: boom to stderr → exit 2, the first call named with that line',
			() => {
				const repo = sharedTree();
				const result = make(repo, ['x'], repo.worktree, {
					PATH: fakeGit(repo, "echo 'fatal: boom' >&2; exit 7"),
				});
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'make-worktree: could not run: git rev-parse --local-env-vars failed: fatal: boom\n',
				);
			},
			TIMEOUT,
		);

		it(
			'a git killed by SIGTERM → exit 2, the first call named with the signal',
			() => {
				const repo = sharedTree();
				const result = make(repo, ['x'], repo.worktree, {
					PATH: fakeGit(repo, 'kill -TERM $$'),
				});
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					'make-worktree: could not run: git rev-parse --local-env-vars failed: signal SIGTERM\n',
				);
			},
			TIMEOUT,
		);

		it(
			'.worktrees a regular file → exit 2, the error named, nothing made',
			() => {
				const repo = sharedTree();
				writeFileSync(path.join(repo.worktree, '.worktrees'), 'not a folder\n');
				const result = make(repo, ['x']);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					`make-worktree: could not run: ENOTDIR: not a directory, lstat '${topLevelOf(repo)}/.worktrees/x'\n`,
				);
				expect(listing(repo)).not.toContain('/.worktrees/');
			},
			TIMEOUT,
		);

		it(
			'a shared node_modules that is a file → exit 2, the error named, nothing made',
			() => {
				const repo = sharedTreeWithoutInstall();
				writeFileSync(
					path.join(repo.worktree, 'node_modules'),
					'not a folder\n',
				);
				const result = make(repo, ['x']);
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toBe(
					`make-worktree: could not run: ENOTDIR: not a directory, scandir '${topLevelOf(repo)}/node_modules'\n`,
				);
				expect(listing(repo)).not.toContain('/.worktrees/');
			},
			TIMEOUT,
		);
	});

	describe('the make lock', () => {
		it(
			'the made worktree holds the make lock: its listing record says locked with the make reason',
			() => {
				const repo = sharedTree();
				expect(make(repo, ['x']).status).toBe(0);
				const record = listing(repo)
					.split('\0\0')
					.find((entry) =>
						entry.startsWith(`worktree ${topLevelOf(repo)}/.worktrees/x\0`),
					);
				expect(record?.split('\0')).toContain(`locked ${MAKE_LOCK_REASON}`);
			},
			TIMEOUT,
		);

		it(
			'git refuses a single --force removal of the made worktree, which stays',
			() => {
				const repo = sharedTree();
				expect(make(repo, ['x']).status).toBe(0);
				const refused = runGit(repo, [
					'worktree',
					'remove',
					'--force',
					'.worktrees/x',
				]);
				expect(refused.status).not.toBe(0);
				expect(existsSync(path.join(repo.worktree, '.worktrees', 'x'))).toBe(
					true,
				);
			},
			TIMEOUT,
		);
	});

	describe('printed', () => {
		it(
			'a top level holding a quote and a right-to-left override → quoted for a shell, the override escaped',
			() => {
				const repo = sharedTree(`it's ${RIGHT_TO_LEFT_OVERRIDE}repo`);
				const tip = revParse(repo, 'refs/heads/main');
				const top = topLevelOf(repo).replace(
					RIGHT_TO_LEFT_OVERRIDE,
					'\\u{202e}',
				);
				expect(make(repo, ['x']).stdout).toBe(
					`make-worktree: made '${top.replace("'", "'\\''")}/.worktrees/x'\n` +
						`make-worktree: branch x, from refs/heads/main at ${tip}\n` +
						NOTICE,
				);
			},
			TIMEOUT,
		);

		it(
			'a refusal naming a top level that holds a right-to-left override → the override escaped',
			() => {
				const repo = sharedTree(`${RIGHT_TO_LEFT_OVERRIDE}repo`);
				const inside = addAgentWorktree(repo, 'y');
				const top = topLevelOf(repo).replace(
					RIGHT_TO_LEFT_OVERRIDE,
					'\\u{202e}',
				);
				const result = expectRefused(repo, ['x'], ['nested'], inside);
				expect(result.stdout).toContain(
					`make-worktree: refused (nested): the shared tree, ${top}/.worktrees/y, is itself under a .worktrees/ folder\n`,
				);
			},
			TIMEOUT,
		);
	});
});
