import { chmodSync, existsSync, symlinkSync, writeFileSync } from 'node:fs';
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

	it('a corpus with no reviewer is a roster error', () => {
		expect(run.stdout).toContain('error [roster] whole document');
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

	it('git check-ignore reads it as a path, never as pathspec magic', () => {
		expect(run.stderr).not.toContain('pathspec magic');
	});

	it('the run reaches its report and exits 0', () => {
		expect(run.status).toBe(0);
	});

	it('a gitignored path in the same document still reads as gitignored', () => {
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

	it('git check-ignore is never asked about a path outside the repository', () => {
		expect(run.stderr).not.toContain('outside repository');
	});

	it('the token resolves to the top level, and its missing file is reported', () => {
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

	it('git check-ignore is never asked about a path beyond a symbolic link', () => {
		expect(run.stderr).not.toContain('beyond a symbolic link');
	});

	it('the run reaches its report and exits 0', () => {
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

	it('a bare citation on a changed line naming a heading its file lacks is an error at that line', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'error [bare-citations] line 4',
		);
	});

	it('that error exits 1', () => {
		expect(runEntry(repo, 'check-governance.mjs').status).toBe(1);
	});

	it('a bare citation on an unchanged line is not judged', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).not.toContain(
			'[bare-citations] line 3',
		);
	});

	it('every line of an untracked corpus document counts as changed', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'Missing too',
		);
	});

	it('a corpus document rewritten unchanged adds no changed line and the run still reports', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toMatch(
			/\d+ errors?, \d+ advisor/,
		);
	});

	it('a Not yet ruled mark on a changed line of HUMANS.md is listed as an advisory', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'advisory [not-yet-ruled] line 5',
		);
	});

	it('an agent whose frontmatter holds a --- inside a line is a frontmatter error at that line', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'error [frontmatter] line 3',
		);
	});

	it('paths after -- limit the changed lines to them', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', 'CLAUDE.md']).stdout,
		).not.toContain('Missing too');
	});

	it('paths after -- keep the changed lines of the paths given', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', 'CLAUDE.md']).stdout,
		).toContain('error [bare-citations] line 4');
	});
});

// WHY nothing here passes a flag: the checker lists each published command
// for the author to run by hand and runs none of them, so no line of a
// document runs with nobody in the loop.
describe('check-governance with published commands on changed lines', () => {
	let repo: TempRepo;
	const override = String.fromCodePoint(0x202e);

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			`# Probe\n\nNothing here.\nCount with \`git grep -c Verification\`.\nMissing: \`git ls-files --error-unmatch -- '${override}x'\`.\n`,
		);
	});
	afterAll(() => removeTempRepo(repo));

	it('lists each command for the author to run by hand', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'published command `git grep -c Verification` — listed, not run: run it by hand only if it is the evidence for a claim and read-only',
		);
	});

	it('published commands are advisories, so a corpus otherwise clean exits 0', () => {
		expect(runEntry(repo, 'check-governance.mjs').status).toBe(0);
	});

	it('a listed command prints escaped', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			"git ls-files --error-unmatch -- '\\u{202e}x'",
		);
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

	it('a --migration line holding an escape character prints it escaped', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--migration',
				'source.md@HEAD',
				'destination.md',
			]).stdout,
		).toContain('Lost \\u{1b}[31mred');
	});

	it('a --migration line never prints the escape character raw', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--migration',
				'source.md@HEAD',
				'destination.md',
			]).stdout,
		).not.toContain(escape);
	});

	it('a fail-closed cause naming a corpus path holding an escape character prints it escaped', () => {
		symlinkSync(
			'nowhere.md',
			path.join(repo.worktree, '.claude', `bad${escape}.md`),
		);
		expect(runEntry(repo, 'check-governance.mjs').stderr).toContain(
			'bad\\u{1b}.md',
		);
	});
});

// WHY every document a clean corpus needs: the run must fail on the HEAD read
// alone, never on a roster or claims finding a missing document would raise.
describe('check-governance before the first commit', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(repo, 'CLAUDE.md', '# Probe\n\nNothing here.\n');
		writeWorktreeFile(repo, '.claude/README.md', '# Claude\n');
		writeWorktreeFile(
			repo,
			'.claude/agents/reviewer.md',
			'---\nname: reviewer\ndescription: The reviewer.\n---\n\n# reviewer\n',
		);
		writeWorktreeFile(repo, 'scripts/README.md', '# Scripts\n');
		writeWorktreeFile(repo, 'package.json', '{ "scripts": {} }\n');
		writeWorktreeFile(repo, 'node_modules/.bin/.keep', '');
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('a failed HEAD read exits 1', () => {
		expect(run.status).toBe(1);
	});

	it('a failed HEAD read prints its cause naming HEAD', () => {
		expect(run.stderr).toContain('HEAD');
	});
});

describe('check-governance with no scripts document', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(repo, 'CLAUDE.md', '# Probe\n\nNothing here.\n');
		writeWorktreeFile(repo, '.claude/README.md', '# Claude\n');
		writeWorktreeFile(
			repo,
			'.claude/agents/reviewer.md',
			'---\nname: reviewer\ndescription: The reviewer.\n---\n\n# reviewer\n',
		);
		writeWorktreeFile(repo, 'scripts/.keep', '');
		writeWorktreeFile(repo, 'package.json', '{ "scripts": {} }\n');
		writeWorktreeFile(repo, 'node_modules/.bin/.keep', '');
		runGit(repo, [
			'add',
			'CLAUDE.md',
			'.claude/README.md',
			'.claude/agents/reviewer.md',
			'package.json',
		]);
		runGit(repo, ['commit', '--quiet', '-m', 'add: the fixture']);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('a corpus glob that matches nothing exits 1', () => {
		expect(run.status).toBe(1);
	});

	it('a corpus glob that matches nothing is named in its cause', () => {
		expect(run.stderr).toContain('scripts/**/*.md matched nothing');
	});
});

describe('check-governance given a path outside the repository', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
	});
	afterAll(() => removeTempRepo(repo));

	it('a failed diff read exits 1', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', '../outside.md']).status,
		).toBe(1);
	});

	it('a failed diff read names the diff in its cause', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', '../outside.md']).stderr,
		).toContain('diff-index');
	});
});

// WHY a heading dropped and a dead link added in one document: the headings
// check alone reads the corpus at HEAD, and the links check alone reads link
// targets, so each finding shows its check ran on what the entry loaded.
describe('check-governance on a heading dropped and a dead link', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\n## Kept\n\n## Dropped\n');
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			'# Probe\n\n## Kept\n\nSee [gone](gone.md).\n',
		);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('a heading at HEAD missing from the working corpus is a headings advisory', () => {
		expect(run.stdout).toContain(
			'heading "Dropped" existed at HEAD and is missing from the entire working corpus',
		);
	});

	it('a dead link is a links error at its line', () => {
		expect(run.stdout).toContain('error [links] line 5');
	});
});

describe('check-governance --migration with nothing lost', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(repo, 'source.md', '# Kept\n');
		runGit(repo, ['add', 'source.md']);
		runGit(repo, ['commit', '--quiet', '-m', 'add: the source']);
		writeWorktreeFile(repo, 'destination.md', '# Kept\n');
	});
	afterAll(() => removeTempRepo(repo));

	it('a successful run exits 0', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--migration',
				'source.md@HEAD',
				'destination.md',
			]).status,
		).toBe(0);
	});

	it('an unresolvable ref exits nonzero', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--migration',
				'source.md@nowhere',
				'destination.md',
			]).status,
		).not.toBe(0);
	});

	it('a destination that does not exist exits nonzero', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--migration',
				'source.md@HEAD',
				'destination.md',
				'missing.md',
			]).status,
		).not.toBe(0);
	});
});

// WHY more than 64 KiB of report: a pipe holds 64 KiB, and an exit that does
// not wait for stdout to drain cuts the report there, its summary line lost.
describe('check-governance with a report over 64 KiB', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			`# Probe\n\nNothing here.\n${'Count with `git grep -c Verification`.\n'.repeat(1000)}`,
		);
	});
	afterAll(() => removeTempRepo(repo));

	it('the report arrives whole, its summary line last', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'\n0 errors, 1000 advisories\n',
		);
	});
});

// WHY an escape character in the ref: the --migration failure's cause prints
// outside the report, and git's message carries the ref as given.
describe('check-governance --migration failing on a ref holding an escape character', () => {
	let repo: TempRepo;
	let run: RunResult;
	const escape = String.fromCharCode(27);

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(repo, 'destination.md', '# Kept\n');
		run = runEntry(repo, 'check-governance.mjs', [
			'--migration',
			`CLAUDE.md@no${escape}where`,
			'destination.md',
		]);
	});
	afterAll(() => removeTempRepo(repo));

	it('the cause prints the ref escaped', () => {
		expect(run.stderr).toContain('no\\u{1b}where');
	});

	it('the cause never prints the escape character raw', () => {
		expect(run.stderr).not.toContain(escape);
	});
});

// WHY a command that would leave a file: the checker lists each published
// command and runs none, so the file it would write never appears.
describe('check-governance with a published command that would write a file', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			'# Probe\n\nNothing here.\nSort with `sort -o ran.txt CLAUDE.md`.\n',
		);
		runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('the command is never run', () => {
		expect(existsSync(path.join(repo.worktree, 'ran.txt'))).toBe(false);
	});
});

// WHY a monitor that leaves a file outside the worktree: git runs a configured
// core.fsmonitor program on every call that reads the index, and the file it
// leaves is the only trace that it ran.
describe('check-governance in a repository with a file-system monitor configured', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		const monitor = path.join(repo.root, 'monitor.sh');
		writeFileSync(
			monitor,
			`#!/bin/sh\ntouch "${path.join(repo.root, 'monitor-ran')}"\nexit 1\n`,
		);
		chmodSync(monitor, 0o755);
		runGit(repo, ['config', 'core.fsmonitor', monitor]);
		runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('the monitor never runs', () => {
		expect(existsSync(path.join(repo.root, 'monitor-ran'))).toBe(false);
	});
});

// WHY a document over 1 MiB: execFileSync caps what it reads at 1 MiB by
// default, so a capped read of the document at HEAD would fail the run.
describe('check-governance on a corpus document over 1 MiB at HEAD', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(repo, 'BIG.md', `# Big\n\n${'Line.\n\n'.repeat(200000)}`);
		runGit(repo, ['add', 'BIG.md']);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
	});
	afterAll(() => removeTempRepo(repo));

	it('the document is read whole and a clean corpus exits 0', () => {
		expect(runEntry(repo, 'check-governance.mjs').status).toBe(0);
	});
});
