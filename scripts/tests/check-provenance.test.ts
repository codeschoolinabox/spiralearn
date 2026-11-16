import { spawnSync } from 'node:child_process';
import { symlinkSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	createTempRepo,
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

const ENTRY = path.resolve(__dirname, '..', 'check-provenance.mjs');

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

function run(repo: TempRepo, args: string[] = []) {
	return spawnSync(process.execPath, [ENTRY, ...args], {
		cwd: repo.worktree,
		env: isolatedEnvironment(repo),
		encoding: 'utf8',
	});
}

describe('the provenance check against throwaway repositories', () => {
	it.skip('lists each flagged in-scope file, then the total, exit 0', () => {
		const repo = repoWith({
			'src/a/README.md': 'A skip (human ruling 2026-08-13).\n',
			'src/a/b.ts': '// [measured: x]\n// when it lands.\n',
			'src/a/LOSS-LEDGER.md': '(human ruling 2026-08-13)\n',
			'DEV.md': '(human ruling 2026-08-13)\n',
		});
		const result = run(repo);
		expect(result.status).toBe(0);
		expect(result.stdout.split('\n').filter(Boolean)).toEqual([
			'check-provenance: src/a/README.md: 1 (1 dated-ruling, 0 measured-tag, 0 stale-status)',
			'check-provenance: src/a/b.ts: 2 (0 dated-ruling, 1 measured-tag, 1 stale-status)',
			'check-provenance: 3 flags in 2 files (1 dated-ruling, 1 measured-tag, 1 stale-status); a file a branch touches owes none (DEV.md § No task references in module docs or code)',
		]);
	});

	it.skip('a clean repository → the zero total, exit 0', () => {
		const repo = repoWith({ 'src/a/README.md': '# a\n' });
		const result = run(repo);
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('check-provenance: 0 flags in 0 files');
	});

	it.skip('reads the working tree, not the index', () => {
		const repo = repoWith({ 'src/a/README.md': '# a\n' });
		writeWorktreeFile(repo, 'src/a/README.md', '[measured: x]\n');
		expect(run(repo).stdout).toContain('src/a/README.md: 1');
	});

	it.skip('a tracked path missing from the working tree is skipped', () => {
		const repo = repoWith({ 'src/a/README.md': '[measured: x]\n' });
		unlinkSync(path.join(repo.worktree, 'src/a/README.md'));
		const result = run(repo);
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('check-provenance: 0 flags in 0 files');
	});

	it.skip('a tracked link is skipped; the file it points at is read', () => {
		const repo = repoWith({ 'src/a/README.md': '[measured: x]\n' });
		symlinkSync('README.md', path.join(repo.worktree, 'src/a/DOCS.md'));
		runGit(repo, ['add', '--', 'src/a/DOCS.md']);
		runGit(repo, ['commit', '--quiet', '-m', 'link']);
		const result = run(repo);
		expect(result.stdout).toContain('check-provenance: src/a/README.md: 1');
		expect(result.stdout).not.toContain('src/a/DOCS.md');
	});

	it.skip('an argument → refused, exit 3', () => {
		const repo = repoWith({});
		const result = run(repo, ['--all']);
		expect(result.status).toBe(3);
		expect(result.stdout).toBe(
			'check-provenance: refused: expected no arguments\n',
		);
	});

	it.skip('outside a repository → could not run, exit 2', () => {
		const repo = repoWith({});
		const result = spawnSync(process.execPath, [ENTRY], {
			cwd: repo.root,
			env: isolatedEnvironment(repo),
			encoding: 'utf8',
		});
		expect(result.status).toBe(2);
		expect(result.stderr).toMatch(/^check-provenance: could not run: /);
	});
});
