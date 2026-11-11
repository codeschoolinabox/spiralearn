import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import renderWorktreeLines from '../render-worktree-lines.mjs';

const TOP = '/Users/h/repo';
const SHA = '1111111111111111111111111111111111111111';
const NUL = '\u0000';
const FAILED = 'FAILED TO RUN: ';
const ESCAPED_CLASS =
	/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}\p{Default_Ignorable_Code_Point}]/u;

// Characters the escape step must catch, none a NUL (it would split a `-z`
// attribute) and none a line feed (it would split a merged line).
const CONTROL_CHARACTERS = [
	0x07, 0x09, 0x0d, 0x1b, 0x7f, 0x85, 0x200b, 0x202e, 0x2028, 0xfeff, 0xe0041,
].map((codePoint) => String.fromCodePoint(codePoint));

type GitRun = { status: number | null; stdout: string; stderr: string };

type GeneratedRecord = {
	path: string;
	branch: string | null;
};

function nameArbitrary() {
	return fc
		.stringMatching(/^[a-z][a-z0-9-]{0,6}$/)
		.filter((name) => name !== 'none');
}

function recordArbitrary() {
	return fc.record({
		path: fc.oneof(
			nameArbitrary().map((name) => `${TOP}/.worktrees/${name}`),
			nameArbitrary().map((name) => `/Users/h/other/${name}`),
		),
		branch: fc.option(nameArbitrary()),
	});
}

function textArbitrary(extra: readonly string[] = []) {
	return fc
		.array(fc.constantFrom('a', ':', ' ', ...CONTROL_CHARACTERS, ...extra), {
			maxLength: 8,
		})
		.map((characters) => characters.join(''));
}

function listing(records: readonly GeneratedRecord[]) {
	return records
		.map(
			(record) =>
				`${[
					`worktree ${record.path}`,
					`HEAD ${SHA}`,
					record.branch === null
						? 'detached'
						: `branch refs/heads/${record.branch}`,
				].join(NUL)}${NUL}${NUL}`,
		)
		.join('');
}

function failedRunArbitrary(lowest: number) {
	return fc.record({
		status: fc.option(fc.integer({ min: lowest, max: 255 })),
		stdout: fc.constant(''),
		stderr: textArbitrary(['\n']),
	});
}

function failedRunWithOutputArbitrary(lowest: number) {
	return fc.record({
		status: fc.option(fc.integer({ min: lowest, max: 255 })),
		stdout: textArbitrary(['\n']),
		stderr: textArbitrary(['\n']),
	});
}

function answered(stdout: string): GitRun {
	return { status: 0, stdout, stderr: '' };
}

describe('renderWorktreeLines', () => {
	it('gives a FAILED TO RUN value exactly where a call its line rests on failed', () => {
		fc.assert(
			fc.property(
				fc.option(failedRunArbitrary(1)),
				fc.option(
					fc.oneof(
						failedRunArbitrary(2),
						fc.constant({ status: 1, stdout: '', stderr: '' }),
					),
				),
				fc.option(failedRunArbitrary(1)),
				fc.option(failedRunArbitrary(1)),
				fc.array(recordArbitrary(), { maxLength: 4 }),
				(topLevel, head, list, merged, records) => {
					const headFailed = head !== null && head.status !== 1;
					const values = renderWorktreeLines({
						topLevel: topLevel ?? answered(`${TOP}\n`),
						head: head ?? answered('refs/heads/gr\n'),
						list: list ?? answered(listing(records)),
						merged: merged ?? answered('refs/heads/gr\nrefs/heads/x\n'),
					});
					expect([
						values.worktrees.startsWith(FAILED),
						values.mergedBranches.startsWith(FAILED),
					]).toEqual([
						topLevel !== null || list !== null,
						headFailed || list !== null || merged !== null,
					]);
				},
			),
		);
	});

	it('prints none exactly where every call answered and nothing is left to list', () => {
		fc.assert(
			fc.property(
				fc.array(recordArbitrary(), { maxLength: 5 }),
				fc.array(nameArbitrary(), { maxLength: 6 }),
				nameArbitrary(),
				(records, mergedNames, head) => {
					const held = new Set([
						head,
						...records.flatMap((record) =>
							record.branch === null ? [] : [record.branch],
						),
					]);
					const values = renderWorktreeLines({
						topLevel: answered(`${TOP}\n`),
						head: answered(`refs/heads/${head}\n`),
						list: answered(listing(records)),
						merged: answered(
							mergedNames.map((name) => `refs/heads/${name}\n`).join(''),
						),
					});
					expect([
						values.worktrees === 'none',
						values.mergedBranches === 'none',
					]).toEqual([
						!records.some((record) =>
							record.path.startsWith(`${TOP}/.worktrees/`),
						),
						mergedNames.every((name) => held.has(name)),
					]);
				},
			),
		);
	});

	it('holds no raw control character in any line of either value', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						name: textArbitrary(['\n']),
						branch: textArbitrary(),
					}),
					{ maxLength: 3 },
				),
				fc.array(textArbitrary(), { maxLength: 3 }),
				textArbitrary(),
				fc.option(failedRunArbitrary(1)),
				fc.option(failedRunArbitrary(1)),
				(worktrees, mergedNames, foreign, list, merged) => {
					const values = renderWorktreeLines({
						topLevel: answered(`${TOP}\n`),
						head: answered('refs/heads/gr\n'),
						list:
							list ??
							answered(
								listing(
									worktrees.map((worktree) => ({
										path: `${TOP}/.worktrees/${worktree.name}`,
										branch: worktree.branch,
									})),
								),
							),
						merged:
							merged ??
							answered(
								[...mergedNames.map((name) => `refs/heads/${name}`), foreign]
									.map((line) => `${line}\n`)
									.join(''),
							),
					});
					expect(
						[values.worktrees, values.mergedBranches]
							.flatMap((value) => value.split('\n'))
							.filter((line) => ESCAPED_CLASS.test(line)),
					).toEqual([]);
				},
			),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(
				fc.option(failedRunArbitrary(1)),
				fc.option(
					fc.oneof(
						failedRunArbitrary(2),
						fc.constant({ status: 1, stdout: '', stderr: '' }),
					),
				),
				fc.option(failedRunArbitrary(1)),
				fc.option(failedRunArbitrary(1)),
				fc.array(recordArbitrary(), { maxLength: 4 }),
				(topLevel, head, list, merged, records) => {
					const value = {
						topLevel: topLevel ?? answered(`${TOP}\n`),
						head: head ?? answered('refs/heads/gr\n'),
						list: list ?? answered(listing(records)),
						merged: merged ?? answered('refs/heads/gr\nrefs/heads/x\n'),
					};
					const before = structuredClone(value);
					renderWorktreeLines(value);
					expect(value).toEqual(before);
				},
			),
		);
	});

	it("leaves a failed run's stdout unchanged", () => {
		fc.assert(
			fc.property(
				failedRunWithOutputArbitrary(1),
				failedRunWithOutputArbitrary(2),
				failedRunWithOutputArbitrary(1),
				failedRunWithOutputArbitrary(1),
				(topLevel, head, list, merged) => {
					const value = { topLevel, head, list, merged };
					const before = structuredClone(value);
					renderWorktreeLines(value);
					expect(value).toEqual(before);
				},
			),
		);
	});
});
