import {
	chmodSync,
	mkdirSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';

import {
	check,
	commitFile,
	ranStep,
	readyRepo,
	repos,
	TIMEOUT,
} from './check-merge-repo.js';
import { removeTempRepo, runGit } from './temp-repo.js';

afterEach(() => {
	repos.splice(0).forEach(removeTempRepo);
});

// WHY built from parts: this file is in the provenance check's scope, and a
// literal reference here would be a flag of its own.
const DATED = `(human ${'ruling'} ${'2026'}-08-13)`;
const TAG = `[${'measured'}: a probe]`;

describe('the merge check refuses a branch that leaves a task reference', () => {
	it(
		'a changed module README holding a dated ruling → provenance, exit 3, no step run',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'src/a/README.md', `# a\n\nA skip ${DATED}.\n`);
			const result = check(repo, ['main']);
			expect(result.status).toBe(3);
			expect(result.stdout).toContain(
				`check-merge: refused (provenance): task references in files the branch changes: src/a/README.md:3 (dated-ruling: ${'ruling'} ${'2026'}-08-13)`,
			);
			expect(ranStep(repo, 'typecheck')).toBe(false);
		},
		TIMEOUT,
	);

	it(
		'each flag of each changed file is named, in git order',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'scripts/b.mjs', `// ${TAG}\n`);
			commitFile(repo, 'src/a/DOCS.md', `x\n${DATED} ${TAG}\n`);
			const result = check(repo, ['main']);
			expect(result.stdout).toContain(
				`: scripts/b.mjs:1 (measured-tag: [${'measured'}:), src/a/DOCS.md:2 (dated-ruling: ${'ruling'} ${'2026'}-08-13), src/a/DOCS.md:2 (measured-tag: [${'measured'}:)`,
			);
		},
		TIMEOUT,
	);

	// WHY the exit-0 rows below can never be red first: they guard against an
	// implementation that reads too much, and pass against today's check.
	it(
		'a flag in a file the branch does not change refuses nothing',
		() => {
			const repo = readyRepo();
			runGit(repo, ['checkout', '--quiet', 'main']);
			commitFile(repo, 'src/old/README.md', `${DATED}\n`);
			runGit(repo, ['checkout', '--quiet', 'feat']);
			runGit(repo, ['merge', '--quiet', '--no-ff', '-m', 'base', 'main']);
			expect(check(repo, ['main']).status).toBe(0);
		},
		TIMEOUT,
	);

	it(
		'a flag in an out-of-scope file the branch changes refuses nothing',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'src/a/LOSS-LEDGER.md', `${DATED}\n`);
			commitFile(repo, 'notes/plan.md', `${DATED}\n`);
			expect(check(repo, ['main']).status).toBe(0);
		},
		TIMEOUT,
	);

	it(
		'a file the branch only moves is not read',
		() => {
			const repo = readyRepo();
			runGit(repo, ['checkout', '--quiet', 'main']);
			commitFile(repo, 'src/old/README.md', `${DATED}\n`);
			runGit(repo, ['checkout', '--quiet', 'feat']);
			runGit(repo, ['merge', '--quiet', '--no-ff', '-m', 'base', 'main']);
			runGit(repo, ['mv', '--', 'src/old/README.md', 'src/old/DOCS.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'move']);
			expect(check(repo, ['main']).status).toBe(0);
		},
		TIMEOUT,
	);

	it(
		'a base that moved past the branch refuses not-inside alone, never provenance',
		() => {
			const repo = readyRepo();
			runGit(repo, ['checkout', '--quiet', 'main']);
			commitFile(repo, 'src/base/README.md', `${DATED}\n`);
			runGit(repo, ['checkout', '--quiet', 'feat']);
			const result = check(repo, ['main']);
			expect(result.status).toBe(3);
			expect(result.stdout).toContain('check-merge: refused (not-inside)');
			expect(result.stdout).not.toContain('(provenance)');
		},
		TIMEOUT,
	);

	it(
		'a file the branch deletes is not read',
		() => {
			const repo = readyRepo();
			runGit(repo, ['checkout', '--quiet', 'main']);
			commitFile(repo, 'src/gone/README.md', `${DATED}\n`);
			runGit(repo, ['checkout', '--quiet', 'feat']);
			runGit(repo, ['merge', '--quiet', '--no-ff', '-m', 'base', 'main']);
			runGit(repo, ['rm', '--quiet', '--', 'src/gone/README.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'gone']);
			expect(check(repo, ['main']).status).toBe(0);
		},
		TIMEOUT,
	);

	it(
		'a changed path the worktree holds as a link is skipped, not read',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'notes/plan.md', `${DATED}\n`);
			mkdirSync(path.join(repo.worktree, 'src/a'), { recursive: true });
			symlinkSync(
				'../../notes/plan.md',
				path.join(repo.worktree, 'src/a/README.md'),
			);
			runGit(repo, ['add', 'src/a/README.md']);
			runGit(repo, ['commit', '--quiet', '-m', 'link']);
			const result = check(repo, ['main']);
			expect(result.status).toBe(0);
			expect(result.stdout).not.toContain('(provenance)');
		},
		TIMEOUT,
	);

	it(
		'a changed file the worktree no longer holds is skipped, not an error',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'src/a/README.md', `${DATED}\n`);
			rmSync(path.join(repo.worktree, 'src/a/README.md'));
			const result = check(repo, ['main']);
			expect(result.status).toBe(3);
			expect(result.stdout).not.toContain('(provenance)');
			expect(result.stderr).toBe('');
		},
		TIMEOUT,
	);

	it(
		'a changed path whose directory the worktree replaced with a file is skipped, not an error',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'src/a/README.md', `${DATED}\n`);
			rmSync(path.join(repo.worktree, 'src/a'), { recursive: true });
			writeFileSync(path.join(repo.worktree, 'src/a'), 'now a file\n');
			const result = check(repo, ['main']);
			expect(result.status).toBe(3);
			expect(result.stdout).not.toContain('(provenance)');
			expect(result.stderr).toBe('');
		},
		TIMEOUT,
	);

	it(
		'a changed path under a directory the check cannot open → could not run, exit 2',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'src/a/README.md', 'fine\n');
			const directory = path.join(repo.worktree, 'src/a');
			chmodSync(directory, 0o000);
			let result;
			try {
				result = check(repo, ['main']);
			} finally {
				chmodSync(directory, 0o755);
			}
			expect(result.status).toBe(2);
			expect(result.stderr).toMatch(/^check-merge: could not run: EACCES/m);
		},
		TIMEOUT,
	);

	it(
		'a changed in-scope file that cannot be read → could not run, exit 2',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'src/a/README.md', 'fine\n');
			chmodSync(path.join(repo.worktree, 'src/a/README.md'), 0o000);
			const result = check(repo, ['main']);
			expect(result.status).toBe(2);
			expect(result.stderr).toMatch(/^check-merge: could not run: EACCES/m);
			expect(ranStep(repo, 'typecheck')).toBe(false);
		},
		TIMEOUT,
	);
});
