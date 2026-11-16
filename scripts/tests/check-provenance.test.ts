import { spawnSync } from 'node:child_process';
import { chmodSync, mkdirSync, symlinkSync, unlinkSync } from 'node:fs';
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
import { fakeGit } from './make-worktree-repo.js';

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

function run(
	repo: TempRepo,
	args: string[] = [],
	extraEnv: Record<string, string> = {},
) {
	return spawnSync(process.execPath, [ENTRY, ...args], {
		cwd: repo.worktree,
		env: { ...isolatedEnvironment(repo), ...extraEnv },
		encoding: 'utf8',
	});
}

describe('the provenance check against throwaway repositories', () => {
	it('lists each flagged in-scope file, then the total, exit 0', () => {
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

	it('a clean repository → the zero total, exit 0', () => {
		const repo = repoWith({ 'src/a/README.md': '# a\n' });
		const result = run(repo);
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('check-provenance: 0 flags in 0 files');
	});

	it('reads the working tree, not the index', () => {
		const repo = repoWith({ 'src/a/README.md': '# a\n' });
		writeWorktreeFile(repo, 'src/a/README.md', '[measured: x]\n');
		expect(run(repo).stdout).toContain('src/a/README.md: 1');
	});

	it('a tracked path missing from the working tree is skipped', () => {
		const repo = repoWith({ 'src/a/README.md': '[measured: x]\n' });
		unlinkSync(path.join(repo.worktree, 'src/a/README.md'));
		const result = run(repo);
		expect(result.status).toBe(0);
		expect(result.stdout).toContain('check-provenance: 0 flags in 0 files');
	});

	it('a tracked link is skipped; the file it points at is read', () => {
		const repo = repoWith({ 'src/a/README.md': '[measured: x]\n' });
		symlinkSync('README.md', path.join(repo.worktree, 'src/a/DOCS.md'));
		runGit(repo, ['add', '--', 'src/a/DOCS.md']);
		runGit(repo, ['commit', '--quiet', '-m', 'link']);
		const result = run(repo);
		expect(result.stdout).toContain('check-provenance: src/a/README.md: 1');
		expect(result.stdout).not.toContain('src/a/DOCS.md');
	});

	it('an argument → refused, exit 3', () => {
		const repo = repoWith({});
		const result = run(repo, ['--all']);
		expect(result.status).toBe(3);
		expect(result.stdout).toBe(
			'check-provenance: refused: expected no arguments\n',
		);
	});

	it('outside a repository → could not run, exit 2', () => {
		const repo = repoWith({});
		const result = spawnSync(process.execPath, [ENTRY], {
			cwd: repo.root,
			env: isolatedEnvironment(repo),
			encoding: 'utf8',
		});
		expect(result.status).toBe(2);
		expect(result.stderr).toMatch(/^check-provenance: could not run: /);
	});

	it('no git on the PATH → could not run, the first call named with the spawn error', () => {
		const repo = repoWith({});
		const empty = path.join(repo.root, 'empty-bin');
		mkdirSync(empty);
		const result = run(repo, [], { PATH: empty });
		expect(result.status).toBe(2);
		expect(result.stdout).toBe('');
		expect(result.stderr).toBe(
			'check-provenance: could not run: git rev-parse --local-env-vars failed: spawnSync git ENOENT\n',
		);
	});

	it('a git that exits 7 writing fatal: boom to stderr → could not run, the first call named with that line', () => {
		const repo = repoWith({});
		const result = run(repo, [], {
			PATH: fakeGit(repo, "echo 'fatal: boom' >&2; exit 7"),
		});
		expect(result.status).toBe(2);
		expect(result.stdout).toBe('');
		expect(result.stderr).toBe(
			'check-provenance: could not run: git rev-parse --local-env-vars failed: fatal: boom\n',
		);
	});

	it('a git killed by SIGTERM → could not run, the first call named with the signal', () => {
		const repo = repoWith({});
		const result = run(repo, [], { PATH: fakeGit(repo, 'kill -TERM $$') });
		expect(result.status).toBe(2);
		expect(result.stdout).toBe('');
		expect(result.stderr).toBe(
			'check-provenance: could not run: git rev-parse --local-env-vars failed: signal SIGTERM\n',
		);
	});

	it('an in-scope file the process cannot read → could not run, nothing listed', () => {
		const repo = repoWith({ 'src/a/README.md': '[measured: x]\n' });
		const file = path.join(repo.worktree, 'src/a/README.md');
		chmodSync(file, 0o000);
		const result = run(repo);
		chmodSync(file, 0o644);
		expect(result.status).toBe(2);
		expect(result.stdout).toBe('');
		expect(result.stderr).toMatch(
			/^check-provenance: could not run: EACCES: permission denied, open /,
		);
	});

	it('a git that exits 7 silently → could not run, the first call named with its exit status', () => {
		const repo = repoWith({});
		const result = run(repo, [], { PATH: fakeGit(repo, 'exit 7') });
		expect(result.status).toBe(2);
		expect(result.stdout).toBe('');
		expect(result.stderr).toBe(
			'check-provenance: could not run: git rev-parse --local-env-vars failed: exit status 7\n',
		);
	});

	it('outside a repository → the cause names the call by its arguments after the fixed three', () => {
		const repo = repoWith({});
		const result = spawnSync(process.execPath, [ENTRY], {
			cwd: repo.root,
			env: isolatedEnvironment(repo),
			encoding: 'utf8',
		});
		expect(result.stderr).toMatch(
			/^check-provenance: could not run: git rev-parse --show-toplevel failed: fatal: not a git repository/,
		);
	});

	it('an argument → refused, exit 3, with no git on the PATH', () => {
		const repo = repoWith({});
		const empty = path.join(repo.root, 'empty-bin');
		mkdirSync(empty);
		const result = run(repo, ['--all'], { PATH: empty });
		expect(result.status).toBe(3);
		expect(result.stdout).toBe(
			'check-provenance: refused: expected no arguments\n',
		);
	});
});
