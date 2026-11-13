import {
	chmodSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	utimesSync,
	writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { afterEach, describe, expect, it } from 'vitest';

import {
	createTempRepo,
	removeTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

// WHY markers: each merge step's script only records that it ran, and what CI
// it saw, in an ignored folder, and prints `step output: <name>`, a string
// joined at run time so npm's `> script` line, which echoes the command, never
// holds it — no real typecheck, test run or build starts, a step that ran is
// told from one that did not, and its own output from npm's line, which a
// silent npm leaves out.
const STEP_NAMES = [
	'typecheck',
	'format:check',
	'test:unit',
	'check:governance',
	'test:hooks',
	'build',
];

// The entry runs six `npm run` children; a loaded machine needs headroom.
const TIMEOUT = 60_000;

const repos: TempRepo[] = [];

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

	describe('refused before the steps (exit 3, no step run)', () => {
		it.each([
			['main~1'],
			['main^'],
			['main@{1}'],
			['main:a'],
			['ma*'],
			['nope'],
			['team'],
			['MAIN'],
		])(
			'base %s → base-not-branch, exit 3',
			(base) => {
				const repo = readyRepo();
				runGit(repo, ['branch', 'team/x', 'main']);
				// WHY one it: the status and the refusal kind together say it was
				// refused for the right reason.
				expect(check(repo, [base])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						'check-merge: refused (base-not-branch)',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'a base given as revision syntax → no merge step ran',
			() => {
				const repo = readyRepo();
				check(repo, ['main~1']);
				expect(ranStep(repo, 'typecheck')).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'a detached HEAD → detached, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', '--detach']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (detached)'),
				});
			},
			TIMEOUT,
		);

		it(
			'HEAD on the base → head-is-base, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', 'main']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining(
						'check-merge: refused (head-is-base)',
					),
				});
			},
			TIMEOUT,
		);

		it(
			'the base moved on after the branch left it → not-inside, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', 'main']);
				commitFile(repo, 'main-only.md', 'm\n');
				runGit(repo, ['checkout', '--quiet', 'feat']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (not-inside)'),
				});
			},
			TIMEOUT,
		);

		it(
			'a replace ref grafting the base into the branch is ignored → not-inside, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['checkout', '--quiet', 'main']);
				commitFile(repo, 'main-only.md', 'm\n');
				runGit(repo, ['checkout', '--quiet', 'feat']);
				runGit(repo, [
					'replace',
					'--graft',
					revParse(repo, 'feat'),
					revParse(repo, 'main'),
				]);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (not-inside)'),
				});
			},
			TIMEOUT,
		);

		it(
			'a core.fsmonitor hook in the repository’s configuration never runs',
			() => {
				const repo = readyRepo();
				const hook = path.join(repo.root, 'fsmonitor-hook');
				const ran = path.join(repo.root, 'fsmonitor-ran');
				writeFileSync(hook, `#!/bin/sh\ntouch "${ran}"\nprintf 'token\\0'\n`);
				chmodSync(hook, 0o755);
				runGit(repo, ['config', 'core.fsmonitor', hook]);
				const { status } = check(repo, ['main']);
				expect([existsSync(ran), status]).toEqual([false, 0]);
			},
			TIMEOUT,
		);

		it(
			'a dirty submodule that the repository’s configuration says to ignore is still unclean → exit 3',
			() => {
				const repo = readyRepo();
				const inner = createTempRepo([]);
				repos.push(inner);
				commitFile(inner, 'inner.md', 'i\n');
				runGit(repo, [
					'-c',
					'protocol.file.allow=always',
					'submodule',
					'add',
					'--quiet',
					inner.worktree,
					'sub',
				]);
				runGit(repo, ['commit', '--quiet', '-m', 'add the submodule']);
				runGit(repo, ['config', 'submodule.sub.ignore', 'all']);
				writeWorktreeFile(repo, 'sub/inner.md', 'dirty\n');
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('uncommitted: sub'),
				});
			},
			TIMEOUT,
		);

		it(
			'the branch adds nothing to the base → merged, exit 3',
			() => {
				const repo = readyRepo();
				runGit(repo, ['branch', '--force', 'main', 'feat']);
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('check-merge: refused (merged)'),
				});
			},
			TIMEOUT,
		);

		it(
			'an untracked file → unclean, naming it, exit 3',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'stray.txt', 's\n');
				expect(check(repo, ['main'])).toMatchObject({
					status: 3,
					stdout: expect.stringContaining('uncommitted: stray.txt'),
				});
			},
			TIMEOUT,
		);

		it(
			'an unclean worktree → no merge step ran',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'stray.txt', 's\n');
				check(repo, ['main']);
				expect(ranStep(repo, 'typecheck')).toBe(false);
			},
			TIMEOUT,
		);

		it(
			'an untracked file in a folder → unclean, naming its whole path',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'dir/stray.txt', 's\n');
				expect(check(repo, ['main']).stdout).toContain(
					'uncommitted: dir/stray.txt',
				);
			},
			TIMEOUT,
		);

		it(
			'an ignored file does not count → ready',
			() => {
				const repo = readyRepo();
				writeWorktreeFile(repo, 'markers/old', 'x\n');
				expect(check(repo, ['main']).status).toBe(0);
			},
			TIMEOUT,
		);
	});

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
					['check:governance', 'build'].map((name) => ranStep(repo, name)),
				).toEqual([false, false]);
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
					'check-merge: step npm run test:unit: failed\ncheck-merge: step npm run check:governance: not run',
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

type RepoOptions = {
	failing?: string;
	missing?: string;
	branch?: string;
	extra?: Record<string, string>;
};

// A base `main` two commits long (so `main~1` names a commit) and a branch one
// commit ahead of it, checked out, clean: the
// untracked `.prettierrc.json` createTempRepo writes is committed first, with
// a package.json whose six scripts only write their markers.
function readyRepo(options: RepoOptions = {}): TempRepo {
	const repo = createTempRepo([]);
	repos.push(repo);
	writeWorktreeFile(repo, '.gitignore', 'markers/\n');
	writeWorktreeFile(repo, 'package.json', packageJson(options));
	runGit(repo, ['add', '.prettierrc.json', '.gitignore', 'package.json']);
	runGit(repo, ['commit', '--quiet', '-m', 'base']);
	commitFile(repo, 'second.md', 's\n');
	runGit(repo, ['checkout', '--quiet', '-b', options.branch ?? 'feat']);
	commitFile(repo, 'feature.md', 'f\n');
	return repo;
}

function packageJson(options: RepoOptions): string {
	const scripts = Object.fromEntries(
		STEP_NAMES.filter((name) => name !== options.missing).map((name) => [
			name,
			options.extra?.[name] ??
				(name === options.failing ? failingScript(name) : markerScript(name)),
		]),
	);
	return `${JSON.stringify({ name: 'probe', private: true, scripts }, null, 2)}\n`;
}

function markerScript(name: string): string {
	return `node -e "require('fs').mkdirSync('markers',{recursive:true});require('fs').writeFileSync('markers/${markerFile(name)}',String(process.env.CI));console.log(['step','output:','${name}'].join(' '))"`;
}

function failingScript(name: string): string {
	return `node -e "require('fs').mkdirSync('markers',{recursive:true});require('fs').writeFileSync('markers/${markerFile(name)}','failed');process.exit(1)"`;
}

function markerFile(name: string): string {
	return name.replace(':', '-');
}

function ranStep(repo: TempRepo, name: string): boolean {
	return existsSync(path.join(repo.worktree, 'markers', markerFile(name)));
}

function readMarker(repo: TempRepo, name: string): string {
	return readFileSync(
		path.join(repo.worktree, 'markers', markerFile(name)),
		'utf8',
	);
}

function commitFile(
	repo: TempRepo,
	relativePath: string,
	content: string,
): void {
	writeWorktreeFile(repo, relativePath, content);
	runGit(repo, ['add', relativePath]);
	runGit(repo, ['commit', '--quiet', '-m', relativePath]);
}

function check(
	repo: TempRepo,
	args: string[],
	extraEnv: Record<string, string> = {},
): RunResult {
	return runEntry(repo, 'check-merge.mjs', args, extraEnv);
}

// WHY a wrapper script: a directory holding only `git` leaves `npm` unfindable,
// and a script that execs the real git by its absolute path works wherever git
// lives, which a symlink to it may not. `beforeExec` is shell that may answer
// a call itself.
function pathWithGit(repo: TempRepo, beforeExec = ''): string {
	const git = spawnSync('sh', ['-c', 'command -v git'], {
		encoding: 'utf8',
	}).stdout.trim();
	const bin = path.join(repo.root, 'git-only');
	mkdirSync(bin);
	const wrapper = path.join(bin, 'git');
	writeFileSync(wrapper, `#!/bin/sh\n${beforeExec}exec "${git}" "$@"\n`);
	chmodSync(wrapper, 0o755);
	return bin;
}

function revParse(repo: TempRepo, revision: string): string {
	return runGit(repo, ['rev-parse', '--verify', revision]).stdout.trim();
}

function mergeCommandRef(stdout: string): string {
	const prefix = 'check-merge: merge with: git merge --no-ff ';
	return (
		stdout
			.split('\n')
			.find((line) => line.startsWith(prefix))
			?.slice(prefix.length) ?? ''
	);
}
