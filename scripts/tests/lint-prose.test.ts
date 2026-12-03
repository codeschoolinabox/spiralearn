import { spawnSync } from 'node:child_process';
import { mkdirSync, symlinkSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	createTempRepo,
	emptyBin,
	fakeGit,
	isolatedEnvironment,
	removeTempRepo,
	runGit,
	writeWorktreeFile,
	type TempRepo,
} from './temp-repo.js';

const repos: TempRepo[] = [];

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

const ENTRY = path.resolve(__dirname, '..', 'lint-prose.mjs');

function sentenceOf(count: number, first = 'Alpha'): string {
	return `${[first, ...Array.from({ length: count - 1 }, (_, i) => `w${i}`)].join(' ')}.`;
}

function repoWith(files: Record<string, string>): TempRepo {
	const repo = createTempRepo([]);
	repos.push(repo);
	for (const [file, text] of Object.entries(files)) {
		writeWorktreeFile(repo, file, text);
		runGit(repo, ['add', '--', file]);
	}
	runGit(repo, ['commit', '--quiet', '--allow-empty', '-m', 'files']);
	return repo;
}

function run(
	repo: TempRepo,
	args: string[],
	extraEnv: Record<string, string> = {},
	cwd = repo.worktree,
) {
	return spawnSync(process.execPath, [ENTRY, ...args], {
		cwd,
		env: { ...isolatedEnvironment(repo), ...extraEnv },
		encoding: 'utf8',
	});
}

describe('the prose lint against throwaway repositories', () => {
	describe('findings and exit', () => {
		it('a new 31-word sentence warns, exit 0', () => {
			const repo = repoWith({ 'a.md': 'Old one.\n' });
			writeWorktreeFile(repo, 'a.md', `Old one.\n\n${sentenceOf(31)}\n`);
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(0);
			expect(result.stdout.split('\n').filter(Boolean)).toEqual([
				'lint-prose: a.md:3: warn: 31 words: Alpha w0 w1 w2 w3 w4 w5 w6…',
				'lint-prose: 0 block, 1 warn in 1 files (warn above 30 words, block above 45)',
			]);
		});

		it('a new 46-word sentence blocks, exit 1', () => {
			const repo = repoWith({ 'a.md': 'Old one.\n' });
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(46)}\n`);
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(1);
			expect(result.stdout).toContain('lint-prose: a.md:1: block: 46 words: ');
		});

		it('an untouched 60-word sentence is not judged, exit 0', () => {
			const repo = repoWith({ 'a.md': `${sentenceOf(60)}\n` });
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(60)}\n\nNew short one.\n`);
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(0);
			expect(result.stdout).toBe(
				'lint-prose: 0 block, 0 warn in 1 files (warn above 30 words, block above 45)\n',
			);
		});

		it('a sentence moved from another base file, reflowed, is not judged', () => {
			const long = sentenceOf(60);
			const repo = repoWith({ 'old.md': `${long}\n` });
			writeWorktreeFile(repo, 'new.md', `${long.replace(/ w9 /, '\nw9 ')}\n`);
			expect(run(repo, ['new.md']).status).toBe(0);
		});

		it('a base file that is not .md holds no existing sentence', () => {
			const long = sentenceOf(60);
			const repo = repoWith({ 'notes.txt': `${long}\n` });
			writeWorktreeFile(repo, 'new.md', `${long}\n`);
			expect(run(repo, ['new.md']).status).toBe(1);
		});

		it('a base symlink named .md holds no existing sentence', () => {
			const long = sentenceOf(60);
			const repo = repoWith({ 'a.md': 'Old.\n' });
			symlinkSync(long, path.join(repo.worktree, 'link.md'));
			runGit(repo, ['add', '--', 'link.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'link']);
			writeWorktreeFile(repo, 'new.md', `${long}\n`);
			expect(run(repo, ['new.md']).status).toBe(1);
		});

		it('a base submodule named .md is not read', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const head = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			runGit(repo, [
				'update-index',
				'--add',
				'--cacheinfo',
				`160000,${head},sub.md`,
			]);
			runGit(repo, ['commit', '--quiet', '-m', 'sub']);
			writeWorktreeFile(repo, 'b.md', 'New short one.\n');
			expect(run(repo, ['b.md']).status).toBe(0);
		});

		it('an untracked file is read from the working tree', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			writeWorktreeFile(repo, 'new.md', `${sentenceOf(46)}\n`);
			expect(run(repo, ['new.md']).status).toBe(1);
		});

		it('--base judges what changed since that commit', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const first = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(46)}\n`);
			runGit(repo, ['commit', '--quiet', '-am', 'long']);
			expect(run(repo, ['a.md']).status).toBe(0);
			expect(run(repo, ['--base', first, 'a.md']).status).toBe(1);
		});

		it('a base blob with non-ASCII text is read whole, so the blob after it is too', () => {
			const long = sentenceOf(60);
			const repo = repoWith({ 'a.md': 'Café — § old.\n', 'b.md': `${long}\n` });
			writeWorktreeFile(repo, 'new.md', `${long}\n`);
			expect(run(repo, ['new.md']).status).toBe(0);
		});

		it('findings follow the order the files were given', () => {
			const repo = repoWith({ 'x.md': 'Old.\n' });
			writeWorktreeFile(repo, 'b.md', `${sentenceOf(31)}\n`);
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(31)}\n`);
			const lines = run(repo, ['b.md', 'a.md']).stdout.split('\n');
			expect(lines[0]).toMatch(/^lint-prose: b\.md:1:/);
			expect(lines[1]).toMatch(/^lint-prose: a\.md:1:/);
		});

		it('run from a subdirectory, the base tree is still read whole', () => {
			const long = sentenceOf(60);
			const repo = repoWith({ 'top.md': `${long}\n` });
			mkdirSync(path.join(repo.worktree, 'sub'));
			writeWorktreeFile(repo, 'sub/b.md', `${long}\n`);
			const result = run(
				repo,
				['sub/b.md'],
				{},
				path.join(repo.worktree, 'sub'),
			);
			expect(result.status).toBe(0);
		});
	});

	describe('refusals, exit 3', () => {
		it.each([
			[[], 'lint-prose: refused: no path given\n'],
			[['a.txt'], 'lint-prose: refused: not a .md path: a.txt\n'],
			[['--fix', 'a.md'], 'lint-prose: refused: unknown option: --fix\n'],
			[['missing.md'], 'lint-prose: refused: not a regular file: missing.md\n'],
			[
				['--base', 'nosuchrev', 'a.md'],
				'lint-prose: refused: not a commit: nosuchrev\n',
			],
		])('%j', (args, stdout) => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const result = run(repo, args);
			expect(result.status).toBe(3);
			expect(result.stdout).toBe(stdout);
		});

		it('a folder given as a .md path is refused: not a regular file', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			mkdirSync(path.join(repo.worktree, 'dir.md'));
			const result = run(repo, ['dir.md']);
			expect(result.status).toBe(3);
			expect(result.stdout).toBe(
				'lint-prose: refused: not a regular file: dir.md\n',
			);
		});

		it('a repository with no commit is refused: its base is not a commit', () => {
			const repo = createTempRepo([]);
			repos.push(repo);
			writeWorktreeFile(repo, 'a.md', 'New.\n');
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(3);
			expect(result.stdout).toBe('lint-prose: refused: not a commit: HEAD\n');
		});
	});

	describe('could not run, exit 2', () => {
		it('a failing git → could not run on stderr, nothing on stdout', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const result = run(repo, ['a.md'], {
				PATH: fakeGit(repo, "echo 'fatal: boom' >&2; exit 7"),
			});
			expect(result.status).toBe(2);
			expect(result.stdout).toBe('');
			expect(result.stderr).toMatch(/^lint-prose: could not run: .*boom\n$/);
		});

		it('no git on the PATH → could not run, the first call named with the spawn error', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const result = run(repo, ['a.md'], { PATH: emptyBin(repo) });
			expect(result.status).toBe(2);
			expect(result.stdout).toBe('');
			expect(result.stderr).toBe(
				'lint-prose: could not run: git rev-parse --local-env-vars failed: spawnSync git ENOENT\n',
			);
		});

		it('a git killed by SIGTERM → could not run, named with the signal', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const result = run(repo, ['a.md'], {
				PATH: fakeGit(repo, 'kill -TERM $$'),
			});
			expect(result.status).toBe(2);
			expect(result.stdout).toBe('');
			expect(result.stderr).toBe(
				'lint-prose: could not run: git rev-parse --local-env-vars failed: signal SIGTERM\n',
			);
		});

		it('a git that exits 7 silently → could not run, named with its exit status', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const result = run(repo, ['a.md'], { PATH: fakeGit(repo, 'exit 7') });
			expect(result.status).toBe(2);
			expect(result.stdout).toBe('');
			expect(result.stderr).toBe(
				'lint-prose: could not run: git rev-parse --local-env-vars failed: exit status 7\n',
			);
		});

		it('a cat-file answer that is no blob → could not run, naming the header', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const body = [
				'case "$*" in',
				'  *cat-file*) echo "deadbeef missing"; exit 0;;',
				'esac',
				'exec /usr/bin/env -i PATH="$REAL_PATH" git "$@"',
			].join('\n');
			const result = run(repo, ['a.md'], {
				PATH: fakeGit(repo, body),
				REAL_PATH: process.env.PATH ?? '',
			});
			expect(result.status).toBe(2);
			expect(result.stdout).toBe('');
			expect(result.stderr).toMatch(
				/^lint-prose: could not run: .*deadbeef missing\n$/,
			);
		});

		it('a git that fails after the first calls → could not run, with that call named', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const body = [
				'case "$*" in',
				'  *ls-tree*) echo "fatal: tree" >&2; exit 9;;',
				'esac',
				'exec /usr/bin/env -i PATH="$REAL_PATH" git "$@"',
			].join('\n');
			const result = run(repo, ['a.md'], {
				PATH: fakeGit(repo, body),
				REAL_PATH: process.env.PATH ?? '',
			});
			expect(result.status).toBe(2);
			expect(result.stderr).toMatch(
				/^lint-prose: could not run: git ls-tree -r -z --full-tree [0-9a-f]+ failed: fatal: tree\n$/,
			);
		});
	});

	describe('output escaping', () => {
		it('a control character in a finding prints escaped', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			writeWorktreeFile(repo, 'a.md', `\u001b${sentenceOf(31)}\n`);
			expect(run(repo, ['a.md']).stdout).toContain('\\u{1b}Alpha');
		});
	});
});
