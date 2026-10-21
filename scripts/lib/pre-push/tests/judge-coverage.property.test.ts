import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeCoverage from '../judge-coverage.mjs';
import type { CommitFacts } from '../types.mjs';

function commitsArbitrary() {
	return fc
		.uniqueArray(fc.stringMatching(/^[0-9a-f]{40}$/), {
			minLength: 1,
			maxLength: 6,
		})
		.chain((shas) =>
			fc.tuple(
				...shas.map((sha) =>
					fc.record({
						sha: fc.constant(sha),
						subject: fc.string({ maxLength: 10 }),
						parents: fc.oneof(
							fc.constant([]),
							fc.constant(['e'.repeat(40)]),
							fc.constant(['e'.repeat(40), 'f'.repeat(40)]),
						),
						dials: fc.oneof(
							fc.constantFrom(
								{ kind: 'no-settings-line' },
								{ kind: 'several' },
								{ kind: 'retired' },
								{ kind: 'no-level' },
							),
							fc.record({
								kind: fc.constant('level'),
								level: fc.constantFrom('off', 'diff', 'trace'),
							}),
						),
						securityLines: fc.array(
							fc.record({
								kind: fc.constantFrom('pass', 'names', 'other'),
								level: fc.constantFrom('diff', 'trace'),
								names: fc.subarray(shas.map((other) => other.slice(0, 8))),
								namesRange: fc.boolean(),
								lastVerdict: fc.constantFrom(
									'PROCEED',
									'CONSIDER',
									'PAUSE',
									null,
								),
								text: fc.string({ maxLength: 10 }),
							}),
							{ maxLength: 2 },
						),
						trigger: fc.oneof(
							fc.constant({ result: { reasons: [], governanceDocuments: [] } }),
							fc.constant({ cause: 'unreadable' }),
							fc.constant({
								result: {
									reasons: [
										{
											kind: 'path',
											path: 'scripts/x.mjs',
											line: null,
											detail: 'scripts/**',
										},
									],
									governanceDocuments: [],
								},
							}),
						),
					}),
				),
			),
		);
}

describe('judgeCoverage', () => {
	it('gives each commit one status, the counts summing to the commits', () => {
		fc.assert(
			fc.property(commitsArbitrary(), (commits) => {
				const { counts } = judge(commits);
				expect(
					counts.covered + counts.unlisted + counts.listed + counts.owed,
				).toBe(commits.length);
			}),
		);
	});

	it('lists every merge, whatever its body holds', () => {
		fc.assert(
			fc.property(commitsArbitrary(), fc.nat(), (commits, pick) => {
				const index = pick % commits.length;
				const merged = commits.map((commit, at) =>
					at === index
						? { ...commit, parents: ['e'.repeat(40), 'f'.repeat(40)] }
						: commit,
				);
				expect(judge(merged).commits[index]).toMatchObject({
					status: 'listed',
					why: { kind: 'merge' },
				});
			}),
		);
	});

	it('covers a one-parent commit with a level once its body holds a trace pass line that proceeds', () => {
		fc.assert(
			fc.property(
				commitsArbitrary(),
				fc.nat(),
				fc.constantFrom('off', 'diff', 'trace'),
				(commits, pick, level) => {
					const index = pick % commits.length;
					const covered = commits.map((commit, at) =>
						at === index
							? {
									...commit,
									parents: ['e'.repeat(40)],
									dials: { kind: 'level', level },
									securityLines: [
										...commit.securityLines,
										{
											kind: 'pass',
											level: 'trace',
											names: [],
											namesRange: false,
											lastVerdict: 'PROCEED',
											text: 'security trace (staged): PROCEED 90%',
										},
									],
								}
							: commit,
					);
					expect(judge(covered).commits[index].status).toBe('covered');
				},
			),
		);
	});

	it('covers nothing and lists no line once no body holds a security line', () => {
		fc.assert(
			fc.property(commitsArbitrary(), (commits) => {
				const bare = commits.map((commit) => ({
					...commit,
					securityLines: [],
				}));
				expect(judge(bare).counts.covered).toBe(0);
			}),
		);
	});

	it('lists no line that covers nothing once no body holds a security line', () => {
		fc.assert(
			fc.property(commitsArbitrary(), (commits) => {
				const bare = commits.map((commit) => ({
					...commit,
					securityLines: [],
				}));
				expect(judge(bare).uncoveringLines).toEqual([]);
			}),
		);
	});

	it('never covers fewer commits once every line is of level trace', () => {
		fc.assert(
			fc.property(commitsArbitrary(), (commits) => {
				const raised = commits.map((commit) => ({
					...commit,
					securityLines: commit.securityLines.map((line) => ({
						...line,
						level: 'trace',
					})),
				}));
				expect(judge(raised).counts.covered).toBeGreaterThanOrEqual(
					judge(commits).counts.covered,
				);
			}),
		);
	});

	it('never covers a commit with a PAUSE line alone', () => {
		fc.assert(
			fc.property(commitsArbitrary(), (commits) => {
				const paused = commits.map((commit) => ({
					...commit,
					securityLines: commit.securityLines.map((line) => ({
						...line,
						lastVerdict: 'PAUSE',
					})),
				}));
				expect(judge(paused).counts.covered).toBe(0);
			}),
		);
	});
});

function judge(commits: readonly unknown[]) {
	return judgeCoverage(commits as CommitFacts[]);
}
