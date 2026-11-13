import {
	appendFileSync,
	existsSync,
	lstatSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	readlinkSync,
	rmSync,
	symlinkSync,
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
	addSharedInstall,
	commitIn,
	createSharedTree,
	createUnbornSharedTree,
	readCalls,
	runWorktreeEntry,
	shimPath,
	snapshot,
	subcommandOf,
	topLevelOf,
	writeHook,
	writeLocalSettings,
} from './worktree-repo.js';

// Each case runs the entry once and git a dozen times; a loaded machine needs
// headroom.
const TIMEOUT = 30_000;

const RIGHT_TO_LEFT_OVERRIDE = String.fromCodePoint(0x202e);

const NOTICE =
	"make-worktree: notice: the shared tree's .claude/settings.local.json lacks the governance exclude, so a session launched there that reads under .worktrees/ also loads this worktree's CLAUDE.md and AGENTS.md; the line is the human's to add (scripts/README.md § Agent worktrees, governance exclude)\n";

const EXCLUDE = '{ "claudeMdExcludes": ["**/.worktrees/**"] }\n';

const repos: TempRepo[] = [];

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the make command against throwaway repositories', () => {
	describe('made (exit 0)', () => {
		it(
			"a shared tree on main with an install → registered at .worktrees/x on refs/heads/x at the base's tip, with no upstream",
			() => {
				const repo = sharedTree();
				const tip = revParse(repo, 'refs/heads/main');
				expect(make(repo, ['x']).status).toBe(0);
				expect(listing(repo)).toContain(
					`worktree ${topLevelOf(repo)}/.worktrees/x\0HEAD ${tip}\0branch refs/heads/x\0`,
				);
				expect(
					runGit(repo, ['for-each-ref', '--format=%(upstream)', 'refs/heads/x'])
						.stdout,
				).toBe('\n');
				expect(
					runGit(repo, ['config', '--get-regexp', '^branch\\.x\\.']).status,
				).toBe(1);
			},
			TIMEOUT,
		);

		it(
			"its folder of links: each entry linked by its absolute path, .bin a folder of the shared links' own targets, the caches left out",
			() => {
				const repo = sharedTree();
				make(repo, ['x']);
				const modules = path.join(
					repo.worktree,
					'.worktrees',
					'x',
					'node_modules',
				);
				const shared = path.join(topLevelOf(repo), 'node_modules');
				expect(readdirSync(modules).sort()).toEqual([
					'.bin',
					'.package-lock.json',
					'@scope',
					'pkg',
				]);
				for (const entry of ['.package-lock.json', '@scope', 'pkg']) {
					expect(readlinkSync(path.join(modules, entry))).toBe(
						path.join(shared, entry),
					);
				}
				expect(lstatSync(path.join(modules, '.bin')).isDirectory()).toBe(true);
				expect(readdirSync(path.join(modules, '.bin'))).toEqual(['tool']);
				expect(readlinkSync(path.join(modules, '.bin', 'tool'))).toBe(
					'../pkg/tool.js',
				);
			},
			TIMEOUT,
		);

		// S3 slice (make lock): the worker unskips the four `it.skip` rows of
		// this file and the make-lock block below
		it.skip(
			"git makes it: one call, worktree add --quiet --no-track --lock --reason=<the make lock's> -b x .worktrees/x <the base's tip>",
			() => {
				const repo = sharedTree();
				const tip = revParse(repo, 'refs/heads/main');
				make(repo, ['x']);
				const worktreeCalls = gitCalls(repo).filter(
					(call) => subcommandOf(call.argv) === 'worktree',
				);
				expect(worktreeCalls.map((call) => call.argv)).toEqual([
					[
						'--no-replace-objects',
						'-c',
						'core.fsmonitor=false',
						'worktree',
						'add',
						'--quiet',
						'--no-track',
						'--lock',
						`--reason=${MAKE_LOCK_REASON}`,
						'-b',
						'x',
						'.worktrees/x',
						tip,
					],
				]);
			},
			TIMEOUT,
		);

		it(
			'the ignore rule is asked of git once: check-ignore -v -z --stdin, with no path argument',
			() => {
				const repo = sharedTree();
				make(repo, ['x']);
				const ignoreCalls = gitCalls(repo).filter(
					(call) => subcommandOf(call.argv) === 'check-ignore',
				);
				expect(ignoreCalls.map((call) => call.argv)).toEqual([
					[
						'--no-replace-objects',
						'-c',
						'core.fsmonitor=false',
						'check-ignore',
						'-v',
						'-z',
						'--stdin',
					],
				]);
			},
			TIMEOUT,
		);

		it(
			'prints the made path, quoted, the branch, the base and its tip, then the notice; nothing on stderr',
			() => {
				const repo = sharedTree();
				const tip = revParse(repo, 'refs/heads/main');
				const result = make(repo, ['x']);
				expect(result.stdout).toBe(
					`make-worktree: made '${topLevelOf(repo)}/.worktrees/x'\n` +
						`make-worktree: branch x, from refs/heads/main at ${tip}\n` +
						NOTICE,
				);
				expect(result.stderr).toBe('');
			},
			TIMEOUT,
		);

		it(
			'the governance exclude in place → no notice',
			() => {
				const repo = sharedTree();
				writeLocalSettings(repo, EXCLUDE);
				const tip = revParse(repo, 'refs/heads/main');
				expect(make(repo, ['x']).stdout).toBe(
					`make-worktree: made '${topLevelOf(repo)}/.worktrees/x'\n` +
						`make-worktree: branch x, from refs/heads/main at ${tip}\n`,
				);
			},
			TIMEOUT,
		);

		it(
			'no ref changes but refs/heads/x added, and no path outside .worktrees/x but the .worktrees folder git makes',
			() => {
				const repo = sharedTree();
				const before = outsideTheWorktree(repo);
				make(repo, ['x']);
				expect(outsideTheWorktree(repo)).toEqual(before);
			},
			TIMEOUT,
		);

		it(
			'run from a subfolder of the shared tree → made at <top>/.worktrees/x',
			() => {
				const repo = sharedTree();
				const sub = path.join(repo.worktree, 'sub');
				mkdirSync(sub);
				expect(make(repo, ['x'], sub).status).toBe(0);
				expect(listing(repo)).toContain(
					`worktree ${topLevelOf(repo)}/.worktrees/x\0`,
				);
				expect(existsSync(path.join(sub, '.worktrees'))).toBe(false);
			},
			TIMEOUT,
		);

		it(
			"run from a subfolder → each linked entry's target is <top>/node_modules/<entry>, not the current folder's",
			() => {
				const repo = sharedTree();
				const sub = path.join(repo.worktree, 'sub');
				mkdirSync(sub);
				make(repo, ['x'], sub);
				expect(
					readlinkSync(
						path.join(
							topLevelOf(repo),
							'.worktrees',
							'x',
							'node_modules',
							'pkg',
						),
					),
				).toBe(path.join(topLevelOf(repo), 'node_modules', 'pkg'));
			},
			TIMEOUT,
		);

		it(
			'run from a subfolder, the exclude in place → the made line names <top>/.worktrees/x, and no notice',
			() => {
				const repo = sharedTree();
				writeLocalSettings(repo, EXCLUDE);
				const sub = path.join(repo.worktree, 'sub');
				mkdirSync(sub);
				const tip = revParse(repo, 'refs/heads/main');
				expect(make(repo, ['x'], sub).stdout).toBe(
					`make-worktree: made '${topLevelOf(repo)}/.worktrees/x'\n` +
						`make-worktree: branch x, from refs/heads/main at ${tip}\n`,
				);
			},
			TIMEOUT,
		);

		it(
			'a tag x and a branch a/x present → made: the branch is looked up by its full ref',
			() => {
				const repo = sharedTree();
				runGit(repo, ['tag', 'x']);
				runGit(repo, ['branch', 'a/x']);
				expect(make(repo, ['x']).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			"the post-checkout hook git's configuration names → run once, in the new worktree, before its folder of links",
			() => {
				const repo = sharedTree();
				const log = path.join(repo.root, 'post-checkout.log');
				writeHook(
					repo,
					'post-checkout',
					`{ pwd -P; [ -e node_modules ] && echo links || echo no-links; } >> '${log}'`,
				);
				make(repo, ['x']);
				expect(readFileSync(log, 'utf8')).toBe(
					`${topLevelOf(repo)}/.worktrees/x\nno-links\n`,
				);
			},
			TIMEOUT,
		);

		it(
			'a shared .bin entry that is no link → linked by its absolute path',
			() => {
				const repo = sharedTree();
				writeFileSync(
					path.join(repo.worktree, 'node_modules', '.bin', 'plain'),
					'#!/bin/sh\n',
				);
				make(repo, ['x']);
				expect(
					readlinkSync(
						path.join(
							repo.worktree,
							'.worktrees',
							'x',
							'node_modules',
							'.bin',
							'plain',
						),
					),
				).toBe(path.join(topLevelOf(repo), 'node_modules', '.bin', 'plain'));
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
				expectRefused(repo, args, kinds);
				expect(gitCalls(repo)).toEqual([]);
			},
			TIMEOUT,
		);

		it(
			'a name git refuses (a..b) → bad-name',
			() => {
				expectRefused(sharedTree(), ['a..b'], ['bad-name']);
			},
			TIMEOUT,
		);

		it(
			'run from inside an agent worktree → nested',
			() => {
				const repo = sharedTree();
				const inside = addAgentWorktree(repo, 'y');
				expectRefused(repo, ['x'], ['nested'], inside);
			},
			TIMEOUT,
		);

		it(
			"the shared tree's HEAD detached → detached, and no tip read",
			() => {
				const repo = sharedTree();
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expectRefused(repo, ['x'], ['detached']);
				expect(
					gitCalls(repo).filter((call) => call.argv.includes('--verify')),
				).toEqual([]);
			},
			TIMEOUT,
		);

		it.each([
			['no rule ignores .worktrees/x', 'node_modules/\n', ''],
			['a rule only in .git/info/exclude', 'node_modules/\n', '/.worktrees/\n'],
			[
				'.worktrees/* then !.worktrees/x',
				'node_modules/\n.worktrees/*\n!.worktrees/x\n',
				'',
			],
		])(
			'%s → not-ignored',
			(_label, gitignore, exclude) => {
				const repo = sharedTree();
				writeFileSync(path.join(repo.worktree, '.gitignore'), gitignore);
				const info = path.join(repo.worktree, '.git', 'info');
				mkdirSync(info, { recursive: true });
				appendFileSync(path.join(info, 'exclude'), exclude);
				expectRefused(repo, ['x'], ['not-ignored']);
			},
			TIMEOUT,
		);

		it(
			'the only rule in .worktrees/.gitignore → not-ignored',
			() => {
				const repo = sharedTree();
				writeFileSync(
					path.join(repo.worktree, '.gitignore'),
					'node_modules/\n',
				);
				mkdirSync(path.join(repo.worktree, '.worktrees'));
				writeFileSync(
					path.join(repo.worktree, '.worktrees', '.gitignore'),
					'*\n',
				);
				expectRefused(repo, ['x'], ['not-ignored']);
			},
			TIMEOUT,
		);

		it(
			'a branch named x → branch-exists',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				expectRefused(repo, ['x'], ['branch-exists']);
			},
			TIMEOUT,
		);

		it(
			'a branch named x → exactly two lines on stdout, the failure and its fix, and nothing on stderr',
			() => {
				const repo = sharedTree();
				runGit(repo, ['branch', 'x']);
				const result = make(repo, ['x']);
				expect(result.stdout).toBe(
					'make-worktree: refused (branch-exists): a branch named x exists\n' +
						'make-worktree:   fix: choose another branch name: an existing branch is never reused\n',
				);
				expect(result.stderr).toBe('');
			},
			TIMEOUT,
		);

		it(
			'a stray folder at .worktrees/x → path-exists',
			() => {
				const repo = sharedTree();
				mkdirSync(path.join(repo.worktree, '.worktrees', 'x'), {
					recursive: true,
				});
				expectRefused(repo, ['x'], ['path-exists']);
			},
			TIMEOUT,
		);

		it(
			'run from a subfolder, a stray folder at <top>/.worktrees/x → path-exists',
			() => {
				const repo = sharedTree();
				const sub = path.join(repo.worktree, 'sub');
				mkdirSync(sub);
				mkdirSync(path.join(repo.worktree, '.worktrees', 'x'), {
					recursive: true,
				});
				expectRefused(repo, ['x'], ['path-exists'], sub);
			},
			TIMEOUT,
		);

		it(
			'a dangling link at .worktrees/x → path-exists',
			() => {
				const repo = sharedTree();
				mkdirSync(path.join(repo.worktree, '.worktrees'));
				symlinkSync(
					path.join(repo.root, 'missing'),
					path.join(repo.worktree, '.worktrees', 'x'),
				);
				expectRefused(repo, ['x'], ['path-exists']);
			},
			TIMEOUT,
		);

		it(
			'no node_modules/ in the shared tree → no-install',
			() => {
				expectRefused(sharedTreeWithoutInstall(), ['x'], ['no-install']);
			},
			TIMEOUT,
		);

		it(
			'detached, the branch and the path existing and no install at once → every refusal, in that order',
			() => {
				const repo = sharedTreeWithoutInstall();
				runGit(repo, ['branch', 'x']);
				mkdirSync(path.join(repo.worktree, '.worktrees', 'x'), {
					recursive: true,
				});
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expectRefused(
					repo,
					['x'],
					['detached', 'branch-exists', 'path-exists', 'no-install'],
				);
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

		it.skip(
			'a post-checkout hook that exits 1 silently → exit 2, the failed call named, the worktree left registered with no folder of links',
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

		it.skip(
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

		it.skip(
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

	describe('the governance exclude notice', () => {
		it.each([
			['no settings file', null],
			['malformed JSON', '{'],
			['a top-level null', 'null'],
			['a number, not an object', '42'],
			['an object without claudeMdExcludes', '{}'],
			[
				'an array holding the glob in another case',
				'{ "claudeMdExcludes": ["**/.WORKTREES/**"] }',
			],
			[
				'claudeMdExcludes the glob itself, not an array',
				'{ "claudeMdExcludes": "**/.worktrees/**" }',
			],
			[
				'an array holding only a near miss',
				'{ "claudeMdExcludes": ["**/.worktrees/*"] }',
			],
		])(
			'%s → the notice, exit 0',
			(_label, text) => {
				const repo = sharedTree();
				if (text !== null) {
					writeLocalSettings(repo, text);
				}
				const result = make(repo, ['x']);
				expect(result.status).toBe(0);
				expect(result.stdout.endsWith(NOTICE)).toBe(true);
			},
			TIMEOUT,
		);

		it(
			'a folder at the settings path → the notice, exit 0',
			() => {
				const repo = sharedTree();
				mkdirSync(path.join(repo.worktree, '.claude', 'settings.local.json'), {
					recursive: true,
				});
				const result = make(repo, ['x']);
				expect(result.status).toBe(0);
				expect(result.stdout.endsWith(NOTICE)).toBe(true);
			},
			TIMEOUT,
		);

		it(
			'an array holding the exact glob among others → no notice',
			() => {
				const repo = sharedTree();
				writeLocalSettings(
					repo,
					'{ "claudeMdExcludes": ["a/**", "**/.worktrees/**"] }',
				);
				const result = make(repo, ['x']);
				expect(result.status).toBe(0);
				expect(result.stdout).not.toContain('notice:');
			},
			TIMEOUT,
		);
	});

	describe.skip('the make lock', () => {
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

	describe('never', () => {
		it(
			'the first git call is rev-parse --local-env-vars, with no option before rev-parse',
			() => {
				const repo = sharedTree();
				make(repo, ['x']);
				expect(gitCalls(repo)[0].argv).toEqual([
					'rev-parse',
					'--local-env-vars',
				]);
			},
			TIMEOUT,
		);

		it(
			'across a make and a refusal, no git call carries --force or -f, or the branch subcommand',
			() => {
				const repo = sharedTree();
				make(repo, ['x']);
				make(repo, ['x']);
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
				make(repo, ['x']);
				expect(
					readCalls(repo).filter((call) => call.command !== 'git'),
				).toEqual([]);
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

	describe('the isolated git environment', () => {
		it(
			'an inherited GIT_DIR naming another repository → ignored, made in this tree',
			() => {
				const repo = sharedTree();
				const other = sharedTree('other');
				const result = make(repo, ['x'], repo.worktree, {
					GIT_DIR: path.join(other.worktree, '.git'),
				});
				expect(result.status).toBe(0);
				expect(listing(repo)).toContain(
					`worktree ${topLevelOf(repo)}/.worktrees/x\0`,
				);
			},
			TIMEOUT,
		);

		it(
			"a replace ref on the base's tip → ignored: the worktree holds the base's own files",
			() => {
				const repo = sharedTree();
				const tip = revParse(repo, 'refs/heads/main');
				runGit(repo, ['checkout', '--quiet', '-b', 'side']);
				commitIn(repo, repo.worktree, 'f.txt', 'f\n');
				runGit(repo, ['checkout', '--quiet', 'main']);
				runGit(repo, ['replace', tip, revParse(repo, 'refs/heads/side')]);
				expect(make(repo, ['x']).status).toBe(0);
				const worktree = path.join(repo.worktree, '.worktrees', 'x');
				expect(existsSync(path.join(worktree, 'a.txt'))).toBe(true);
				expect(existsSync(path.join(worktree, 'f.txt'))).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'a core.fsmonitor hook in the configuration → never run',
			() => {
				const repo = sharedTree();
				const hook = path.join(repo.root, 'fsmonitor-hook');
				const ran = path.join(repo.root, 'fsmonitor-ran');
				writeFileSync(hook, `#!/bin/sh\ntouch '${ran}'\n`, { mode: 0o755 });
				runGit(repo, ['config', 'core.fsmonitor', hook]);
				make(repo, ['x']);
				expect(existsSync(ran)).toBe(false);
			},
			TIMEOUT,
		);
	});
});

/** A shared tree with one commit and the shared install. */
function sharedTree(folderName?: string): TempRepo {
	const repo = sharedTreeWithoutInstall(folderName);
	addSharedInstall(repo);
	return repo;
}

function sharedTreeWithoutInstall(folderName?: string): TempRepo {
	const repo = createSharedTree(folderName);
	repos.push(repo);
	return repo;
}

function make(
	repo: TempRepo,
	args: string[],
	cwd = repo.worktree,
	extraEnv: Record<string, string> = {},
): RunResult {
	// WHY LC_ALL=C: a git built with gettext translates its messages, and two
	// rows expect git's own English lines.
	return runWorktreeEntry(repo, 'make-worktree.mjs', args, cwd, {
		PATH: shimPath(repo),
		LC_ALL: 'C',
		...extraEnv,
	});
}

/** A `PATH` holding only a `git` that runs `body`, under the temp root. */
function fakeGit(repo: TempRepo, body: string): string {
	const bin = path.join(repo.root, 'fake-bin');
	mkdirSync(bin);
	writeFileSync(path.join(bin, 'git'), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
	return bin;
}

/** Runs the command, expects exit 3 with exactly these refusals, in order, and nothing changed. */
function expectRefused(
	repo: TempRepo,
	args: string[],
	kinds: string[],
	cwd = repo.worktree,
): RunResult {
	const before = snapshot(repo);
	const result = make(repo, args, cwd);
	expect(result.status).toBe(3);
	expect(refusalKinds(result.stdout)).toEqual(kinds);
	expect(snapshot(repo)).toBe(before);
	return result;
}

function refusalKinds(stdout: string): string[] {
	return [...stdout.matchAll(/^make-worktree: refused \(([a-z-]+)\): /gm)].map(
		(match) => match[1],
	);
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

/**
 * The snapshot's refs but `refs/heads/x`, and every path but `.worktrees/x`'s
 * and the `.worktrees` folder itself, which git makes where it is absent.
 */
function outsideTheWorktree(repo: TempRepo) {
	const { refs, paths } = JSON.parse(snapshot(repo)) as {
		refs: string;
		paths: string[];
	};
	const worktrees = path.join(repo.worktree, '.worktrees');
	const worktree = path.join(worktrees, 'x');
	return {
		refs: refs.split('\n').filter((line) => !line.startsWith('refs/heads/x ')),
		paths: paths.filter((entry) => {
			const entryPath = entry.split(' ')[1];
			return entryPath !== worktrees && !entryPath.startsWith(worktree);
		}),
	};
}
