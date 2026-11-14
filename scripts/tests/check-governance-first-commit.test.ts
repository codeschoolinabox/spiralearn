import { chmodSync, existsSync, writeFileSync } from 'node:fs';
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
import { commitCleanCorpus } from './check-governance-repo.js';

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
