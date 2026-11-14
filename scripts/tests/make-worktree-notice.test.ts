import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	commitIn,
	readCalls,
	topLevelOf,
	writeLocalSettings,
} from './worktree-repo.js';
import {
	TIMEOUT,
	NOTICE,
	repos,
	sharedTree,
	make,
	gitCalls,
	subcommands,
	listing,
	revParse,
} from './make-worktree-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the make command against throwaway repositories', () => {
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
