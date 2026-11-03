import { describe, expect, it } from 'vitest';
import judgeCoverage from '../judge-coverage.mjs';
import type { CommitFacts, SecurityLevel, TriggerReading } from '../types.mjs';
import type { TriggerReason } from '../../security-trigger/types.mjs';

describe('judgeCoverage', () => {
	describe('zero', () => {
		it('no commits → no commits', () => {
			expect(judgeCoverage([]).commits).toEqual([]);
		});

		it('the result holds the commits and the counts, nothing else', () => {
			expect(
				Object.keys(judgeCoverage([commit(A, { level: 'trace' })])).sort(),
			).toEqual(['commits', 'counts']);
		});

		it('no commits → every count zero', () => {
			expect(judgeCoverage([]).counts).toEqual({
				unlisted: 0,
				listed: 0,
				owed: 0,
			});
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

		it('at diff → owed at diff', () => {
			expect(
				judgeCoverage([commit(A, { level: 'diff' })]).commits[0],
			).toMatchObject({ status: 'owed', level: 'diff' });
		});

		it('at trace → owed at trace', () => {
			expect(
				judgeCoverage([commit(A, { level: 'trace' })]).commits[0],
			).toMatchObject({ status: 'owed', level: 'trace' });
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

	describe('more relations', () => {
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
					commit(D, { level: 'trace' }),
				]).counts,
			).toEqual({ unlisted: 1, listed: 1, owed: 2 });
		});

		it('counts one owed commit among two unlisted ones', () => {
			expect(
				judgeCoverage([
					commit(A, { level: 'off' }),
					commit(B, { level: 'off' }),
					commit(C, { level: 'diff' }),
				]).counts,
			).toEqual({ unlisted: 2, listed: 0, owed: 1 });
		});

		it('keeps the commits in the order given', () => {
			expect(
				judgeCoverage([
					commit(C, { level: 'off' }),
					commit(A, { level: 'off' }),
				]).commits.map((coverage: { sha: string }) => coverage.sha),
			).toEqual([C, A]);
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
	},
): CommitFacts {
	return {
		sha,
		subject: `subject ${sha[0]}`,
		parents: [P],
		dials: { kind: 'level', level: options.level },
		trigger:
			options.trigger ??
			(options.level === 'off'
				? {
						result: { reasons: options.reasons ?? [], governanceDocuments: [] },
					}
				: null),
	};
}
