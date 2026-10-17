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
// default, so a capped read of the document at HEAD would fail the run. WHY
// its own time limit: the run parses and outlines that document twice, which
// takes about half the default five seconds on its own.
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
	}, 10_000);
});

// WHY one plant per check, each in a document of its own: each finding shows
// its check ran on what the entry outlined, and no plant raises another's.
// WHY a src/ document holding the quoted words: only the corpus is searched
// for where a quote's words stand now.
describe('check-governance with every stale-pointer check wired', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(
			repo,
			'.claude/quote.md',
			'# Quote\n\nThe rule [§ Verification](../HUMANS.md#verification) says "every change carries its tests" today.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/stub.md',
			'# Stub\n\n## Old\n\nMoved to [the new place](#new).\n\n## New\n\nThe rules are here now, in full.\n\nSee [the old place](#old) for more.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/canon.md',
			'# Canon\n\n## Home\n\nThe rule is argued in [the rules](#rules).\n\n## Rules\n\nThe rule is argued in [the old notes](#notes).\n\n## Notes\n\nText of the rule, in full, here.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/side.md',
			'# Side\n\n## Target\n\nText here.\n\n## Later\n\nSee [the target](#target) below for the rule.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/self.md',
			'# Self\n\n## Rule\n\nThe rule holds in every case (see [the rule](#rule)) for each change.\n',
		);
		writeWorktreeFile(
			repo,
			'src/notes/DOCS.md',
			'# Notes\n\nEvery change carries its tests.\n',
		);
		runGit(repo, [
			'add',
			'.claude/quote.md',
			'.claude/stub.md',
			'.claude/canon.md',
			'.claude/side.md',
			'.claude/self.md',
			'src/notes/DOCS.md',
		]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('a quote its cited section no longer says is a quote-source error at its line', () => {
		expect(run.stdout).toContain('error [quote-source] line 3');
	});

	it('a quote whose words stand only outside the corpus is sent to be reworded', () => {
		expect(run.stdout).toContain(
			'— fix: reword the quote, or restore its source',
		);
	});

	it('a link landing on a forwarding stub is a stub-target advisory at its line', () => {
		expect(run.stdout).toContain('advisory [stub-target] line 11');
	});

	it('a home claim whose place claims another home is a canonical-claim advisory at its line', () => {
		expect(run.stdout).toContain('advisory [canonical-claim] line 5');
	});

	it('a "below" pointing at a section above is a positional advisory at its line', () => {
		expect(run.stdout).toContain('advisory [positional] line 9');
	});

	it('a citation of the section it sits in is a self-link advisory at its line', () => {
		expect(run.stdout).toContain('advisory [self-link] line 5');
	});

	it('the quote-source error exits 1', () => {
		expect(run.status).toBe(1);
	});

	it('paths after -- do not limit the quote-source check', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', 'CLAUDE.md']).stdout,
		).toContain('error [quote-source] line 3');
	});

	it('paths after -- do not limit the stub-target check', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', 'CLAUDE.md']).stdout,
		).toContain('advisory [stub-target] line 11');
	});
});

// WHY a src/ document holding the lost words: only the corpus counts as
// saying them now, so the quote stays orphaned.
describe('check-governance on a quote whose source the working tree removed', () => {
	let repo: TempRepo;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(
			repo,
			'.claude/orphan.md',
			'# Orphan\n\nThe checker once said "each pointer keeps its place" here.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/source.md',
			'# Source\n\nEach pointer keeps its place in the corpus.\n',
		);
		writeWorktreeFile(
			repo,
			'src/notes/DOCS.md',
			'# Notes\n\nEach pointer keeps its place in the tree.\n',
		);
		runGit(repo, [
			'add',
			'.claude/orphan.md',
			'.claude/source.md',
			'src/notes/DOCS.md',
		]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(
			repo,
			'.claude/source.md',
			'# Source\n\nNothing stays the same.\n',
		);
	});
	afterAll(() => removeTempRepo(repo));

	it('the quote is a quote-orphaned advisory at its line', () => {
		expect(runEntry(repo, 'check-governance.mjs').stdout).toContain(
			'advisory [quote-orphaned] line 3',
		);
	});

	it('paths after -- do not limit it', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--', 'CLAUDE.md']).stdout,
		).toContain('advisory [quote-orphaned] line 3');
	});
});

// WHY a sentence moved and a section rewritten in the working tree: the review
// packet lists what a change does to the corpus at HEAD, and judges nothing.
describe('check-governance with --packet', () => {
	let repo: TempRepo;
	let withPacket: RunResult;
	let without: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(
			repo,
			'.claude/moved.md',
			'# Moved\n\n## First\n\nThe table above lists every check the corpus runs today.\n\n## Second\n\nText of the second section.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/claim.md',
			'# Claim\n\n## Rule\n\nEvery change carries its tests.\n\n## Use\n\nAs [the rule](#rule) says, each change is tested.\n',
		);
		runGit(repo, ['add', '.claude/moved.md', '.claude/claim.md']);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		writeWorktreeFile(
			repo,
			'.claude/moved.md',
			'# Moved\n\n## First\n\nText of the first section.\n\n## Second\n\nText of the second section.\n\nThe table above lists every check the corpus runs today.\n',
		);
		writeWorktreeFile(
			repo,
			'.claude/claim.md',
			'# Claim\n\n## Rule\n\nEvery change carries its review.\n\n## Use\n\nAs [the rule](#rule) says, each change is tested.\n',
		);
		withPacket = runEntry(repo, 'check-governance.mjs', ['--packet']);
		without = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('a moved sentence holding a position word is a moved-positional advisory at its line', () => {
		expect(withPacket.stdout).toContain('advisory [moved-positional] line 11');
	});

	it('a claim about a section the change rewrote is a claim-inbound advisory at its line', () => {
		expect(withPacket.stdout).toContain('advisory [claim-inbound] line 9');
	});

	it('paths after -- do not limit the packet', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--packet', '--', 'CLAUDE.md'])
				.stdout,
		).toContain('advisory [moved-positional] line 11');
	});

	it('without --packet, no moved sentence is listed', () => {
		expect(without.stdout).not.toContain('[moved-positional]');
	});

	it('without --packet, no claim is listed', () => {
		expect(without.stdout).not.toContain('[claim-inbound]');
	});

	it('without --packet, the run still reaches its report', () => {
		expect(without.stdout).toMatch(
			/governance corpus clean|\d+ errors?, \d+ advisor/,
		);
	});
});

// WHY an escape character in a refused argument: the cause prints outside the
// report, naming the argument as written.
describe('check-governance given an argument it does not read', () => {
	let repo: TempRepo;
	let run: RunResult;
	let escaped: RunResult;
	const escape = String.fromCharCode(27);

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		run = runEntry(repo, 'check-governance.mjs', ['--paket']);
		escaped = runEntry(repo, 'check-governance.mjs', [`--pa${escape}ket`]);
	});
	afterAll(() => removeTempRepo(repo));

	it('exits 1', () => {
		expect(run.status).toBe(1);
	});

	it('names the argument it refused in its cause', () => {
		expect(run.stderr).toContain('refused argument --paket');
	});

	it('runs no check, so nothing prints on stdout', () => {
		expect(run.stdout).toBe('');
	});

	it('prints an escape character in the argument escaped', () => {
		expect(escaped.stderr).toContain('--pa\\u{1b}ket');
	});

	it('never prints the escape character raw', () => {
		expect(escaped.stderr).not.toContain(escape);
	});
});

// WHY a replace ref: without --no-replace-objects, a read at HEAD sees the
// replacement while HEAD still names the original commit, and the patch pairs
// the original blob's index line with the replacement's lines.
describe("check-governance with HEAD's blob of a document replaced", () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(
			repo,
			'# Probe\n\n## Kept\n\nRun `git grep -c Kept` once.\n',
		);
		writeWorktreeFile(repo, 'phantom.txt', '# Probe\n\n## Phantom\n');
		const original = runGit(repo, [
			'rev-parse',
			'HEAD:CLAUDE.md',
		]).stdout.trim();
		const phantom = runGit(repo, [
			'hash-object',
			'-w',
			'phantom.txt',
		]).stdout.trim();
		runGit(repo, ['replace', original, phantom]);
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			'# Probe\n\n## Kept\n\nRun `git grep -c Kept` once.\nCount with `git grep -c Verification`.\n',
		);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('the baseline reads the original blob, so no heading of the replacement is missing', () => {
		expect(run.stdout).not.toContain('"Phantom"');
	});

	it('a command on a line unchanged since HEAD is not listed', () => {
		expect(run.stdout).not.toContain('git grep -c Kept');
	});

	it('a command on an added line is listed', () => {
		expect(run.stdout).toContain('git grep -c Verification');
	});
});

// WHY HEAD replaced by its own parent: the parent's tree still holds a
// document HEAD deleted and lacks a line HEAD added, so a read of the
// replacement shows in the baseline and in the changed lines alike.
describe("check-governance with HEAD's commit replaced", () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(repo, '.claude/ghost.md', '# Ghost\n');
		runGit(repo, ['add', '.claude/ghost.md']);
		commitCleanCorpus(repo, '# Probe\n\nNothing here.\n');
		runGit(repo, ['rm', '--quiet', '.claude/ghost.md']);
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			'# Probe\n\nNothing here.\nRun `git grep -c Kept` once.\n',
		);
		runGit(repo, ['add', 'CLAUDE.md']);
		runGit(repo, ['commit', '--quiet', '-m', 'add: the second commit']);
		runGit(repo, ['replace', 'HEAD', 'HEAD~1']);
		writeWorktreeFile(
			repo,
			'CLAUDE.md',
			'# Probe\n\nNothing here.\nRun `git grep -c Kept` once.\nCount with `git grep -c Verification`.\n',
		);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it("the baseline reads HEAD's own tree, so a document only the replacement holds is not missing", () => {
		expect(run.stdout).not.toContain('"Ghost"');
	});

	it('a command HEAD itself added is not listed', () => {
		expect(run.stdout).not.toContain('git grep -c Kept');
	});

	it('a command on an added line is listed', () => {
		expect(run.stdout).toContain('git grep -c Verification');
	});
});

// WHY a name holding +: the file system reads it as written; only the
// question put to git check-ignore keeps to the path charset.
describe('check-governance on a link to a file whose name holds +', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		writeWorktreeFile(repo, 'a+b.md', '# Plus\n');
		runGit(repo, ['add', 'a+b.md']);
		commitCleanCorpus(
			repo,
			'# Probe\n\nSee [the plus file](a+b.md) here.\nSee [the missing one](c+d.md) here.\n',
		);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('a link to an existing a+b.md is not dead', () => {
		expect(run.stdout).not.toContain('error [links] line 3');
	});

	it('a link to a missing c+d.md is still a links error', () => {
		expect(run.stdout).toContain('error [links] line 4');
	});
});

// WHY a NUL in a token: git check-ignore reads its stdin as NUL-separated
// records, so the name would reach git as two paths, one of them `/../..` —
// outside the repository, which ends the whole run.
describe('check-governance on a token holding a NUL', () => {
	let repo: TempRepo;
	let run: RunResult;
	const nul = String.fromCharCode(0);

	beforeAll(() => {
		repo = createTempRepo([]);
		commitCleanCorpus(repo, `# Probe\n\nSee \`x/y${nul}/../..\` beside it.\n`);
		run = runEntry(repo, 'check-governance.mjs');
	});
	afterAll(() => removeTempRepo(repo));

	it('git check-ignore is never asked about it, so its record is never split', () => {
		expect(run.stderr).not.toContain('outside repository');
	});

	it('the run reaches its report and exits 0', () => {
		expect(run.status).toBe(0);
	});
});

// WHY a folder holding no corpus at all: Load fails closed there, so only an
// argument read before Load is the cause the run prints.
describe('check-governance given a refused argument where Load would fail', () => {
	let repo: TempRepo;
	let run: RunResult;

	beforeAll(() => {
		repo = createTempRepo([]);
		run = runEntry(repo, 'check-governance.mjs', ['--paket']);
	});
	afterAll(() => removeTempRepo(repo));

	it('the cause names the refused argument, not the corpus', () => {
		expect(run.stderr).toContain('refused argument --paket');
	});
});

// WHY a source at HEAD and a destination beside it: a late --migration routed
// to the loss-lister would then succeed, and print no cause at all.
describe('check-governance given --packet and another argument before --', () => {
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

	it('a second --packet is refused', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', ['--packet', '--packet']).stderr,
		).toContain('refused argument --packet');
	});

	it('a --migration after the first argument is refused, not run', () => {
		expect(
			runEntry(repo, 'check-governance.mjs', [
				'--packet',
				'--migration',
				'source.md@HEAD',
				'destination.md',
			]).stderr,
		).toContain('refused argument --migration');
	});
});
