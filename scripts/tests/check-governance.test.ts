import { symlinkSync } from 'node:fs';
import path from 'node:path';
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

// WHY a colon: a backticked token opening with `:` reaches `git check-ignore`
// as a missing-path candidate, and git reads a leading `:` as pathspec magic.
// WHY a gitignored path beside it: git asks about every missing path in one
// batch, so a run that swallowed git's fatal error instead of keeping the
// token from it would read every ignored path in the batch as missing.
describe('check-governance on a token opening with a colon', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(
			repo,
			'# Probe\n\nThe reason prints `:<line>` beside it.\nThe oracle writes `.claude/cache/`.\n',
		);
		writeWorktreeFile(repo, '.gitignore', '.claude/cache/\n');
		runGit(repo, ['add', '.gitignore']);
		runGit(repo, ['commit', '--quiet', '-m', 'add: the ignore file']);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('git check-ignore reads it as a path, never as pathspec magic', () => {
		expect(run.stderr).not.toContain('pathspec magic');
	});

	it.skip('the run reaches its report and exits 0', () => {
		expect(run.status).toBe(0);
	});

	it.skip('a gitignored path in the same document still reads as gitignored', () => {
		expect(run.stdout).toContain('is gitignored');
	});
});

// WHY a token climbing above the repository: `git check-ignore` refuses a
// path outside the repository with a fatal error, and the existence check
// would read outside it.
describe('check-governance on a token climbing above the repository', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nSee `../nope.md` beside it.\n');
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('git check-ignore is never asked about a path outside the repository', () => {
		expect(run.stderr).not.toContain('outside repository');
	});

	it.skip('the token resolves to the top level, and its missing file is reported', () => {
		expect(run.stdout).toContain('../nope.md — nope.md does not exist');
	});
});

// WHY a symbolic link to a folder: `git check-ignore` refuses a path below
// one with a fatal error, which would end the whole run.
describe('check-governance on a path below a symbolic link', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nSee `nm/x.js` beside it.\n');
		writeWorktreeFile(repo, 'real/.keep', '');
		symlinkSync('real', path.join(repo.worktree, 'nm'));
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('git check-ignore is never asked about a path beyond a symbolic link', () => {
		expect(run.stderr).not.toContain('beyond a symbolic link');
	});

	it.skip('the run reaches its report and exits 0', () => {
		expect(run.status).toBe(0);
	});
});

function commitCleanCorpus(repo: TempRepo, claude: string) {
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

// WHY a working tree that differs from HEAD: the new checks judge only the
// lines a change adds or edits, read from git's own diff of the working tree
// against HEAD, plus every line of an untracked corpus document.
describe('check-governance on changed lines', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nOld: HUMANS.md § Gone.\n');
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			'# Probe\n\nOld: HUMANS.md § Gone.\nSee HUMANS.md § Nonexistent.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/notes.md',
			'See HUMANS.md § Missing too.\n',
		);
		writeWorktreeFile(repo, '.claude/README.md', '# Claude\n');
		writeWorktreeFile(
			repo,
			'HUMANS.md',
			'# Humans\n\n## Verification\n\nText. Not yet ruled: a reading of mine.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/agents/zz-dash.md',
			'---\nname: zz-dash\ndescription: a---b\ntools: Read\n---\n',
		);
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('a bare citation on a changed line naming a heading its file lacks is an error at that line', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'error [bare-citations] line 4',
		);
	});

	it.skip('that error exits 1', () => {
		expect(runEntry(repo, 'check-governance.mjs').status).toBe(1);
	});

	it.skip('a bare citation on an unchanged line is not judged', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).not.toContain(
			'[bare-citations] line 3',
		);
	});

	it.skip('every line of an untracked corpus document counts as changed', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'Missing too',
		);
	});

	it.skip('a corpus document rewritten unchanged adds no changed line and the run still reports', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toMatch(
			/\d+ errors?, \d+ advisor/,
		);
	});

	it.skip('a Not yet ruled mark on a changed line of HUMANS.md is listed as an advisory', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'advisory [not-yet-ruled] line 5',
		);
	});

	it.skip('an agent whose frontmatter holds a --- inside a line is a frontmatter error at that line', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'error [frontmatter] line 3',
		);
	});

	it.skip('paths after -- limit the changed lines to them', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', 'CLAUDE.md']).stdout,
		).not.toContain('Missing too');
	});

	it.skip('paths after -- keep the changed lines of the paths given', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', 'CLAUDE.md']).stdout,
		).toContain('error [bare-citations] line 4');
	});
});

// WHY CI is set by the cases that need it: the runner must never execute a
// published command under CI, and an empty CI reads as unset; the temporary
// repository's environment drops any CI the test run inherited.
describe('check-governance with published commands on changed lines', () => {
	let repo: TempRepo;
	const override = String.fromCodePoint(0x202e);

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			`# Probe\n\nNothing here.\nCount with \`git grep -c Verification\`.\nNever \`git grep --open=echo x\`.\nMissing: \`git ls-files --error-unmatch -- '${override}x'\`.\n`,
		);
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('by default lists the commands, not run, and says how to run them', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'published commands listed, not run: pass --run-published, with CI unset',
		);
	});

	it.skip('by default runs no command', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).not.toContain(
			'first line: CLAUDE.md:1',
		);
	});

	it.skip('with --run-published and CI unset runs a runnable command', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published']).stdout,
		).toContain('first line: CLAUDE.md:1');
	});

	it.skip('with --run-published and CI empty, which reads as unset, runs a runnable command', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published'], { CI: '' })
				.stdout,
		).toContain('first line: CLAUDE.md:1');
	});

	it.skip('with --run-published and CI set runs no command', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published'], {
				CI: 'true',
			}).stdout,
		).not.toContain('first line: CLAUDE.md:1');
	});

	it.skip('with --run-published and CI set still lists the commands as not run', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published'], {
				CI: 'true',
			}).stdout,
		).toContain('published commands listed, not run');
	});

	it.skip('with --run-published, a pager option in a published git grep is not run', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published']).stdout,
		).toContain('`git grep --open=echo x` — not run:');
	});

	it.skip('published commands are advisories, so a corpus otherwise clean exits 0', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published']).status,
		).toBe(0);
	});

	it.skip('with --run-published, a command git complains about leaves nothing of it on the entry’s stderr', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published']).stderr,
		).not.toContain(override);
	});

	it.skip('with --run-published, the command that ran prints escaped', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--run-published']).stdout,
		).toContain("git ls-files --error-unmatch -- '\\u{202e}x'");
	});
});

// WHY both of the entry's own print sites: the report escapes findings, but
// the --migration lines and a fail-closed cause print outside it, and each
// can carry a corpus file's text or name.
describe('check-governance escapes what it prints outside the report', () => {
	let repo: TempRepo;
	const escape = String.fromCharCode(27);

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(repo, 'source.md', `# Lost ${escape}[31mred\n`);
		runGit(repo, ['add', 'source.md']);
		runGit(repo, ['commit', '--quiet', '-m', 'add: the source']);
		writeWorktreeFile(repo, 'destination.md', '# Kept\n');
	});
	afterAll(() => removeTempRepo(repo));

	it.skip('a --migration line holding an escape character prints it escaped', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--migration',
				'source.md@HEAD',
				'destination.md',
			]).stdout,
		).toContain('Lost \\u{1b}[31mred');
	});

	it.skip('a --migration line never prints the escape character raw', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--migration',
				'source.md@HEAD',
				'destination.md',
			]).stdout,
		).not.toContain(escape);
	});

	it.skip('a fail-closed cause naming a corpus path holding an escape character prints it escaped', () => {
		symlinkSync(
			'nowhere.md',
			path.join(repo.worktree, '.claude', `bad${escape}.md`),
		);
		expect(runEntry(repo, 'check-governance.mjs').stderr).toContain(
			'bad\\u{1b}.md',
		);
	});
});
