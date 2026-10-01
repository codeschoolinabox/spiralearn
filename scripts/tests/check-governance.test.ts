import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	createTempRepo,
	removeTempRepo,
	runEntry,
	runGit,
	writeWorktreeFile,
	type RunResult,
	type TempRepo,
} from './temp-repo.js';

// WHY a throwaway repository: whether git counts a missing path as ignored
// depends on the repository's own .gitignore and on no global excludes file,
// which is what a fresh checkout or a CI runner sees.
describe('check-governance in a fresh checkout', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(repo, '.gitignore', '.claude/cache/\n');
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			'# Probe\n\nThe oracle writes `.claude/cache/`; `.claude/nothing/` is gone.\n',
		);
		writeWorktreeFile(repo, '.claude/README.md', '# Claude\n');
		writeWorktreeFile(repo, 'scripts/README.md', '# Scripts\n');
		writeWorktreeFile(repo, 'package.json', '{ "scripts": {} }\n');
		writeWorktreeFile(repo, 'node_modules/.bin/.keep', '');
		runGit(repo, [
			'add',
			'.gitignore',
			'CLAUDE.md',
			'.claude/README.md',
			'scripts/README.md',
			'package.json',
		]);
		runGit(repo, ['commit', '--quiet', '-m', 'add: the fixture']);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('a gitignored directory not yet created is not reported missing', () => {
		expect(run.stdout).not.toContain('.claude/cache/ does not exist');
	});

	it('a missing directory nothing ignores is still reported missing', () => {
		expect(run.stdout).toContain('.claude/nothing/ does not exist');
	});
});
