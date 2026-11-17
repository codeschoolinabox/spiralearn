/**
 * The make command's Judge phase (scripts/DOCS.md § Agent worktrees): the make
 * facts into every refusal that applies, or ready with its notices. Pure: it
 * reads its argument and changes nothing.
 *
 * The facts co-vary as Inspect reads them: `baseSha` is `null` exactly when
 * `baseRef` is (a branch with no commit fails at Inspect, exit 2).
 *
 * Each refusal that applies, in this order, every one listed; none applies →
 * ready:
 *
 * 1. `bad-name` — `isValidName` is `false`.
 * 2. `nested` — `topLevel` contains `/.worktrees/`: the shared tree is itself
 *    under a `.worktrees/` folder, whoever's — a checkout at
 *    `~/.worktrees/repo` included, as the README's "never itself under
 *    `.worktrees/`" says.
 * 3. `detached` — `baseRef` is `null`.
 * 4. `not-ignored` — `ignoreSource` is not exactly `.gitignore`: `null`,
 *    `.git/info/exclude`, a global excludes file and a nested `.gitignore` do
 *    not count.
 * 5. `branch-exists` — `branchExists` is `true`.
 * 6. `path-exists` — `pathExists` is `true`.
 * 7. `no-install` — `baseModuleEntries` is `null`; an empty list is no
 *    refusal.
 *
 * Ready is `{ kind: 'ready', notices }`, `notices` in this order (a refusal
 * carries no notice):
 *
 * 1. where `hasExclude` is `false`, exactly this line:
 *
 *    `notice: the shared tree's .claude/settings.local.json lacks the governance exclude, so a session launched there that reads under .worktrees/ also loads this worktree's CLAUDE.md and AGENTS.md; the line is the human's to add (scripts/README.md § Agent worktrees, governance exclude)`
 *
 * 2. where `planHookCopy(hooksPath, baseHookEntries)`
 *    (`lib/worktree/plan-hook-copy.mjs`) is `uncopied`, its notice.
 *
 * Neither applies → `notices` is empty. Where ready, `planHookCopy`'s
 * `TypeError` for an entry that is not one path segment propagates (a
 * directory listing never yields one).
 *
 * Each refusal's `failure` and `fix`, exactly (`<branch>` and `<topLevel>` as
 * the facts give them; the caller escapes every line it prints):
 *
 * | kind            | failure                                                              | fix                                                                                                                                 |
 * | --------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
 * | `bad-name`      | `git does not accept <branch> as a branch name`                      | ``give a name `git check-ref-format --branch` prints back unchanged: no `..`, not ending in `.` or `.lock` ``                        |
 * | `nested`        | `the shared tree, <topLevel>, is itself under a .worktrees/ folder` | `run the command from the human's working checkout, never from an agent worktree`                                                   |
 * | `detached`      | `HEAD is on no branch in the shared tree`                            | `run the command from a shared tree whose HEAD is on the branch the agent worktree starts from`                                     |
 * | `not-ignored`   | `no rule in the shared tree's .gitignore ignores .worktrees/<branch>` | ``put `/.worktrees/` in the shared tree's committed .gitignore; a rule in .git/info/exclude or a global excludes file does not count`` |
 * | `branch-exists` | `a branch named <branch> exists`                                     | `choose another branch name: an existing branch is never reused`                                                                    |
 * | `path-exists`   | `.worktrees/<branch> exists`                                         | `choose another branch name, or ask the human about the folder that is there`                                                       |
 * | `no-install`    | `the shared tree has no node_modules/`                               | `ask the human to install in the shared tree: these commands never install`                                                        |
 *
 * @typedef {import('./types.mjs').MakeFacts} MakeFacts
 * @typedef {import('./types.mjs').WorktreeJudgement} WorktreeJudgement
 */

/**
 * @typedef {import('./types.mjs').WorktreeRefusal} WorktreeRefusal
 */

import planHookCopy from './plan-hook-copy.mjs';

const GOVERNANCE_EXCLUDE_NOTICE =
	"notice: the shared tree's .claude/settings.local.json lacks the governance exclude, so a session launched there that reads under .worktrees/ also loads this worktree's CLAUDE.md and AGENTS.md; the line is the human's to add (scripts/README.md § Agent worktrees, governance exclude)";

/**
 * @param {MakeFacts} facts
 * @returns {WorktreeJudgement}
 */
export default function judgeMakeFacts(facts) {
	const refusals = listCandidates(facts).filter(isApplicable).map(toRefusal);

	if (refusals.length > 0) {
		return { kind: 'refused', refusals };
	}
	return { kind: 'ready', notices: listNotices(facts) };
}

/**
 * The ready judgement's notices, in order: the governance exclude's, then the
 * hook plan's `uncopied` one.
 *
 * @param {MakeFacts} facts
 * @returns {string[]}
 */
function listNotices(facts) {
	const plan = planHookCopy(facts.hooksPath, facts.baseHookEntries);
	return [
		...(facts.hasExclude ? [] : [GOVERNANCE_EXCLUDE_NOTICE]),
		...(plan.kind === 'uncopied' ? [plan.notice] : []),
	];
}

/**
 * Every refusal the make command knows, in the order it lists them, each with
 * whether the facts make it apply.
 *
 * @param {MakeFacts} facts
 * @returns {{ applies: boolean, refusal: WorktreeRefusal }[]}
 */
function listCandidates(facts) {
	return [
		{
			applies: !facts.isValidName,
			refusal: {
				kind: 'bad-name',
				failure: `git does not accept ${facts.branch} as a branch name`,
				fix: 'give a name `git check-ref-format --branch` prints back unchanged: no `..`, not ending in `.` or `.lock`',
			},
		},
		{
			applies: facts.topLevel.includes('/.worktrees/'),
			refusal: {
				kind: 'nested',
				failure: `the shared tree, ${facts.topLevel}, is itself under a .worktrees/ folder`,
				fix: "run the command from the human's working checkout, never from an agent worktree",
			},
		},
		{
			applies: facts.baseRef === null,
			refusal: {
				kind: 'detached',
				failure: 'HEAD is on no branch in the shared tree',
				fix: 'run the command from a shared tree whose HEAD is on the branch the agent worktree starts from',
			},
		},
		{
			applies: facts.ignoreSource !== '.gitignore',
			refusal: {
				kind: 'not-ignored',
				failure: `no rule in the shared tree's .gitignore ignores .worktrees/${facts.branch}`,
				fix: "put `/.worktrees/` in the shared tree's committed .gitignore; a rule in .git/info/exclude or a global excludes file does not count",
			},
		},
		{
			applies: facts.branchExists,
			refusal: {
				kind: 'branch-exists',
				failure: `a branch named ${facts.branch} exists`,
				fix: 'choose another branch name: an existing branch is never reused',
			},
		},
		{
			applies: facts.pathExists,
			refusal: {
				kind: 'path-exists',
				failure: `.worktrees/${facts.branch} exists`,
				fix: 'choose another branch name, or ask the human about the folder that is there',
			},
		},
		{
			applies: facts.baseModuleEntries === null,
			refusal: {
				kind: 'no-install',
				failure: 'the shared tree has no node_modules/',
				fix: 'ask the human to install in the shared tree: these commands never install',
			},
		},
	];
}

/**
 * @param {{ applies: boolean }} candidate
 * @returns {boolean}
 */
function isApplicable(candidate) {
	return candidate.applies;
}

/**
 * @param {{ refusal: WorktreeRefusal }} candidate
 * @returns {WorktreeRefusal}
 */
function toRefusal(candidate) {
	return candidate.refusal;
}
