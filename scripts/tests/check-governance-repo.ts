import { runGit, writeWorktreeFile, type TempRepo } from './temp-repo.js';

// WHY a module of its own: the governance checker's process tests share these
// builders across the check-governance-*.test.ts files, split so vitest runs
// them in parallel files.

export function commitCleanCorpus(repo: TempRepo, claude: string) {
	writeWorktreeFile(repo, 'CLAUDE.md', claude);
	writeWorktreeFile(
		repo,
		'HUMANS.md',
		'# Humans\n\n## Verification\n\nText.\n',
	);
	writeWorktreeFile(repo, '.claude/README.md', '# Claude\n');
	writeWorktreeFile(
		repo,
		'.claude/agents/reviewer.md',
		'---\nname: reviewer\ndescription: The reviewer.\n---\n\n# reviewer\n',
	);
	writeWorktreeFile(repo, 'scripts/README.md', '# Scripts\n');
	writeWorktreeFile(repo, 'package.json', '{ "scripts": {} }\n');
	writeWorktreeFile(repo, 'node_modules/.bin/.keep', '');
	runGit(repo, [
		'add',
		'CLAUDE.md',
		'HUMANS.md',
		'.claude/README.md',
		'.claude/agents/reviewer.md',
		'scripts/README.md',
		'package.json',
	]);
	runGit(repo, ['commit', '--quiet', '-m', 'add: the fixture']);
}
