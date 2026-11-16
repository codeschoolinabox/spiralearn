import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeMergeState from '../judge-merge-state.mjs';

const ORDER = [
	'detached',
	'head-is-base',
	'base-not-branch',
	'not-inside',
	'merged',
	'unclean',
];

function shaArbitrary() {
	return fc.stringMatching(/^[0-9a-f]{40}$/);
}

function factsArbitrary() {
	// MergeFacts' own invariant: isInside and isMerged are null exactly when
	// the base has no tip.
	return fc
		.record({
			base: fc.constantFrom('main', 'dev', 'team/x'),
			branchRef: fc.option(
				fc.constantFrom('refs/heads/main', 'refs/heads/dev', 'refs/heads/feat'),
			),
			headSha: shaArbitrary(),
			tip: fc.option(
				fc.record({
					baseSha: shaArbitrary(),
					isInside: fc.boolean(),
					isMerged: fc.boolean(),
				}),
			),
			uncleanPaths: fc.array(fc.string({ minLength: 1, maxLength: 6 }), {
				maxLength: 3,
			}),
			flags: fc.constant([]),
		})
		.map(({ tip, ...rest }) => ({
			...rest,
			baseSha: tip?.baseSha ?? null,
			isInside: tip?.isInside ?? null,
			isMerged: tip?.isMerged ?? null,
		}));
}

describe('judgeMergeState', () => {
	it('lists its refusals in the fixed order, each once', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const listed = refusalsOf(judgeMergeState(facts)).map(
					(refusal: { kind: string }) => refusal.kind,
				);
				expect(listed).toEqual(ORDER.filter((kind) => listed.includes(kind)));
			}),
		);
	});

	it('is ready exactly when on a branch other than the base, with a tip, inside, not merged and clean', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				expect(judgeMergeState(facts).kind === 'ready').toBe(
					facts.branchRef !== null &&
						facts.branchRef !== `refs/heads/${facts.base}` &&
						facts.baseSha !== null &&
						facts.isMerged === false &&
						facts.isInside === true &&
						facts.uncleanPaths.length === 0,
				);
			}),
		);
	});

	it('refuses HEAD on the base with that refusal alone', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				expect(
					refusalsOf(
						judgeMergeState({
							...facts,
							branchRef: `refs/heads/${facts.base}`,
						}),
					),
				).toHaveLength(1);
			}),
		);
	});

	it('never refuses a merged branch as not inside', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				fc.pre(facts.baseSha !== null);
				expect(
					refusalsOf(judgeMergeState({ ...facts, isMerged: true })).some(
						(refusal: { kind: string }) => refusal.kind === 'not-inside',
					),
				).toBe(false);
			}),
		);
	});

	it('at the re-inspection, the same tips and a clean worktree are ready with those tips, whatever else the facts say', () => {
		fc.assert(
			fc.property(
				factsArbitrary(),
				fc.constantFrom('refs/heads/feat', 'refs/heads/dev'),
				shaArbitrary(),
				fc.boolean(),
				fc.boolean(),
				(facts, branchRef, baseSha, isInside, isMerged) => {
					expect(
						judgeMergeState(
							{
								...facts,
								branchRef,
								baseSha,
								isInside,
								isMerged,
								uncleanPaths: [],
							},
							{ branchRef, headSha: facts.headSha, baseSha },
						),
					).toEqual({
						kind: 'ready',
						tips: { branchRef, headSha: facts.headSha, baseSha },
					});
				},
			),
		);
	});

	it('at the re-inspection, a moved HEAD is refused first, as moved', () => {
		fc.assert(
			fc.property(
				factsArbitrary(),
				shaArbitrary(),
				shaArbitrary(),
				(facts, expectedHead, baseSha) => {
					fc.pre(expectedHead !== facts.headSha);
					expect(
						refusalsOf(
							judgeMergeState(
								{
									...facts,
									branchRef: 'refs/heads/feat',
									baseSha,
									isInside: true,
									isMerged: false,
								},
								{
									branchRef: 'refs/heads/feat',
									headSha: expectedHead,
									baseSha,
								},
							),
						)[0]?.kind,
					).toBe('moved');
				},
			),
		);
	});
});

function refusalsOf(judgement: {
	kind: string;
	refusals?: { kind: string }[];
}) {
	return judgement.refusals ?? [];
}
