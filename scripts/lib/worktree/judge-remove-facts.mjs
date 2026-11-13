/**
 * The remove command's Judge phase (scripts/DOCS.md § Agent worktrees): the
 * remove facts into every refusal that applies, or ready. Pure: it reads its
 * argument and changes nothing.
 *
 * The facts co-vary as Inspect reads them: where `isRegistered` is `false`,
 * `worktreeBranchRef` is `null`, `lockReason` is `null` and `uncleanPaths` is
 * empty; where `folderExists` is `false`, `uncleanPaths` is empty (`git
 * status` runs only where a worktree is registered and its folder exists);
 * where `baseRef` is `null`, `isMerged` is `null` too.
 *
 * Each refusal that applies, in this order, every one listed; none applies →
 * `{ kind: 'ready', notices: [] }`:
 *
 * 1. `bad-name` — `isValidName` is `false`.
 * 2. `nested` — `topLevel` contains `/.worktrees/`, as for the make command.
 * 3. `detached` — `baseRef` is `null`.
 * 4. `not-a-worktree` — `worktreeBranchRef` is not exactly
 *    `refs/heads/<branch>`: none is registered at `.worktrees/<branch>`, or
 *    the one there is detached or on another branch.
 * 5. `locked` — `lockReason` is neither `null` nor exactly
 *    `MAKE_LOCK_REASON` (`make-lock-reason.mjs`), compared as strings, case
 *    for case: git has the worktree locked with a reason other than the make
 *    lock's — none, a line break or a space beyond it, a prefix of it or a
 *    case change included. A make lock refuses nothing: the remove entry lifts
 *    it before its removal (scripts/DOCS.md § Agent worktrees › Phases).
 * 6. `unclean` — `uncleanPaths` is not empty.
 * 7. `not-merged` — `isMerged` is not `true`: `false`, the branch adds commits
 *    the base lacks; `null`, it could not be read — and is never taken for
 *    merged.
 *
 * Each refusal's `failure` and `fix`, exactly (`<branch>`, `<topLevel>` and
 * `<baseRef>` as the facts give them; the caller escapes every line it
 * prints):
 *
 * | kind                                   | failure                                                              | fix                                                                                                          |
 * | -------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
 * | `bad-name`                             | `git does not accept <branch> as a branch name`                      | ``give a name `git check-ref-format --branch` prints back unchanged: no `..`, not ending in `.` or `.lock` `` |
 * | `nested`                               | `the shared tree, <topLevel>, is itself under a .worktrees/ folder` | `run the command from the human's working checkout, never from an agent worktree`                            |
 * | `detached`                             | `HEAD is on no branch in the shared tree`                            | `run the command from a shared tree whose HEAD is on the branch the agent worktree merged into`              |
 * | `not-a-worktree`, `isRegistered` false | `no worktree is registered at .worktrees/<branch>`                   | `name the agent worktree by the branch the make command printed; the oracle's worktree line lists them`      |
 * | `not-a-worktree`, `isRegistered` true  | `the worktree at .worktrees/<branch> is not on the branch <branch>`  | `name the agent worktree by the branch the make command printed; the oracle's worktree line lists them`      |
 * | `locked`                               | `git has the worktree at .worktrees/<branch> locked`                 | ``ask the human: `git worktree unlock .worktrees/<branch>` lifts the lock, then run the command again``         |
 * | `unclean`                              | `uncommitted in .worktrees/<branch>: <each path, joined by ", ">`    | `commit each path through the hooks, or ask the human about any path to discard, then run the command again` |
 * | `not-merged`, `isMerged` false         | `the branch <branch> has commits the base, <baseRef>, lacks`         | `merge the branch into the base first, under AGENTS.md § Git Policy, then run the command again`              |
 * | `not-merged`, `isMerged` null          | `whether the branch <branch> is merged into the base could not be read` | `run the command again from the shared tree, with HEAD on the base and the branch holding a commit`     |
 *
 * No fix names `--force`, a `git branch` subcommand or a delete.
 *
 * @typedef {import('./types.mjs').RemoveFacts} RemoveFacts
 * @typedef {import('./types.mjs').WorktreeJudgement} WorktreeJudgement
 * @typedef {import('./types.mjs').WorktreeRefusal} WorktreeRefusal
 */

import MAKE_LOCK_REASON from './make-lock-reason.mjs';

/**
 * @param {RemoveFacts} facts
 * @returns {WorktreeJudgement}
 */
export default function judgeRemoveFacts(facts) {
	const path = `.worktrees/${facts.branch}`;
	/** @type {WorktreeRefusal[]} */
	const refusals = [];

	if (!facts.isValidName) {
		refusals.push({
			kind: 'bad-name',
			failure: `git does not accept ${facts.branch} as a branch name`,
			fix: 'give a name `git check-ref-format --branch` prints back unchanged: no `..`, not ending in `.` or `.lock`',
		});
	}
	if (facts.topLevel.includes('/.worktrees/')) {
		refusals.push({
			kind: 'nested',
			failure: `the shared tree, ${facts.topLevel}, is itself under a .worktrees/ folder`,
			fix: "run the command from the human's working checkout, never from an agent worktree",
		});
	}
	if (facts.baseRef === null) {
		refusals.push({
			kind: 'detached',
			failure: 'HEAD is on no branch in the shared tree',
			fix: 'run the command from a shared tree whose HEAD is on the branch the agent worktree merged into',
		});
	}
	if (facts.worktreeBranchRef !== `refs/heads/${facts.branch}`) {
		refusals.push({
			kind: 'not-a-worktree',
			failure: facts.isRegistered
				? `the worktree at ${path} is not on the branch ${facts.branch}`
				: `no worktree is registered at ${path}`,
			fix: "name the agent worktree by the branch the make command printed; the oracle's worktree line lists them",
		});
	}
	if (facts.lockReason !== null && facts.lockReason !== MAKE_LOCK_REASON) {
		refusals.push({
			kind: 'locked',
			failure: `git has the worktree at ${path} locked`,
			fix: `ask the human: \`git worktree unlock ${path}\` lifts the lock, then run the command again`,
		});
	}
	if (facts.uncleanPaths.length > 0) {
		refusals.push({
			kind: 'unclean',
			failure: `uncommitted in ${path}: ${facts.uncleanPaths.join(', ')}`,
			fix: 'commit each path through the hooks, or ask the human about any path to discard, then run the command again',
		});
	}
	if (facts.isMerged !== true) {
		refusals.push(
			facts.isMerged === false
				? {
						kind: 'not-merged',
						failure: `the branch ${facts.branch} has commits the base, ${facts.baseRef}, lacks`,
						fix: 'merge the branch into the base first, under AGENTS.md § Git Policy, then run the command again',
					}
				: {
						kind: 'not-merged',
						failure: `whether the branch ${facts.branch} is merged into the base could not be read`,
						fix: 'run the command again from the shared tree, with HEAD on the base and the branch holding a commit',
					},
		);
	}

	return refusals.length === 0
		? { kind: 'ready', notices: [] }
		: { kind: 'refused', refusals };
}
