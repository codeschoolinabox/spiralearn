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
 * Ready is `{ kind: 'ready', notices }`: `notices` is empty where `hasExclude`
 * is `true`, and otherwise holds exactly this one line (a refusal carries no
 * notice):
 *
 * `notice: the shared tree's .claude/settings.local.json lacks the governance exclude, so a session launched there that reads under .worktrees/ also loads this worktree's CLAUDE.md and AGENTS.md; the line is the human's to add (scripts/README.md § Agent worktrees, governance exclude)`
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
 * @param {MakeFacts} _facts
 * @returns {WorktreeJudgement}
 */
export default function judgeMakeFacts(_facts) {
	throw new Error('judgeMakeFacts: not implemented');
}
