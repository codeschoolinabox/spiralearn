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
	it.skip(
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

	it.skip(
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
	it.skip(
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

	it.skip(
		'a flag in an out-of-scope file the branch changes refuses nothing',
		() => {
			const repo = readyRepo();
			commitFile(repo, 'src/a/LOSS-LEDGER.md', `${DATED}\n`);
			commitFile(repo, 'notes/plan.md', `${DATED}\n`);
			expect(check(repo, ['main']).status).toBe(0);
		},
		TIMEOUT,
	);

	it.skip(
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

	it.skip(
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

	it.skip(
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
});
