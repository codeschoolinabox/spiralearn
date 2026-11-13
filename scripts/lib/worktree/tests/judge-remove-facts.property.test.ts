import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import judgeRemoveFacts from '../judge-remove-facts.mjs';
import MAKE_LOCK_REASON from '../make-lock-reason.mjs';

const ORDER = [
	'bad-name',
	'nested',
	'detached',
	'not-a-worktree',
	'locked',
	'unclean',
	'not-merged',
];

function factsArbitrary() {
	// RemoveFacts' own invariants: an unregistered worktree has no branch and
	// no lock; a folder that is gone has no unclean paths; with no base,
	// isMerged is null.
	return fc
		.record({
			branch: fc.stringMatching(/^[A-Za-z0-9_][A-Za-z0-9._-]{0,10}$/),
			isValidName: fc.boolean(),
			topLevel: fc.constantFrom(
				'/r',
				'/a/.worktrees/b',
				'/a/.worktrees-old/b',
				'/a/.worktrees',
			),
			baseRef: fc.option(
				fc.constantFrom('refs/heads/main', 'refs/heads/team/x'),
			),
			registration: fc.option(
				fc.record({
					branchRef: fc.option(
						fc.constantFrom('same', 'refs/heads/other', 'refs/tags/x'),
					),
					lockReason: fc.option(
						fc.oneof(
							fc.constant(MAKE_LOCK_REASON),
							fc.string({ maxLength: 6 }),
						),
					),
				}),
			),
			folderExists: fc.boolean(),
			uncleanPaths: fc.array(fc.string({ minLength: 1, maxLength: 6 }), {
				maxLength: 3,
			}),
			isMerged: fc.option(fc.boolean()),
		})
		.map(({ registration, ...rest }) => ({
			branch: rest.branch,
			isValidName: rest.isValidName,
			topLevel: rest.topLevel,
			baseRef: rest.baseRef,
			isRegistered: registration !== null,
			worktreeBranchRef:
				registration?.branchRef === 'same'
					? `refs/heads/${rest.branch}`
					: (registration?.branchRef ?? null),
			lockReason: registration?.lockReason ?? null,
			folderExists: rest.folderExists,
			uncleanPaths:
				registration !== null && rest.folderExists ? rest.uncleanPaths : [],
			isMerged: rest.baseRef === null ? null : rest.isMerged,
		}));
}

function applies(facts: {
	branch: string;
	isValidName: boolean;
	topLevel: string;
	baseRef: string | null;
	worktreeBranchRef: string | null;
	lockReason: string | null;
	uncleanPaths: readonly string[];
	isMerged: boolean | null;
}) {
	return {
		'bad-name': !facts.isValidName,
		nested: facts.topLevel.includes('/.worktrees/'),
		detached: facts.baseRef === null,
		'not-a-worktree': facts.worktreeBranchRef !== `refs/heads/${facts.branch}`,
		locked: facts.lockReason !== null && facts.lockReason !== MAKE_LOCK_REASON,
		unclean: facts.uncleanPaths.length > 0,
		'not-merged': facts.isMerged !== true,
	};
}

describe('judgeRemoveFacts', () => {
	// S2 slice (make lock): `applies` now exempts the make lock — the worker
	// unskips these two
	it.skip('lists each refusal exactly when its condition holds, in the fixed order', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const conditions = applies(facts);
				const expected = ORDER.filter(
					(kind) => conditions[kind as keyof typeof conditions],
				);
				const judgement = judgeRemoveFacts(facts);
				expect(
					judgement.kind === 'refused'
						? judgement.refusals.map((refusal) => refusal.kind)
						: [],
				).toEqual(expected);
			}),
		);
	});

	it.skip('is ready, with no notices, exactly when no condition holds', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const none = !Object.values(applies(facts)).includes(true);
				expect(judgeRemoveFacts(facts)).toEqual(
					none
						? { kind: 'ready', notices: [] }
						: expect.objectContaining({ kind: 'refused' }),
				);
			}),
		);
	});

	it('never names --force, a git branch subcommand or a delete in a fix', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const judgement = judgeRemoveFacts(facts);
				fc.pre(judgement.kind === 'refused');
				// The path `.worktrees/<branch>` is masked, never the bare branch: a
				// generated name such as `a.rm` is the caller's word, not the
				// judge's, and a branch `force` must not hide `--force`.
				expect(
					judgement.refusals.some((refusal) =>
						/--force|git branch|\bdelete\b|\brm\b/u.test(
							refusal.fix.replaceAll(
								`.worktrees/${facts.branch}`,
								'.worktrees/<branch>',
							),
						),
					),
				).toBe(false);
			}),
		);
	});

	it('names every unclean path in the unclean failure', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const judgement = judgeRemoveFacts(facts);
				const unclean =
					judgement.kind === 'refused'
						? judgement.refusals.find((refusal) => refusal.kind === 'unclean')
						: undefined;
				fc.pre(unclean !== undefined);
				expect(unclean?.failure).toBe(
					`uncommitted in .worktrees/${facts.branch}: ${facts.uncleanPaths.join(', ')}`,
				);
			}),
		);
	});

	it('leaves its argument unchanged', () => {
		fc.assert(
			fc.property(factsArbitrary(), (facts) => {
				const before = structuredClone(facts);
				judgeRemoveFacts(facts);
				expect(facts).toEqual(before);
			}),
		);
	});
});
