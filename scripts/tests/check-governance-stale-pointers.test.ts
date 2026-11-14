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
