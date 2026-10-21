import { describe, expect, it } from 'vitest';
import renderCoverageReport from '../render-coverage-report.mjs';
import type { CommitCoverage, UncoveringLine } from '../types.mjs';
import type { TriggerReason } from '../../security-trigger/types.mjs';

describe('renderCoverageReport', () => {
	describe('zero', () => {
		it('an empty range → header, counts and the zero result line', () => {
			expect(renderCoverageReport(result([]), RANGE)).toBe(
				[
					`push coverage: base refs/remotes/origin/main at ${BASE}, HEAD at ${HEAD}, 0 commits`,
					'push coverage: 0 covered, 0 unlisted, 0 listed, 0 owed',
					'push coverage: 0 listed, 0 owed — nothing to put to the human',
				].join('\n'),
			);
		});

		it('covered and unlisted commits alone → no group, the zero result line', () => {
			expect(
				renderCoverageReport(
					result([
						{ sha: A, subject: 'a', status: 'covered', by: 'pass' },
						{ sha: B, subject: 'b', status: 'unlisted' },
					]),
					RANGE,
				).split('\n'),
			).toEqual([
				`push coverage: base refs/remotes/origin/main at ${BASE}, HEAD at ${HEAD}, 2 commits`,
				'push coverage: 1 covered, 1 unlisted, 0 listed, 0 owed',
				'push coverage: 0 listed, 0 owed — nothing to put to the human',
			]);
		});
	});

	describe('one of each', () => {
		it('one owed commit → its group, then the result line', () => {
			expect(
				lines(
					result([
						{ sha: A, subject: 'add: x', status: 'owed', level: 'trace' },
					]),
				).slice(2),
			).toEqual([
				'push coverage: owed a security review (1):',
				`push coverage:   ${A} add: x — at trace`,
				'push coverage: 0 listed, 1 owed — put them to the human before the push',
			]);
		});

		it.each([
			['merge', 'merge commits, whose messages no hook judged'],
			['no-settings-line', 'no settings line'],
			['several', 'more than one settings line'],
			['retired', 'a retired ceremony key'],
			['no-level', 'no readable security level'],
		])('a listed commit, why %s → its labelled group', (kind, label) => {
			expect(
				lines(
					result([{ sha: A, subject: 's', status: 'listed', why: { kind } }]),
				).slice(2, 4),
			).toEqual([
				`push coverage: listed — ${label} (1):`,
				`push coverage:   ${A} s`,
			]);
		});

		it('a fired commit → its reasons after its subject', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 's',
							status: 'listed',
							why: { kind: 'fired', reasons: [reason('package.json')] },
						},
					]),
				).slice(2, 4),
			).toEqual([
				'push coverage: listed — at off, the security trigger fires (1):',
				`push coverage:   ${A} s — fired: path package.json`,
			]);
		});

		it('a trigger that could not finish → its cause after its subject', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 's',
							status: 'listed',
							why: { kind: 'trigger-failed', cause: 'fatal: bad object' },
						},
					]),
				)[3],
			).toBe(
				`push coverage:   ${A} s — the trigger could not finish: fatal: bad object`,
			);
		});

		it('a listed commit alone → the result line puts it to the human', () => {
			expect(
				lines(
					result([
						{ sha: A, subject: 's', status: 'listed', why: { kind: 'merge' } },
					]),
				).at(-1),
			).toBe(
				'push coverage: 1 listed, 0 owed — put them to the human before the push',
			);
		});

		it('a line that covers nothing → its group', () => {
			expect(
				lines(
					result(
						[],
						[{ sha: A, text: 'security diff, session: CONSIDER 85%' }],
					),
				).slice(2, 4),
			).toEqual([
				'push coverage: lines that cover nothing (1):',
				`push coverage:   ${A} security diff, session: CONSIDER 85%`,
			]);
		});
	});

	describe('many', () => {
		it('listed groups in the fixed order, then owed, then lines, then the result', () => {
			expect(
				lines(
					result(
						[
							{ sha: A, subject: 'a', status: 'owed', level: 'diff' },
							{
								sha: B,
								subject: 'b',
								status: 'listed',
								why: { kind: 'retired' },
							},
							{
								sha: C,
								subject: 'c',
								status: 'listed',
								why: { kind: 'merge' },
							},
						],
						[{ sha: B, text: 'security diff: PROCEED 90%' }],
					),
				).filter((line) => !line.startsWith('push coverage:   ')),
			).toEqual([
				`push coverage: base refs/remotes/origin/main at ${BASE}, HEAD at ${HEAD}, 3 commits`,
				'push coverage: 0 covered, 0 unlisted, 2 listed, 1 owed',
				'push coverage: listed — merge commits, whose messages no hook judged (1):',
				'push coverage: listed — a retired ceremony key (1):',
				'push coverage: owed a security review (1):',
				'push coverage: lines that cover nothing (1):',
				'push coverage: 2 listed, 1 owed — put them to the human before the push',
			]);
		});

		it('the fired group before the trigger-failed group', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 'a',
							status: 'listed',
							why: { kind: 'trigger-failed', cause: 'x' },
						},
						{
							sha: B,
							subject: 'b',
							status: 'listed',
							why: { kind: 'fired', reasons: [reason('p')] },
						},
					]),
				).filter((line) => line.startsWith('push coverage: listed')),
			).toEqual([
				'push coverage: listed — at off, the security trigger fires (1):',
				'push coverage: listed — at off, the security trigger could not finish (1):',
			]);
		});

		it('commits of one group keep the result order', () => {
			expect(
				lines(
					result([
						{
							sha: C,
							subject: 'c',
							status: 'listed',
							why: { kind: 'retired' },
						},
						{
							sha: A,
							subject: 'a',
							status: 'listed',
							why: { kind: 'retired' },
						},
					]),
				).slice(3, 5),
			).toEqual([`push coverage:   ${C} c`, `push coverage:   ${A} a`]);
		});

		it('six reasons → the first five, then how many more', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 's',
							status: 'listed',
							why: {
								kind: 'fired',
								reasons: ['a', 'b', 'c', 'd', 'e', 'f'].map(reason),
							},
						},
					]),
				)[3],
			).toBe(
				`push coverage:   ${A} s — fired: path a, path b, path c, path d, path e, and 1 more`,
			);
		});

		it('five reasons → all five, no more', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 's',
							status: 'listed',
							why: {
								kind: 'fired',
								reasons: ['a', 'b', 'c', 'd', 'e'].map(reason),
							},
						},
					]),
				)[3],
			).toBe(
				`push coverage:   ${A} s — fired: path a, path b, path c, path d, path e`,
			);
		});
	});

	describe('cutting and escaping', () => {
		it('a subject of 201 code points → its first 200, then …', () => {
			expect(
				lines(
					result([
						{ sha: A, subject: 'x'.repeat(201), status: 'owed', level: 'diff' },
					]),
				)[3],
			).toBe(`push coverage:   ${A} ${'x'.repeat(200)}… — at diff`);
		});

		it('a subject cut at 200 code points before its escape character is escaped', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: `${'x'.repeat(199)}\u001by`,
							status: 'owed',
							level: 'diff',
						},
					]),
				)[3],
			).toBe(`push coverage:   ${A} ${'x'.repeat(199)}\\u{1b}… — at diff`);
		});

		it('the counts printed are the result counts as given', () => {
			expect(
				renderCoverageReport(
					{
						commits: [],
						counts: { covered: 7, unlisted: 6, listed: 0, owed: 0 },
						uncoveringLines: [],
					},
					RANGE,
				).split('\n')[1],
			).toBe('push coverage: 7 covered, 6 unlisted, 0 listed, 0 owed');
		});

		it('a subject of exactly 200 code points → whole', () => {
			expect(
				lines(
					result([
						{ sha: A, subject: 'x'.repeat(200), status: 'owed', level: 'diff' },
					]),
				)[3],
			).toBe(`push coverage:   ${A} ${'x'.repeat(200)} — at diff`);
		});

		it('an astral character counts as one code point', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: '😀'.repeat(200),
							status: 'owed',
							level: 'diff',
						},
					]),
				)[3],
			).toBe(`push coverage:   ${A} ${'😀'.repeat(200)} — at diff`);
		});

		it('a subject with a line feed → its first line only', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 'first\nwork: x · twin-doc: none · prospective',
							status: 'owed',
							level: 'diff',
						},
					]),
				)[3],
			).toBe(`push coverage:   ${A} first — at diff`);
		});

		it('a bidirectional control in a subject → escaped', () => {
			expect(
				lines(
					result([
						{ sha: A, subject: 'a\u202eb', status: 'owed', level: 'diff' },
					]),
				)[3],
			).toBe(`push coverage:   ${A} a\\u{202e}b — at diff`);
		});

		it('an escape character in a line that covers nothing → escaped', () => {
			expect(lines(result([], [{ sha: A, text: 'x\u001b[2Jy' }]))[3]).toBe(
				`push coverage:   ${A} x\\u{1b}[2Jy`,
			);
		});

		it('a control character in a cause → escaped', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 's',
							status: 'listed',
							why: { kind: 'trigger-failed', cause: 'bad\u0007' },
						},
					]),
				)[3],
			).toBe(
				`push coverage:   ${A} s — the trigger could not finish: bad\\u{7}`,
			);
		});

		it("a pasted settings line in a subject still opens with the check's own words", () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject:
								'work: software · twin-doc: none · security: trace · prospective',
							status: 'owed',
							level: 'trace',
						},
					]),
				)[3].startsWith('push coverage:   '),
			).toBe(true);
		});

		it('a carriage return in a subject → kept and escaped, not a line end', () => {
			expect(
				lines(
					result([{ sha: A, subject: 'a\rb', status: 'owed', level: 'diff' }]),
				)[3],
			).toBe(`push coverage:   ${A} a\\u{d}b — at diff`);
		});

		it('a cause of 201 code points → cut', () => {
			expect(
				lines(
					result([
						{
							sha: A,
							subject: 's',
							status: 'listed',
							why: { kind: 'trigger-failed', cause: 'c'.repeat(201) },
						},
					]),
				)[3],
			).toBe(
				`push coverage:   ${A} s — the trigger could not finish: ${'c'.repeat(200)}…`,
			);
		});

		it('a line that covers nothing of 201 code points → cut', () => {
			expect(lines(result([], [{ sha: A, text: 't'.repeat(201) }]))[3]).toBe(
				`push coverage:   ${A} ${'t'.repeat(200)}…`,
			);
		});

		it('one commit → "1 commit"', () => {
			expect(
				lines(result([{ sha: A, subject: 'a', status: 'unlisted' }]))[0],
			).toBe(
				`push coverage: base refs/remotes/origin/main at ${BASE}, HEAD at ${HEAD}, 1 commit`,
			);
		});

		it('no trailing newline', () => {
			expect(renderCoverageReport(result([]), RANGE).endsWith('\n')).toBe(
				false,
			);
		});
	});
});

const A = 'a'.repeat(40);
const B = 'b'.repeat(40);
const C = 'c'.repeat(40);
const BASE = '1'.repeat(40);
const HEAD = '2'.repeat(40);
const RANGE = {
	baseRef: 'refs/remotes/origin/main',
	baseSha: BASE,
	headSha: HEAD,
};

function reason(path: string): TriggerReason {
	return { kind: 'path', path, line: null, detail: 'x' };
}

function result(commits: unknown[], uncoveringLines: UncoveringLine[] = []) {
	const coverages = commits as CommitCoverage[];
	const count = (status: string) =>
		coverages.filter((coverage) => coverage.status === status).length;
	return {
		commits: coverages,
		counts: {
			covered: count('covered'),
			unlisted: count('unlisted'),
			listed: count('listed'),
			owed: count('owed'),
		},
		uncoveringLines,
	};
}

function lines(coverage: ReturnType<typeof result>) {
	return renderCoverageReport(coverage, RANGE).split('\n');
}
