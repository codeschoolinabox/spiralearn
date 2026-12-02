import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	createTempRepo,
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
		it.skip('a new 31-word sentence warns, exit 0', () => {
			const repo = repoWith({ 'a.md': 'Old one.\n' });
			writeWorktreeFile(repo, 'a.md', `Old one.\n\n${sentenceOf(31)}\n`);
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(0);
			expect(result.stdout.split('\n').filter(Boolean)).toEqual([
				'lint-prose: a.md:3: warn: 31 words: Alpha w0 w1 w2 w3 w4 w5 w6…',
				'lint-prose: 0 block, 1 warn in 1 files (warn above 30 words, block above 45)',
			]);
		});

		it.skip('a new 46-word sentence blocks, exit 1', () => {
			const repo = repoWith({ 'a.md': 'Old one.\n' });
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(46)}\n`);
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(1);
			expect(result.stdout).toContain('lint-prose: a.md:1: block: 46 words: ');
		});

		it.skip('an untouched 60-word sentence is not judged, exit 0', () => {
			const repo = repoWith({ 'a.md': `${sentenceOf(60)}\n` });
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(60)}\n\nNew short one.\n`);
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(0);
			expect(result.stdout).toBe(
				'lint-prose: 0 block, 0 warn in 1 files (warn above 30 words, block above 45)\n',
			);
		});

		it.skip('a sentence moved from another base file, reflowed, is not judged', () => {
			const long = sentenceOf(60);
			const repo = repoWith({ 'old.md': `${long}\n` });
			writeWorktreeFile(repo, 'new.md', `${long.replace(/ w9 /, '\nw9 ')}\n`);
			expect(run(repo, ['new.md']).status).toBe(0);
		});

		it.skip('an untracked file is read from the working tree', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			writeWorktreeFile(repo, 'new.md', `${sentenceOf(46)}\n`);
			expect(run(repo, ['new.md']).status).toBe(1);
		});

		it.skip('--base judges what changed since that commit', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const first = runGit(repo, ['rev-parse', 'HEAD']).stdout.trim();
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(46)}\n`);
			runGit(repo, ['commit', '--quiet', '-am', 'long']);
			expect(run(repo, ['a.md']).status).toBe(0);
			expect(run(repo, ['--base', first, 'a.md']).status).toBe(1);
		});

		it.skip('a base blob with non-ASCII text is read whole, so the blob after it is too', () => {
			const long = sentenceOf(60);
			const repo = repoWith({ 'a.md': 'Café — § old.\n', 'b.md': `${long}\n` });
			writeWorktreeFile(repo, 'new.md', `${long}\n`);
			expect(run(repo, ['new.md']).status).toBe(0);
		});

		it.skip('findings follow the order the files were given', () => {
			const repo = repoWith({ 'x.md': 'Old.\n' });
			writeWorktreeFile(repo, 'b.md', `${sentenceOf(31)}\n`);
			writeWorktreeFile(repo, 'a.md', `${sentenceOf(31)}\n`);
			const lines = run(repo, ['b.md', 'a.md']).stdout.split('\n');
			expect(lines[0]).toMatch(/^lint-prose: b\.md:1:/);
			expect(lines[1]).toMatch(/^lint-prose: a\.md:1:/);
		});

		it.skip('run from a subdirectory, the base tree is still read whole', () => {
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
		it.skip.each([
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

		it.skip('a repository with no commit is refused: its base is not a commit', () => {
			const repo = createTempRepo([]);
			repos.push(repo);
			writeWorktreeFile(repo, 'a.md', 'New.\n');
			const result = run(repo, ['a.md']);
			expect(result.status).toBe(3);
			expect(result.stdout).toBe('lint-prose: refused: not a commit: HEAD\n');
		});
	});

	describe('could not run, exit 2', () => {
		it.skip('a failing git → could not run on stderr, nothing on stdout', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			const result = run(repo, ['a.md'], {
				PATH: fakeGit(repo, "echo 'fatal: boom' >&2; exit 7"),
			});
			expect(result.status).toBe(2);
			expect(result.stdout).toBe('');
			expect(result.stderr).toMatch(/^lint-prose: could not run: .*boom\n$/);
		});
	});

	describe('output escaping', () => {
		it.skip('a control character in a finding prints escaped', () => {
			const repo = repoWith({ 'a.md': 'Old.\n' });
			writeWorktreeFile(repo, 'a.md', `\u001b${sentenceOf(31)}\n`);
			expect(run(repo, ['a.md']).stdout).toContain('\\u{1b}Alpha');
		});
	});
});
