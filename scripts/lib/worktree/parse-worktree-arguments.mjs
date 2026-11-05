/**
 * The Read phase of both commands (scripts/DOCS.md § Agent worktrees): the
 * arguments into a branch name, or the invocation or bad-name refusal with its
 * fix. Pure: git is not asked anything here — whether git itself accepts the
 * name is Inspect's `isValidName`, judged later.
 *
 * - **Accepted** — exactly one argument that is a branch name by the README's
 *   fixed set (scripts/README.md § Agent worktrees, **branch name**): one or
 *   more of the ASCII `A`–`Z`, `a`–`z`, `0`–`9`, `.`, `_`, `-`, not starting
 *   with `.` or `-`; and, with its ASCII letters compared in one case, neither
 *   `HEAD`, nor ending in `_HEAD`, nor one of `AUTO_MERGE`,
 *   `BISECT_EXPECTED_REV`, `MERGE_AUTOSTASH`, `NOTES_MERGE_PARTIAL`,
 *   `NOTES_MERGE_REF`. It is kept exactly as given, as `invocation.branch`.
 * - **Refused** — anything else, as one refusal, by the first that applies:
 *   - no arguments: kind `invocation`, failure `no branch name given`;
 *   - more than one: kind `invocation`, failure
 *     `<n> arguments given, one expected`, `<n>` their count in decimal;
 *   - one that is not a branch name by the rule above, the empty string
 *     included: kind `bad-name`, failure
 *     `the argument <arg> is not a branch name`, `<arg>` exactly as given (the
 *     caller escapes every line it prints).
 *
 *   Every refusal's `fix` is exactly ``give one argument, a branch name:
 *   letters, digits, `.`, `_` or `-`, not starting with `.` or `-`, and not one
 *   of git's own names such as `HEAD` or `FETCH_HEAD`:
 *   `npm run worktree:make -- <branch>` or `npm run worktree:remove -- <branch>` ``.
 *
 * @typedef {import('./types.mjs').WorktreeInvocationResult} WorktreeInvocationResult
 */

/**
 * @param {readonly string[]} _args The arguments after the script's path.
 * @returns {WorktreeInvocationResult}
 */
export default function parseWorktreeArguments(_args) {
	throw new Error('parseWorktreeArguments: not implemented');
}
