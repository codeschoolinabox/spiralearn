import { afterEach, describe, expect, it } from 'vitest';

import {
	check,
	pathWithGit,
	ranStep,
	readyRepo,
	repos,
	TIMEOUT,
} from './check-merge-repo.js';
import { removeTempRepo } from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the merge check against throwaway repositories', () => {
	describe('a merge step that does not pass (exit 1)', () => {
		it(
			'a failing step → exit 1',
			() => {
				const repo = readyRepo({ failing: 'test:unit' });
				expect(check(repo, ['main']).status).toBe(1);
			},
			TIMEOUT,
		);

		it(
			'a failing test:hooks → exit 1 and the build step did not run',
			() => {
				const repo = readyRepo({ failing: 'test:hooks' });
				const result = check(repo, ['main']);
				expect([result.status, ranStep(repo, 'build')]).toEqual([1, false]);
			},
			TIMEOUT,
		);

		it(
			'a failing step → the steps after it did not run',
			() => {
				const repo = readyRepo({ failing: 'test:unit' });
				check(repo, ['main']);
				expect(
					['lint', 'check:governance', 'build'].map((name) =>
						ranStep(repo, name),
					),
				).toEqual([false, false, false]);
			},
			TIMEOUT,
		);

		it(
			'a failing step → the steps before it ran',
			() => {
				const repo = readyRepo({ failing: 'test:unit' });
				check(repo, ['main']);
				expect(
					['typecheck', 'format:check'].map((name) => ranStep(repo, name)),
				).toEqual([true, true]);
			},
			TIMEOUT,
		);

		it(
			'a failing step → its summary line says failed, the next not run',
			() => {
				const repo = readyRepo({ failing: 'test:unit' });
				expect(check(repo, ['main']).stdout).toContain(
					'check-merge: step npm run test:unit: failed\ncheck-merge: step npm run lint: not run',
				);
			},
			TIMEOUT,
		);

		it(
			'a script package.json lacks → exit 1',
			() => {
				const repo = readyRepo({ missing: 'build' });
				expect(check(repo, ['main']).status).toBe(1);
			},
			TIMEOUT,
		);

		it(
			'a step whose command cannot start → exit 1, its line says failed',
			() => {
				const repo = readyRepo();
				const result = check(repo, ['main'], { PATH: pathWithGit(repo) });
				expect([
					result.status,
					result.stdout.includes('check-merge: step npm run typecheck: failed'),
				]).toEqual([1, true]);
			},
			TIMEOUT,
		);

		it(
			'a failing step → no ready line',
			() => {
				const repo = readyRepo({ failing: 'typecheck' });
				expect(check(repo, ['main']).stdout).not.toContain(
					'check-merge: ready',
				);
			},
			TIMEOUT,
		);
	});

	describe('refused at the re-inspection (exit 3)', () => {
		it(
			'a step that leaves an untracked file → unclean, exit 3',
			() => {
				const repo = readyRepo({
					extra: {
						build: `node -e "require('fs').writeFileSync('left-behind.txt','x')"`,
					},
				});
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('uncommitted: left-behind.txt'),
				});
			},
			TIMEOUT,
		);

		it(
			'a step that moves HEAD → moved, exit 3',
			() => {
				const repo = readyRepo({
					extra: {
						build: 'git commit --quiet --allow-empty -m moved',
					},
				});
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (moved)'),
				});
			},
			TIMEOUT,
		);

		it(
			'a step that moves the base → moved, exit 3',
			() => {
				const repo = readyRepo({
					extra: { build: 'git branch --force main HEAD' },
				});
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('moved during the merge steps: base'),
				});
			},
			TIMEOUT,
		);
	});
});
