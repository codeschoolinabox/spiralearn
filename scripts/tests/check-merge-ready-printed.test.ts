import { readFileSync, utimesSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	check,
	readyRepo,
	repos,
	revParse,
	TIMEOUT,
} from './check-merge-repo.js';
import { removeTempRepo } from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the merge check against throwaway repositories', () => {
	describe('ready', () => {
		it(
			'ready → the ready line names the branch, HEAD and the base with their commits',
			() => {
				const repo = readyRepo();
				const head = revParse(repo, 'HEAD');
				const base = revParse(repo, 'main');
				expect(check(repo, ['main']).stdout).toContain(
					`check-merge: ready — refs/heads/feat at ${head}, base refs/heads/main at ${base}`,
				);
			},
			TIMEOUT,
		);

		it(
			'ready → the banner names the branch and the base with their commits, before the steps',
			() => {
				const repo = readyRepo();
				const head = revParse(repo, 'HEAD');
				const base = revParse(repo, 'main');
				const stdout = check(repo, ['main']).stdout;
				const banner = stdout.indexOf(
					`check-merge: refs/heads/feat at ${head} into refs/heads/main at ${base}\n`,
				);
				expect([
					banner >= 0,
					banner < stdout.indexOf('check-merge: step '),
				]).toEqual([true, true]);
			},
			TIMEOUT,
		);

		it(
			'ready → the banner comes before the first step’s own output',
			() => {
				const repo = readyRepo();
				const stdout = check(repo, ['main']).stdout;
				const banner = stdout.indexOf('check-merge: refs/heads/feat at ');
				expect([
					banner >= 0,
					banner < stdout.indexOf('step output: typecheck'),
				]).toEqual([true, true]);
			},
			TIMEOUT,
		);

		it(
			'ready → the index is byte for byte what it was, a file with a stale stat included',
			() => {
				const repo = readyRepo();
				utimesSync(
					path.join(repo.worktree, 'feature.md'),
					new Date('2020-01-01'),
					new Date('2020-01-01'),
				);
				const indexPath = path.join(repo.worktree, '.git', 'index');
				const before = readFileSync(indexPath);
				check(repo, ['main']);
				expect(readFileSync(indexPath).equals(before)).toBe(true);
			},
			TIMEOUT,
		);
	});
});
