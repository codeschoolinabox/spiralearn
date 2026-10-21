import { describe, expect, it } from 'vitest';
import judgeCoverage from '../judge-coverage.mjs';
import type {
	CommitFacts,
	SecurityLevel,
	SecurityLine,
	TriggerReading,
} from '../types.mjs';
import type { TriggerReason } from '../../security-trigger/types.mjs';

describe('judgeCoverage', () => {
	describe('zero', () => {
		it('no commits → no commits', () => {
			expect(judgeCoverage([]).commits).toEqual([]);
		});

		it('no commits → every count zero', () => {
			expect(judgeCoverage([]).counts).toEqual({
				covered: 0,
				unlisted: 0,
				listed: 0,
				owed: 0,
			});
		});

		it('no commits → no lines that cover nothing', () => {
			expect(judgeCoverage([]).uncoveringLines).toEqual([]);
		});
	});

	describe('one commit, each status', () => {
		it('at off, the trigger not firing → unlisted', () => {
			expect(judgeCoverage([commit(A, { level: 'off' })]).commits[0]).toEqual({
				sha: A,
				subject: 'subject a',
				status: 'unlisted',
			});
		});

		it('at off, the trigger firing → listed, fired, its reasons', () => {
			expect(
				judgeCoverage([commit(A, { level: 'off', reasons: [REASON] })])
					.commits[0],
			).toEqual({
				sha: A,
				subject: 'subject a',
				status: 'listed',
				why: { kind: 'fired', reasons: [REASON] },
			});
		});

		it('at off, the trigger unable to finish → listed, trigger-failed, its cause', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'off', trigger: { cause: 'bad object' } }),
				]).commits[0],
			).toMatchObject({
				status: 'listed',
				why: { kind: 'trigger-failed', cause: 'bad object' },
			});
		});

		it('at diff with no line → owed at diff', () => {
			expect(
				judgeCoverage([commit(A, { level: 'diff' })]).commits[0],
			).toMatchObject({ status: 'owed', level: 'diff' });
		});

		it('at trace with no line → owed at trace', () => {
			expect(
				judgeCoverage([commit(A, { level: 'trace' })]).commits[0],
			).toMatchObject({ status: 'owed', level: 'trace' });
		});

		it('at trace with its own trace pass line → covered by pass', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'trace', lines: [pass('trace', 'PROCEED')] }),
				]).commits[0],
			).toMatchObject({ status: 'covered', by: 'pass' });
		});

		it.each([
			['a merge', { parents: [P, P2] }, { kind: 'merge' }],
			[
				'no settings line',
				{ dials: { kind: 'no-settings-line' } },
				{ kind: 'no-settings-line' },
			],
			[
				'several settings lines',
				{ dials: { kind: 'several' } },
				{ kind: 'several' },
			],
			['a retired key', { dials: { kind: 'retired' } }, { kind: 'retired' }],
			['no level', { dials: { kind: 'no-level' } }, { kind: 'no-level' }],
		])('%s → listed, why %j', (_name, overrides, why) => {
			expect(
				judgeCoverage([
					{ ...commit(A, { level: 'off' }), ...overrides } as CommitFacts,
				]).commits[0],
			).toMatchObject({ status: 'listed', why });
		});
	});

	describe('levels', () => {
		it('a diff pass line on a trace commit → owed, and the line covers nothing', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'trace', lines: [pass('diff', 'PROCEED')] }),
				]).commits[0],
			).toMatchObject({ status: 'owed', level: 'trace' });
		});

		it('a trace pass line on a diff commit → covered', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff', lines: [pass('trace', 'CONSIDER')] }),
				]).commits[0],
			).toMatchObject({ status: 'covered' });
		});

		it('a diff pass line on an off commit whose trigger fires → covered: a line comes before the trigger', () => {
			expect(
				judgeCoverage([
					commit(A, {
						level: 'off',
						reasons: [REASON],
						lines: [pass('diff', 'PROCEED')],
					}),
				]).commits[0],
			).toMatchObject({ status: 'covered', by: 'pass' });
		});
	});

	describe('what covers nothing', () => {
		it('a PAUSE pass line → owed', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff', lines: [pass('diff', 'PAUSE')] }),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it('a pass line with no verdict → owed', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff', lines: [pass('diff', null)] }),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it('an other-kind line → owed', () => {
			expect(
				judgeCoverage([
					commit(A, {
						level: 'diff',
						lines: [{ ...pass('trace', 'PROCEED'), kind: 'other' }],
					}),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it("a names line naming its own commit → owed: only another commit's body covers", () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff', lines: [names('diff', [A.slice(0, 8)])] }),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it('a pass line in a listed commit → the line covers nothing', () => {
			expect(
				judgeCoverage([
					{
						...commit(A, { level: 'off', lines: [pass('trace', 'PROCEED')] }),
						dials: { kind: 'retired' },
					},
				]).uncoveringLines,
			).toEqual([{ sha: A, text: 'security trace (staged): PROCEED 90%' }]);
		});
	});

	describe('names lines from another body', () => {
		it("a names line in B's body naming A → A covered by names", () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('trace', [A.slice(0, 8)])] }),
				]).commits[0],
			).toMatchObject({ status: 'covered', by: 'names' });
		});

		it('a seven-character name covers the commit it starts', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('diff', [A.slice(0, 7)])] }),
				]).commits[0],
			).toMatchObject({ status: 'covered' });
		});

		it('a name two commits share covers neither', () => {
			expect(
				judgeCoverage([
					commit(SHARED_1, { level: 'diff' }),
					commit(SHARED_2, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('trace', ['abcdef0'])] }),
				]).counts.owed,
			).toBe(2);
		});

		it('a name two commits share leaves its line covering nothing', () => {
			expect(
				judgeCoverage([
					commit(SHARED_1, { level: 'diff' }),
					commit(SHARED_2, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('trace', ['abcdef0'])] }),
				]).uncoveringLines,
			).toEqual([{ sha: B, text: 'security trace, abcdef0: PROCEED 90%' }]);
		});

		it('a longer name that tells them apart covers the one it starts', () => {
			expect(
				judgeCoverage([
					commit(SHARED_1, { level: 'diff' }),
					commit(SHARED_2, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('trace', ['abcdef01'])] }),
				]).commits[0],
			).toMatchObject({ status: 'covered', by: 'names' });
		});

		it('a range line covers nothing', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					commit(B, {
						level: 'off',
						lines: [{ ...names('trace', [A.slice(0, 8)]), namesRange: true }],
					}),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it('a names line in a merge commit still covers', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					{
						...commit(B, {
							level: 'off',
							lines: [names('diff', [A.slice(0, 8)])],
						}),
						parents: [P, P2],
					},
				]).commits[0],
			).toMatchObject({ status: 'covered', by: 'names' });
		});

		it('a names line that covers one commit of the range → not a line that covers nothing, though it covers no other', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('diff', [A.slice(0, 8)])] }),
				]).uncoveringLines,
			).toEqual([]);
		});

		it('a name matching no commit of the range covers nothing', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('diff', ['9999999'])] }),
				]).uncoveringLines,
			).toHaveLength(1);
		});
	});

	describe('more relations', () => {
		it('a merge with a level and its own trace pass line → listed, and the line covers it, so it is not a line that covers nothing', () => {
			expect(
				judgeCoverage([
					{
						...commit(A, { level: 'diff', lines: [pass('trace', 'PROCEED')] }),
						parents: [P, P2],
					},
				]).uncoveringLines,
			).toEqual([]);
		});

		it('a retired-key commit with a good pass line → listed, retired', () => {
			expect(
				judgeCoverage([
					{
						...commit(A, { level: 'off', lines: [pass('trace', 'PROCEED')] }),
						dials: { kind: 'retired' },
					},
				]).commits[0],
			).toMatchObject({ status: 'listed', why: { kind: 'retired' } });
		});

		it('a name found inside a SHA but not at its start covers nothing', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					commit(B, { level: 'off', lines: [names('diff', [A.slice(3, 11)])] }),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it("a name the holder's own SHA shares → covers neither", () => {
			expect(
				judgeCoverage([
					commit(SHARED_1, { level: 'diff' }),
					commit(SHARED_2, {
						level: 'off',
						lines: [names('diff', ['abcdef0'])],
					}),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it('its own pass line and a names line both covering → by pass', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff', lines: [pass('diff', 'PROCEED')] }),
					commit(B, { level: 'off', lines: [names('diff', [A.slice(0, 8)])] }),
				]).commits[0],
			).toMatchObject({ status: 'covered', by: 'pass' });
		});

		it('a fired commit keeps every reason, in order', () => {
			expect(
				judgeCoverage([
					commit(A, {
						level: 'off',
						reasons: [REASON, { ...REASON, path: 'package.json' }],
					}),
				]).commits[0],
			).toMatchObject({
				why: {
					kind: 'fired',
					reasons: [REASON, { ...REASON, path: 'package.json' }],
				},
			});
		});

		it('a commit with no settings line and no trigger reading → listed, no Error', () => {
			expect(
				judgeCoverage([
					{
						...commit(A, { level: 'off' }),
						dials: { kind: 'no-settings-line' },
						trigger: null,
					},
				]).commits[0],
			).toMatchObject({ status: 'listed', why: { kind: 'no-settings-line' } });
		});
	});

	describe('more rules', () => {
		it('a root commit at off, the trigger not firing → unlisted', () => {
			expect(
				judgeCoverage([{ ...commit(A, { level: 'off' }), parents: [] }])
					.commits[0].status,
			).toBe('unlisted');
		});

		it('a diff names line naming a trace commit → owed', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'trace' }),
					commit(B, { level: 'off', lines: [names('diff', [A.slice(0, 8)])] }),
				]).commits[0],
			).toMatchObject({ status: 'owed', level: 'trace' });
		});

		it('a diff names line naming a trace commit → that line covers nothing', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'trace' }),
					commit(B, { level: 'off', lines: [names('diff', [A.slice(0, 8)])] }),
				]).uncoveringLines,
			).toHaveLength(1);
		});

		it('an other-kind line in another body naming the commit → owed', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'diff' }),
					commit(B, {
						level: 'off',
						lines: [{ ...names('trace', [A.slice(0, 8)]), kind: 'other' }],
					}),
				]).commits[0],
			).toMatchObject({ status: 'owed' });
		});

		it('a session line naming no SHAs in another body → the commit owed (S4b-R190)', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'trace' }),
					commit(B, { level: 'off', lines: [names('trace', [])] }),
				]).commits[0],
			).toMatchObject({ status: 'owed', level: 'trace' });
		});

		it('an off commit a pass line covers, with no trigger reading → still throws', () => {
			expect(() =>
				judgeCoverage([
					{
						...commit(A, { level: 'off', lines: [pass('diff', 'PROCEED')] }),
						trigger: null,
					},
				]),
			).toThrow(Error);
		});

		it('a no-level commit with a good pass line → listed, no-level', () => {
			expect(
				judgeCoverage([
					{
						...commit(A, { level: 'off', lines: [pass('trace', 'PROCEED')] }),
						dials: { kind: 'no-level' },
					},
				]).commits[0],
			).toMatchObject({ status: 'listed', why: { kind: 'no-level' } });
		});

		it('governance documents with no reasons → unlisted', () => {
			expect(
				judgeCoverage([
					commit(A, {
						level: 'off',
						trigger: {
							result: { reasons: [], governanceDocuments: ['DEV.md'] },
						},
					}),
				]).commits[0].status,
			).toBe('unlisted');
		});
	});

	describe('counts and order', () => {
		it('counts each status', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'off' }),
					commit(B, { level: 'diff' }),
					commit(C, { level: 'off', reasons: [REASON] }),
					commit(D, { level: 'trace', lines: [pass('trace', 'PROCEED')] }),
				]).counts,
			).toEqual({ covered: 1, unlisted: 1, listed: 1, owed: 1 });
		});

		it('keeps the commits in the order given', () => {
			expect(
				judgeCoverage([
					commit(C, { level: 'off' }),
					commit(A, { level: 'off' }),
				]).commits.map((coverage: { sha: string }) => coverage.sha),
			).toEqual([C, A]);
		});

		it('lists lines that cover nothing in commit order, then body order', () => {
			expect(
				judgeCoverage([
					commit(A, {
						level: 'off',
						lines: [
							{ ...pass('diff', 'PAUSE'), text: 'first' },
							{ ...pass('diff', null), text: 'second' },
						],
					}),
					commit(B, {
						level: 'off',
						lines: [{ ...pass('diff', 'PAUSE'), text: 'third' }],
					}),
				]).uncoveringLines.map((line: { text: string }) => line.text),
			).toEqual(['first', 'second', 'third']);
		});
	});

	describe('errors', () => {
		it('an off commit with no trigger reading → throws an Error', () => {
			expect(() =>
				judgeCoverage([{ ...commit(A, { level: 'off' }), trigger: null }]),
			).toThrow(Error);
		});

		it('an off commit with no trigger reading → the Error names the commit', () => {
			expect(() =>
				judgeCoverage([{ ...commit(A, { level: 'off' }), trigger: null }]),
			).toThrow(A);
		});

		it('a merge with no trigger reading → no Error', () => {
			expect(
				judgeCoverage([
					{ ...commit(A, { level: 'off' }), parents: [P, P2], trigger: null },
				]).counts.listed,
			).toBe(1);
		});
	});
});

const A = 'aaaaaaa1111111111111111111111111111111111'.slice(0, 40);
const B = 'bbbbbbb2222222222222222222222222222222222'.slice(0, 40);
const C = 'ccccccc3333333333333333333333333333333333'.slice(0, 40);
const D = 'ddddddd4444444444444444444444444444444444'.slice(0, 40);
const SHARED_1 = 'abcdef01' + '1'.repeat(32);
const SHARED_2 = 'abcdef02' + '2'.repeat(32);
const P = 'e'.repeat(40);
const P2 = 'f'.repeat(40);
const REASON: TriggerReason = {
	kind: 'path',
	path: 'scripts/x.mjs',
	line: null,
	detail: 'scripts/**',
};

function commit(
	sha: string,
	options: {
		level: SecurityLevel;
		reasons?: TriggerReason[];
		trigger?: TriggerReading;
		lines?: SecurityLine[];
	},
): CommitFacts {
	return {
		sha,
		subject: `subject ${sha[0]}`,
		parents: [P],
		dials: { kind: 'level', level: options.level },
		securityLines: options.lines ?? [],
		trigger:
			options.trigger ??
			(options.level === 'off'
				? {
						result: { reasons: options.reasons ?? [], governanceDocuments: [] },
					}
				: null),
	};
}

function pass(
	level: 'diff' | 'trace',
	lastVerdict: SecurityLine['lastVerdict'],
): SecurityLine {
	return {
		kind: 'pass',
		level,
		names: [],
		namesRange: false,
		lastVerdict,
		text: `security ${level} (staged): PROCEED 90%`,
	};
}

function names(level: 'diff' | 'trace', shaNames: string[]): SecurityLine {
	return {
		kind: 'names',
		level,
		names: shaNames.map((name) => name.toLowerCase()),
		namesRange: false,
		lastVerdict: 'PROCEED',
		text: `security ${level}, ${shaNames.join(' ')}: PROCEED 90%`,
	};
}
