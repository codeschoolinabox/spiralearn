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
						securityLines: fc.constant([]),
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
	it.skip('gives each commit one status, the counts summing to the commits', () => {
		fc.assert(
			fc.property(commitsArbitrary(), (commits) => {
				const { counts } = judge(commits);
				expect(Object.keys(counts).sort()).toEqual([
					'listed',
					'owed',
					'unlisted',
				]);
				expect(counts.unlisted + counts.listed + counts.owed).toBe(
					commits.length,
				);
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
	it.skip('owes every one-parent commit at diff or trace, at its level', () => {
		fc.assert(
			fc.property(
				commitsArbitrary(),
				fc.nat(),
				fc.constantFrom('diff', 'trace'),
				(commits, pick, level) => {
					const index = pick % commits.length;
					const leveled = commits.map((commit, at) =>
						at === index
							? {
									...commit,
									parents: ['e'.repeat(40)],
									dials: { kind: 'level', level },
								}
							: commit,
					);
					expect(judge(leveled).commits[index]).toMatchObject({
						status: 'owed',
						level,
					});
				},
			),
		);
	});
});

function judge(commits: readonly unknown[]) {
	return judgeCoverage(commits as CommitFacts[]);
}
