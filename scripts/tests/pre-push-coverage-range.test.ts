import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	TIMEOUT,
	repos,
	trackedRepo,
	body,
	commit,
	coverage,
} from './pre-push-coverage-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the push coverage check against throwaway repositories', () => {
	describe('the range and its statuses', () => {
		it(
			'one docs commit at off the trigger leaves alone → unlisted, exit 0',
			() => {
				const repo = trackedRepo();
				commit(repo, 'notes.md', body('off'), 'docs: notes');
				expect(coverage(repo)).toMatchObject({
					status: 0,
					stdout: expect.stringContaining(
						'push coverage: 1 unlisted, 0 listed, 0 owed',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit at off touching scripts/ → listed, fired, exit 3',
			() => {
				const repo = trackedRepo();
				const sha = commit(repo, 'scripts/x.mjs', body('off'), 'add: x');
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						`push coverage:   ${sha} add: x — fired: path scripts/x.mjs`,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'an owed commit whose subject quotes the zero result line → still exit 3',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'notes.md',
					body('diff'),
					'docs: 0 listed, 0 owed — nothing to put to the human',
				);
				expect(coverage(repo).status).toBe(3);
			},
			TIMEOUT,
		);

		it(
			'a commit at trace whose body holds a pass line → still owed, exit 3',
			() => {
				const repo = trackedRepo();
				const sha = commit(
					repo,
					'notes.md',
					`${body('trace')}\n\nsecurity trace (staged), fresh: PROCEED 90%\n`,
					'docs: notes',
				);
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						`push coverage:   ${sha} docs: notes — at trace`,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit at diff → owed, exit 3',
			() => {
				const repo = trackedRepo();
				const sha = commit(repo, 'notes.md', body('diff'), 'docs: notes');
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						`push coverage:   ${sha} docs: notes — at diff`,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit with a ceremony key and no security key the trigger leaves alone → read at off, unlisted, exit 0',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'notes.md',
					'what.\n\nwork: software · twin-doc: none · ceremony: full · prospective\n',
					'docs: old',
				);
				expect(coverage(repo)).toMatchObject({
					status: 0,
					stdout: expect.stringContaining(
						'push coverage: 1 unlisted, 0 listed, 0 owed',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit with no settings line → listed, exit 3',
			() => {
				const repo = trackedRepo();
				commit(repo, 'notes.md', 'just prose.\n', 'docs: bare');
				expect(coverage(repo).stdout).toContain(
					'push coverage: listed — no settings line (1):',
				);
			},
			TIMEOUT,
		);

		it(
			'a merge commit → listed as a merge, exit 3',
			() => {
				const repo = trackedRepo();
				runGit(repo, ['checkout', '--quiet', '-b', 'side']);
				commit(repo, 'side.md', body('off'), 'docs: side');
				runGit(repo, ['checkout', '--quiet', 'main']);
				commit(repo, 'main.md', body('off'), 'docs: main');
				runGit(repo, ['merge', '--quiet', '--no-ff', '--no-edit', 'side']);
				expect(coverage(repo).stdout).toContain(
					'push coverage: listed — merge commits, which the trigger refuses (1):',
				);
			},
			TIMEOUT,
		);

		it(
			'the range is read oldest first',
			() => {
				const repo = trackedRepo();
				const first = commit(repo, 'a.md', body('diff'), 'docs: first');
				const second = commit(repo, 'b.md', body('diff'), 'docs: second');
				const stdout = coverage(repo).stdout;
				expect(stdout.indexOf(`${first} docs: first`)).toBeLessThan(
					stdout.indexOf(`${second} docs: second`),
				);
			},
			TIMEOUT,
		);
	});
});
