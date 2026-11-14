import {
	existsSync,
	lstatSync,
	mkdirSync,
	readdirSync,
	readFileSync,
	readlinkSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import MAKE_LOCK_REASON from '../lib/worktree/make-lock-reason.mjs';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	subcommandOf,
	topLevelOf,
	writeHook,
	writeLocalSettings,
} from './worktree-repo.js';
import {
	TIMEOUT,
	NOTICE,
	EXCLUDE,
	repos,
	sharedTree,
	make,
	gitCalls,
	listing,
	revParse,
	outsideTheWorktree,
} from './make-worktree-repo.js';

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

		it(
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
});
