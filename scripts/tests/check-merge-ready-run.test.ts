import { afterEach, describe, expect, it } from 'vitest';

import {
	check,
	ranStep,
	readMarker,
	readyRepo,
	repos,
	STEP_NAMES,
	TIMEOUT,
} from './check-merge-repo.js';
import { removeTempRepo } from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the merge check against throwaway repositories', () => {
	describe('ready', () => {
		it(
			'a branch with its base inside and a clean worktree → exit 0',
			() => {
				const repo = readyRepo();
				expect(check(repo, ['main']).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'ready → every merge step ran',
			() => {
				const repo = readyRepo();
				check(repo, ['main']);
				expect(STEP_NAMES.map((name) => ranStep(repo, name))).toEqual([
					true,
					true,
					true,
					true,
					true,
					true,
				]);
			},
			TIMEOUT,
		);

		it(
			'ready → each step saw CI=true',
			() => {
				const repo = readyRepo();
				check(repo, ['main']);
				expect(readMarker(repo, 'build')).toBe('true');
			},
			TIMEOUT,
		);

		it(
			'ready → the merge command names the full ref, single-quoted',
			() => {
				const repo = readyRepo();
				expect(check(repo, ['main']).stdout).toContain(
					"check-merge: merge with: git merge --no-ff 'refs/heads/feat'",
				);
			},
			TIMEOUT,
		);
	});
});
