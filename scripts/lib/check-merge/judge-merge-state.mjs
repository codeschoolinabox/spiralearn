/**
 * The Judge and Judge again phases (scripts/DOCS.md § Merge check): the merge
 * facts into every refusal that applies, or ready. Pure: it reads its
 * arguments and changes nothing.
 *
 * **Before the steps** (no `expected`), each refusal that applies, in this
 * order; none applies → `{ kind: 'ready', tips }` with the facts' `branchRef`,
 * `headSha` and `baseSha`:
 *
 * 1. `detached` — `branchRef` is `null`.
 * 2. `head-is-base` — `branchRef` is exactly `refs/heads/<base>`. It is
 *    returned ALONE: no other refusal is listed beside it.
 * 3. `base-not-branch` — `baseSha` is `null`.
 * 4. `not-inside` — `isInside` is `false` and `isMerged` is `false`: each side
 *    has commits the other lacks.
 * 5. `merged` — `isMerged` is `true` (HEAD's commit is the base's tip or one of
 *    its ancestors) — whatever `isInside` says, so a HEAD on the base's tip is
 *    `merged`, never `not-inside`.
 * 6. `unclean` — `uncleanPaths` is not empty.
 * 7. `provenance` — `flags` is not empty: a file the branch changes still holds
 *    a task reference (DEV.md § No task references in module docs or code).
 *    One refusal, naming each flag in the order given. `flags` is `[]` unless
 *    the base is inside the branch and the branch is not merged (the entry
 *    reads none).
 *
 * **At the re-inspection** (`expected` given): only these, in this order;
 * none applies → ready with `expected` as its tips. A tip that stayed put keeps
 * every earlier judgement, so nothing else can newly apply:
 *
 * 1. `moved` — any of `branchRef`, `headSha`, `baseSha` differs from
 *    `expected`'s (a `null` differs from any name). One refusal, naming each
 *    that moved.
 * 2. `unclean` — as above.
 *
 * Each refusal's `failure` and `fix`, exactly (`<…>` filled as named; the
 * caller escapes every line it prints):
 *
 * | kind              | failure                                                                    | fix                                                                                                                                                  |
 * | ----------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
 * | `detached`        | `HEAD is on no branch`                                                     | `run the check from the merging branch's own worktree, with HEAD on that branch`                                                                     |
 * | `head-is-base`    | `HEAD is on the base, <base>, itself`                                      | `run the check from the merging branch's own worktree, naming the branch it merges into`                                                             |
 * | `base-not-branch` | `no local branch is named <base>`                                          | ``name a local branch exactly as `git branch --list` prints it, less its marker: no `~`, `^`, `:`, `@{`, glob, tag or remote-tracking name``                          |
 * | `not-inside`      | `the base, <base>, has commits the branch lacks`                           | `bring the base into the branch with a merge of the base, through the hooks — a merge too, under the same policy — then run the check again`        |
 * | `merged`          | `the branch adds nothing to the base, <base>: HEAD is on its tip or behind` | `nothing to merge; commit the branch's work first if it has any`                                                                                     |
 * | `unclean`         | `uncommitted: <each path, joined by ", ">`                                 | `commit each path through the hooks, or ask the human about any path to discard, then run the check again`                                             |
 * | `provenance`      | `task references in files the branch changes: <each flag as <path>:<line> (<kind>: <text>), joined by ", ">` | `remove each as DEV.md § No task references in module docs or code gives — the reason stays, the who, the when and the task go — commit, then run the check again; npm run check:provenance lists every file's` |
 * | `moved`           | `moved during the merge steps: <each that moved, of branch, HEAD, base, in that order, joined by ", ">` | `run the check again: the merge must take the tips it judged`                                                                          |
 *
 * The `merged` fix never tells an agent to delete a branch or a worktree.
 *
 * @typedef {import('./types.mjs').MergeFacts} MergeFacts
 * @typedef {import('./types.mjs').ExpectedTips} ExpectedTips
 * @typedef {import('./types.mjs').MergeJudgement} MergeJudgement
 * @typedef {import('./types.mjs').MergeRefusal} MergeRefusal
 */

/**
 * @param {MergeFacts} facts
 * @param {ExpectedTips} [expected]
 * @returns {MergeJudgement}
 */
export default function judgeMergeState(facts, expected) {
	const refusals =
		expected === undefined
			? refusalsBeforeTheSteps(facts)
			: refusalsAtTheReinspection(facts, expected);

	if (refusals.length > 0) {
		return { kind: 'refused', refusals };
	}
	return { kind: 'ready', tips: expected ?? tipsOf(facts) };
}

const FIXES = {
	detached:
		"run the check from the merging branch's own worktree, with HEAD on that branch",
	headIsBase:
		"run the check from the merging branch's own worktree, naming the branch it merges into",
	baseNotBranch:
		'name a local branch exactly as `git branch --list` prints it, less its marker: no `~`, `^`, `:`, `@{`, glob, tag or remote-tracking name',
	notInside:
		'bring the base into the branch with a merge of the base, through the hooks — a merge too, under the same policy — then run the check again',
	merged: "nothing to merge; commit the branch's work first if it has any",
	unclean:
		'commit each path through the hooks, or ask the human about any path to discard, then run the check again',
	provenance:
		"remove each as DEV.md § No task references in module docs or code gives — the reason stays, the who, the when and the task go — commit, then run the check again; npm run check:provenance lists every file's",
	moved: 'run the check again: the merge must take the tips it judged',
};

/**
 * @param {MergeFacts} facts
 * @returns {MergeRefusal[]}
 */
function refusalsBeforeTheSteps(facts) {
	if (facts.branchRef === `refs/heads/${facts.base}`) {
		// Alone: nothing else about a HEAD that is the base is worth listing.
		return [
			{
				kind: 'head-is-base',
				failure: `HEAD is on the base, ${facts.base}, itself`,
				fix: FIXES.headIsBase,
			},
		];
	}

	/** @type {MergeRefusal[]} */
	const refusals = [];
	if (facts.branchRef === null) {
		refusals.push({
			kind: 'detached',
			failure: 'HEAD is on no branch',
			fix: FIXES.detached,
		});
	}
	if (facts.baseSha === null) {
		refusals.push({
			kind: 'base-not-branch',
			failure: `no local branch is named ${facts.base}`,
			fix: FIXES.baseNotBranch,
		});
	}
	if (facts.isInside === false && facts.isMerged === false) {
		refusals.push({
			kind: 'not-inside',
			failure: `the base, ${facts.base}, has commits the branch lacks`,
			fix: FIXES.notInside,
		});
	}
	if (facts.isMerged === true) {
		refusals.push({
			kind: 'merged',
			failure: `the branch adds nothing to the base, ${facts.base}: HEAD is on its tip or behind`,
			fix: FIXES.merged,
		});
	}
	return [...refusals, ...uncleanRefusals(facts), ...provenanceRefusals(facts)];
}

/**
 * @param {MergeFacts} facts
 * @param {ExpectedTips} expected
 * @returns {MergeRefusal[]}
 */
function refusalsAtTheReinspection(facts, expected) {
	/** @type {[string, boolean][]} */
	const tipComparisons = [
		['branch', facts.branchRef !== expected.branchRef],
		['HEAD', facts.headSha !== expected.headSha],
		['base', facts.baseSha !== expected.baseSha],
	];
	const moved = tipComparisons
		.filter(([, hasMoved]) => hasMoved)
		.map(([name]) => name);

	/** @type {MergeRefusal[]} */
	const movedRefusals =
		moved.length === 0
			? []
			: [
					{
						kind: 'moved',
						failure: `moved during the merge steps: ${moved.join(', ')}`,
						fix: FIXES.moved,
					},
				];
	return [...movedRefusals, ...uncleanRefusals(facts)];
}

/**
 * @param {MergeFacts} facts
 * @returns {MergeRefusal[]}
 */
function uncleanRefusals(facts) {
	if (facts.uncleanPaths.length === 0) {
		return [];
	}
	return [
		{
			kind: 'unclean',
			failure: `uncommitted: ${facts.uncleanPaths.join(', ')}`,
			fix: FIXES.unclean,
		},
	];
}

/**
 * @param {MergeFacts} facts
 * @returns {MergeRefusal[]}
 */
function provenanceRefusals(facts) {
	if (facts.flags.length === 0) {
		return [];
	}
	const named = facts.flags.map(
		(flag) => `${flag.path}:${flag.line} (${flag.kind}: ${flag.text})`,
	);
	return [
		{
			kind: 'provenance',
			failure: `task references in files the branch changes: ${named.join(', ')}`,
			fix: FIXES.provenance,
		},
	];
}

/**
 * Called only when no refusal applied, which makes the branch and the base's
 * tip non-null; the type system cannot see that.
 *
 * @param {MergeFacts} facts
 * @returns {ExpectedTips}
 */
function tipsOf(facts) {
	return {
		branchRef: /** @type {string} */ (facts.branchRef),
		headSha: facts.headSha,
		baseSha: /** @type {string} */ (facts.baseSha),
	};
}
