import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import condenseWorktrees from '../condense-worktrees.mjs';

const TOP = '/Users/h/repo';
const NUL = '\u0000';

function nameArbitrary() {
	return fc.stringMatching(/^[a-z][a-z0-9-]{0,6}$/);
}

function recordArbitrary() {
	return fc.record({
		path: fc.oneof(
			nameArbitrary().map((name) => `${TOP}/.worktrees/${name}`),
			nameArbitrary().map((name) => `${TOP}/.worktrees-old/${name}`),
			nameArbitrary().map((name) => `/Users/h/other/${name}`),
		),
		branch: fc.option(nameArbitrary()),
		prunable: fc.boolean(),
		locked: fc.boolean(),
	});
}

type GeneratedRecord = {
	path: string;
	branch: string | null;
	prunable: boolean;
	locked: boolean;
};

function listing(records: readonly GeneratedRecord[]) {
	return records
		.map((record) =>
			[
				`worktree ${record.path}`,
				'HEAD 1111111111111111111111111111111111111111',
				record.branch === null
					? 'detached'
					: `branch refs/heads/${record.branch}`,
				...(record.locked ? ['locked'] : []),
				...(record.prunable ? ['prunable gitdir file points nowhere'] : []),
			].join(NUL),
		)
		.map((record) => `${record}${NUL}${NUL}`)
		.join('');
}

describe.skip('condenseWorktrees', () => {
	it("lists exactly the records under this checkout's .worktrees/, in order", () => {
		fc.assert(
			fc.property(fc.array(recordArbitrary(), { maxLength: 6 }), (records) => {
				const expected = records
					.filter((record) => record.path.startsWith(`${TOP}/.worktrees/`))
					.map(
						(record) =>
							`${record.path.slice(TOP.length + 1)}${
								record.branch === null ? ' detached' : ` on ${record.branch}`
							}${record.prunable ? ' (prunable)' : ''}`,
					);
				expect(
					condenseWorktrees({
						topLevel: TOP,
						worktreeList: listing(records),
						worktreeListStatus: 0,
						mergedBranches: '',
						mergedStatus: 0,
						headRef: 'refs/heads/gr',
					}).worktrees,
				).toEqual(expected);
			}),
		);
	});

	it('never lists a merged branch that HEAD or any worktree holds', () => {
		fc.assert(
			fc.property(
				fc.array(recordArbitrary(), { maxLength: 6 }),
				fc.array(nameArbitrary(), { maxLength: 8 }),
				nameArbitrary(),
				(records, merged, head) => {
					const held = new Set([
						head,
						...records.flatMap((record) =>
							record.branch === null ? [] : [record.branch],
						),
					]);
					expect(
						condenseWorktrees({
							topLevel: TOP,
							worktreeList: listing(records),
							worktreeListStatus: 0,
							mergedBranches: merged
								.map((name) => `refs/heads/${name}\n`)
								.join(''),
							mergedStatus: 0,
							headRef: `refs/heads/${head}`,
						}).mergedBranches,
					).toEqual(merged.filter((name) => !held.has(name)));
				},
			),
		);
	});

	it('gives a failure value, never a list, wherever a status is not 0', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: -1, max: 255 }),
				fc.integer({ min: -1, max: 255 }),
				fc.option(nameArbitrary()),
				(worktreeListStatus, mergedStatus, head) => {
					fc.pre(worktreeListStatus !== 0 || mergedStatus !== 0);
					const lines = condenseWorktrees({
						topLevel: TOP,
						worktreeList: '',
						worktreeListStatus,
						mergedBranches: 'refs/heads/a\n',
						mergedStatus,
						headRef: head === null ? null : `refs/heads/${head}`,
					});
					expect([
						Array.isArray(lines.worktrees) === (worktreeListStatus === 0),
						typeof lines.mergedBranches === 'object' &&
							!Array.isArray(lines.mergedBranches),
					]).toEqual([true, true]);
				},
			),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(fc.array(recordArbitrary(), { maxLength: 4 }), (records) => {
				const value = {
					topLevel: TOP,
					worktreeList: listing(records),
					worktreeListStatus: 0,
					mergedBranches: 'refs/heads/a\n',
					mergedStatus: 0,
					headRef: 'refs/heads/gr',
				};
				const before = structuredClone(value);
				condenseWorktrees(value);
				expect(value).toEqual(before);
			}),
		);
	});
});
