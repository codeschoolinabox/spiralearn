import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	commitFile,
	check,
	packageJson,
	readyRepo,
	repos,
	revParse,
	STEP_NAMES,
	TIMEOUT,
} from './check-merge-repo.js';
import { removeTempRepo, runGit } from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the merge check against throwaway repositories', () => {
	describe('ready', () => {
		it(
			'run from a subfolder with a package.json of its own → the steps run the top level’s scripts, exit 0',
			() => {
				const repo = readyRepo();
				commitFile(
					repo,
					'sub/package.json',
					packageJson({ failing: 'typecheck' }),
				);
				const inSub = { ...repo, worktree: path.join(repo.worktree, 'sub') };
				expect(check(inSub, ['main']).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'ready → one step line per merge step',
			() => {
				const repo = readyRepo();
				expect(
					check(repo, ['main'])
						.stdout.split('\n')
						.filter((line) => line.startsWith('check-merge: step ')),
				).toEqual(
					STEP_NAMES.map((name) => `check-merge: step npm run ${name}: passed`),
				);
			},
			TIMEOUT,
		);

		it(
			'an inherited GIT_DIR and GIT_INDEX_FILE are ignored: the worktree it runs in is judged',
			() => {
				const repo = readyRepo();
				const other = readyRepo();
				commitFile(other, 'other-only.md', 'o\n');
				expect(
					check(repo, ['main'], {
						GIT_DIR: path.join(other.worktree, '.git'),
						GIT_INDEX_FILE: path.join(other.worktree, '.git', 'index'),
					}).stdout,
				).toContain(`ready — refs/heads/feat at ${revParse(repo, 'HEAD')}`);
			},
			TIMEOUT,
		);

		it(
			'a tag named like the branch, at another commit, changes nothing: ready on the branch',
			() => {
				const repo = readyRepo();
				runGit(repo, ['tag', 'feat', 'main']);
				expect(check(repo, ['main']).stdout).toContain(
					`ready — refs/heads/feat at ${revParse(repo, 'refs/heads/feat')}`,
				);
			},
			TIMEOUT,
		);
	});
});
