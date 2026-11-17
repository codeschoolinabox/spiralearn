import { mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

import {
	check,
	mergeCommandRef,
	pathWithGit,
	ranStep,
	readMarker,
	readyRepo,
	repos,
	TIMEOUT,
} from './check-merge-repo.js';
import { fakeGit } from './make-worktree-repo.js';
import {
	createTempRepo,
	removeTempRepo,
	runGit,
	type TempRepo,
	writeWorktreeFile,
} from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

function emptyBin(repo: TempRepo): string {
	const empty = path.join(repo.root, 'empty-bin');
	mkdirSync(empty);
	return empty;
}

// The first git call, the one that lists the local variables, fails; its cause
// is git's empty stderr's stand-in, so only that it is not empty is pinned.
const FIRST_CALL_FAILED =
	/^check-merge: could not run: git rev-parse --local-env-vars failed: \S/;

describe('the merge check against throwaway repositories', () => {
	describe('refused as the arguments are read (exit 3)', () => {
		it.each([[[]], [['main', 'next']], [['--force']]])(
			'%j → exit 3',
			(args) => {
				const repo = readyRepo();
				expect(check(repo, args).status).toBe(3);
			},
			TIMEOUT,
		);

		it(
			'no arguments → no merge step ran',
			() => {
				const repo = readyRepo();
				check(repo, []);
				expect(ranStep(repo, 'typecheck')).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'no arguments → the refusal on stdout',
			() => {
				const repo = readyRepo();
				expect(check(repo, []).stdout).toContain(
					'check-merge: refused (invocation): no base given',
				);
			},
			TIMEOUT,
		);
	});

	describe('what is printed', () => {
		it(
			'a refusal → its fix on the next line',
			() => {
				const repo = readyRepo();
				expect(check(repo, []).stdout).toContain(
					"check-merge: refused (invocation): no base given\ncheck-merge:   fix: give one argument, the base's branch name: `npm run check:merge -- <base>`\n",
				);
			},
			TIMEOUT,
		);

		it(
			'every refusal that applies is printed: detached and unclean both',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', '--detach']);
				writeWorktreeFile(repo, 'stray.txt', 's\n');
				const stdout = check(repo, ['main']).stdout;
				expect([
					stdout.includes('check-merge: refused (detached)'),
					stdout.includes('check-merge: refused (unclean)'),
				]).toEqual([true, true]);
			},
			TIMEOUT,
		);

		it(
			'a base holding U+202E is printed escaped in its refusal',
			() => {
				const repo = readyRepo();
				expect(check(repo, ['a\u202eb']).stdout).toContain(
					'no local branch is named a\\u{202e}b',
				);
			},
			TIMEOUT,
		);

		it.each([
			['an invocation refusal', {}, []],
			['a refusal before the steps', {}, ['nope']],
			['a failing step', { failing: 'typecheck' }, ['main']],
		])(
			'%s → the last line says not ready',
			(_name, options, args) => {
				const repo = readyRepo(options);
				expect(
					check(repo, args).stdout.endsWith('check-merge: not ready\n'),
				).toBe(true);
			},
			TIMEOUT,
		);

		it(
			'a refusal longer than a pipe’s buffer is written whole: the last line says not ready',
			() => {
				const repo = readyRepo();
				Array.from({ length: 3000 }, (_, index) => index).forEach((index) =>
					writeWorktreeFile(repo, `untracked-file-${index}.txt`, 'u\n'),
				);
				expect(
					check(repo, ['main']).stdout.endsWith('check-merge: not ready\n'),
				).toBe(true);
			},
			TIMEOUT,
		);

		it(
			'a refusal at the re-inspection → not ready, and no ready line',
			() => {
				const repo = readyRepo({
					extra: {
						build: `node -e "require('fs').writeFileSync('left-behind.txt','x')"`,
					},
				});
				const stdout = check(repo, ['main']).stdout;
				expect([
					stdout.includes('check-merge: ready'),
					stdout.endsWith('check-merge: not ready\n'),
				]).toEqual([false, true]);
			},
			TIMEOUT,
		);

		it(
			'the merge steps’ own output streams through',
			() => {
				const repo = readyRepo();
				expect(check(repo, ['main']).stdout).toContain(
					'step output: typecheck',
				);
			},
			TIMEOUT,
		);

		// WHY: a silent npm — `npm run -s`, `--silent` — exports
		// `npm_config_loglevel=silent` to everything under it: to the check's
		// steps when the check runs under it, and, through the harness's
		// inherited environment, to this file's checks when the unit run does
		// (the check's own test:unit step, run silently). npm then prints no
		// `> script` line; the step's own output must still stream through.
		it(
			'run by a silent npm → the merge steps’ own output still streams through',
			() => {
				const repo = readyRepo();
				expect(
					check(repo, ['main'], { npm_config_loglevel: 'silent' }).stdout,
				).toContain('step output: typecheck');
			},
			TIMEOUT,
		);

		it(
			'arguments are refused before git is asked: outside a repository, no arguments → exit 3',
			() => {
				const outside = mkdtempSync(
					path.join(tmpdir(), 'check-merge-outside-'),
				);
				const result = spawnSync(
					process.execPath,
					[path.resolve(__dirname, '..', 'check-merge.mjs')],
					{
						cwd: outside,
						encoding: 'utf8',
						env: {
							...Object.fromEntries(
								Object.entries(process.env).filter(
									([name]) => !name.startsWith('GIT_'),
								),
							),
							GIT_CEILING_DIRECTORIES: tmpdir(),
						},
					},
				);
				rmSync(outside, { recursive: true, force: true });
				expect(result.status).toBe(3);
			},
			TIMEOUT,
		);

		it(
			'a step switching the branch → moved at the re-inspection',
			() => {
				const repo = readyRepo({
					extra: { build: 'git checkout --quiet -b elsewhere' },
				});
				expect(check(repo, ['main']).stdout).toContain(
					'moved during the merge steps: branch',
				);
			},
			TIMEOUT,
		);

		it(
			'the steps run in the isolated environment: an inherited GIT_DIR never reaches them',
			() => {
				const repo = readyRepo({
					extra: {
						build: `node -e "require('fs').mkdirSync('markers',{recursive:true});require('fs').writeFileSync('markers/build',String(process.env.GIT_DIR))"`,
					},
				});
				const other = readyRepo();
				check(repo, ['main'], { GIT_DIR: path.join(other.worktree, '.git') });
				expect(readMarker(repo, 'build')).toBe('undefined');
			},
			TIMEOUT,
		);
	});

	describe('a branch name a shell would run', () => {
		const name = "x';touch${IFS}pwned;'$(id)";

		it(
			'its merge command is single-quoted, each quote written as quote-backslash-quote-quote',
			() => {
				const repo = readyRepo({ branch: name });
				expect(check(repo, ['main']).stdout).toContain(
					`git merge --no-ff 'refs/heads/x'\\'';touch\${IFS}pwned;'\\''$(id)'`,
				);
			},
			TIMEOUT,
		);

		it(
			'its quoted ref, given to a POSIX shell, comes back as the ref and runs nothing',
			() => {
				const repo = readyRepo({ branch: name });
				const quoted = mergeCommandRef(check(repo, ['main']).stdout);
				expect(
					spawnSync('sh', ['-c', `printf '%s' ${quoted}`], {
						cwd: repo.worktree,
						encoding: 'utf8',
					}).stdout,
				).toBe(`refs/heads/${name}`);
			},
			TIMEOUT,
		);

		it(
			'a branch name holding U+202E is printed escaped',
			() => {
				const repo = readyRepo({ branch: 'a\u202eb' });
				expect(check(repo, ['main']).stdout).toContain(
					"git merge --no-ff 'refs/heads/a\\u{202e}b'",
				);
			},
			TIMEOUT,
		);
	});

	describe('could not run (exit 2)', () => {
		it(
			'outside a repository → exit 2',
			() => {
				const outside = mkdtempSync(
					path.join(tmpdir(), 'check-merge-outside-'),
				);
				const result = spawnSync(
					process.execPath,
					[path.resolve(__dirname, '..', 'check-merge.mjs'), 'main'],
					{
						cwd: outside,
						encoding: 'utf8',
						env: {
							...Object.fromEntries(
								Object.entries(process.env).filter(
									([name]) => !name.startsWith('GIT_'),
								),
							),
							GIT_CEILING_DIRECTORIES: tmpdir(),
						},
					},
				);
				rmSync(outside, { recursive: true, force: true });
				expect(result.status).toBe(2);
			},
			TIMEOUT,
		);

		it(
			'a repository with no commit → exit 2',
			() => {
				const repo = createTempRepo([]);
				repos.push(repo);
				expect(check(repo, ['main']).status).toBe(2);
			},
			TIMEOUT,
		);

		it(
			'a git call that fails → its cause on stderr names the call',
			() => {
				const repo = createTempRepo([]);
				repos.push(repo);
				expect(check(repo, ['main']).stderr).toMatch(
					/^check-merge: could not run: git rev-parse --verify --end-of-options HEAD\^\{commit\} failed: fatal: /,
				);
			},
			TIMEOUT,
		);

		it(
			'a git call that fails → its cause on stderr is cut to the first line of git’s message',
			() => {
				const repo = readyRepo();
				const fake = pathWithGit(
					repo,
					`case " $* " in *" symbolic-ref "*) printf 'first line\\nsecond line\\n' >&2; exit 128;; esac\n`,
				);
				expect(check(repo, ['main'], { PATH: fake }).stderr).toBe(
					'check-merge: could not run: git symbolic-ref -q HEAD failed: first line\n',
				);
			},
			TIMEOUT,
		);

		it.each([
			['no git on the PATH', emptyBin],
			[
				'a git that exits 7 writing nothing',
				(repo: TempRepo) => fakeGit(repo, 'exit 7'),
			],
			[
				'a git killed by SIGTERM',
				(repo: TempRepo) => fakeGit(repo, 'kill -TERM $$'),
			],
		])(
			'%s → exit 2, the first call named with a cause that is not empty',
			(_case, bin) => {
				const repo = readyRepo();
				const result = check(repo, ['main'], { PATH: bin(repo) });
				expect(result.status).toBe(2);
				expect(result.stdout).toBe('');
				expect(result.stderr).toMatch(FIRST_CALL_FAILED);
			},
			TIMEOUT,
		);

		it(
			'a git call that fails → nothing of the cause on stdout',
			() => {
				const repo = createTempRepo([]);
				repos.push(repo);
				expect(check(repo, ['main']).stdout).toBe('');
			},
			TIMEOUT,
		);
	});
});
