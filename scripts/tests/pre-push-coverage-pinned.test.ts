import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import { removeTempRepo, runGit } from './temp-repo.js';
import {
	TIMEOUT,
	repos,
	trackedRepo,
	body,
	commit,
	coverage,
	repositoryState,
	configureGoneUpstream,
	revParse,
	writeSignedCommit,
	configureFakeGpg,
	runOutsideRepository,
} from './pre-push-coverage-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

describe('the push coverage check against throwaway repositories', () => {
	describe('untrusted text', () => {
		it(
			'a subject over 200 characters → cut at 200, then …',
			() => {
				const repo = trackedRepo();
				const subject = `docs: ${'x'.repeat(250)}`;
				const sha = commit(repo, 'notes.md', body('diff'), subject);
				expect(coverage(repo).stdout).toContain(
					`push coverage:   ${sha} ${subject.slice(0, 200)}… — at diff`,
				);
			},
			TIMEOUT,
		);

		it(
			'a subject that pastes a settings line is no settings line: the commit reads its body',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'notes.md',
					'just prose.\n',
					'work: software · twin-doc: none · security: off · prospective',
				);
				expect(coverage(repo).stdout).toContain(
					'push coverage: listed — no settings line (1):',
				);
			},
			TIMEOUT,
		);

		it(
			'every printed line opens with the check’s own words',
			() => {
				const repo = trackedRepo();
				commit(
					repo,
					'notes.md',
					body('diff'),
					'work: software · twin-doc: none · security: trace · prospective',
				);
				expect(coverage(repo).stdout).toMatch(/^(push coverage: [^\n]*\n)+$/);
			},
			TIMEOUT,
		);

		it(
			'a bidirectional control in a subject is printed escaped',
			() => {
				const repo = trackedRepo();
				const sha = commit(repo, 'notes.md', body('diff'), 'docs: a\u202eb');
				expect(coverage(repo).stdout).toContain(
					`push coverage:   ${sha} docs: a\\u{202e}b — at diff`,
				);
			},
			TIMEOUT,
		);
	});

	describe('statuses and causes pinned to the exact contract', () => {
		it(
			'a signed commit at off that changes no trigger path → exit 0',
			() => {
				const repo = trackedRepo();
				writeSignedCommit(repo);
				configureFakeGpg(repo);
				expect(coverage(repo).status).toBe(0);
			},
			TIMEOUT,
		);

		it(
			'a commit at off touching scripts/ → exit 3, refs, index and config unchanged',
			() => {
				const repo = trackedRepo();
				commit(repo, 'scripts/x.mjs', body('off'), 'add: x');
				const before = repositoryState(repo);
				expect(coverage(repo).status).toBe(3);
				expect(repositoryState(repo)).toEqual(before);
			},
			TIMEOUT,
		);

		it(
			'an upstream configured with no fetch refspec to map it → its cause names the branch’s merge value',
			() => {
				const repo = trackedRepo();
				runGit(repo, ['config', 'branch.main.remote', 'origin']);
				runGit(repo, ['config', 'branch.main.merge', 'refs/heads/gone']);
				expect(coverage(repo)).toMatchObject({
					status: 1,
					stderr:
						'push coverage: could not finish: the upstream branch.main.merge = refs/heads/gone maps to no ref\n',
				});
			},
			TIMEOUT,
		);

		it(
			'an upstream that names no commit → its cause names the ref',
			() => {
				const repo = trackedRepo();
				configureGoneUpstream(repo, 'refs/heads/gone');
				expect(coverage(repo)).toMatchObject({
					status: 1,
					stderr:
						'push coverage: could not finish: the base refs/remotes/origin/gone names no commit\n',
				});
			},
			TIMEOUT,
		);

		it(
			'a git call that fails outside a repository → its cause names the call and git’s first line',
			() => {
				const result = runOutsideRepository();
				expect(result.status).toBe(1);
				expect(result.stderr).toMatch(
					/^push coverage: could not finish: git rev-parse --show-toplevel failed: fatal: not a git repository[^\n]*\n$/,
				);
			},
			TIMEOUT,
		);

		it(
			'a commit object that cannot be parsed → exit 1, its cause on stderr',
			() => {
				const repo = trackedRepo();
				const object = `tree ${revParse(repo, 'HEAD^{tree}')}\nparent ${revParse(repo, 'HEAD')}\nauthor test <t@example.invalid> 1767225600 +0000\ncommitter test <t@example.invalid> 1767225600 +0000\n`;
				const objectFile = path.join(repo.root, 'headers-only-object');
				writeFileSync(objectFile, object);
				const sha = runGit(repo, [
					'hash-object',
					'-t',
					'commit',
					'-w',
					'--literally',
					objectFile,
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', sha]);
				expect(coverage(repo)).toMatchObject({
					status: 1,
					stdout: '',
					stderr: expect.stringMatching(
						/^push coverage: could not finish: [^\n]+\n$/,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a commit whose message holds only a comment → listed with an empty subject, exit 3',
			() => {
				const repo = trackedRepo();
				const sha = runGit(repo, [
					'commit-tree',
					'HEAD^{tree}',
					'-p',
					'HEAD',
					'-m',
					'# a comment',
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', sha]);
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(`push coverage:   ${sha} \n`),
				});
			},
			TIMEOUT,
		);

		it(
			'git cannot start → exit 1, its cause names the first call and why',
			() => {
				const repo = trackedRepo();
				expect(coverage(repo, [], { PATH: '/nonexistent' })).toMatchObject({
					status: 1,
					stderr: expect.stringMatching(
						/^push coverage: could not finish: git rev-parse --local-env-vars failed: [^\n]*ENOENT[^\n]*\n$/,
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a root commit at off touching scripts/ → listed, fired, exit 3',
			() => {
				const repo = trackedRepo();
				commit(repo, 'scripts/x.mjs', body('off'), 'add: x');
				const root = runGit(repo, [
					'commit-tree',
					'HEAD^{tree}',
					'-m',
					`add: root\n\n${body('off')}`,
				]).stdout.trim();
				runGit(repo, ['update-ref', 'refs/heads/main', root]);
				expect(coverage(repo)).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(`${root} add: root — fired:`),
				});
			},
			TIMEOUT,
		);
	});
});
