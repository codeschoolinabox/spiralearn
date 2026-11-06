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
 * @param {readonly string[]} args The arguments after the script's path.
 * @returns {WorktreeInvocationResult}
 */
export default function parseWorktreeArguments(args) {
	if (args.length === 0) {
		return refuse('invocation', 'no branch name given');
	}
	if (args.length > 1) {
		return refuse('invocation', `${args.length} arguments given, one expected`);
	}

	const [branch] = args;
	if (!isBranchName(branch)) {
		return refuse('bad-name', `the argument ${branch} is not a branch name`);
	}
	return { ok: true, invocation: { branch } };
}

const FIX =
	"give one argument, a branch name: letters, digits, `.`, `_` or `-`, not starting with `.` or `-`, and not one of git's own names such as `HEAD` or `FETCH_HEAD`: `npm run worktree:make -- <branch>` or `npm run worktree:remove -- <branch>`";

// git's own state files that sit beside the branches and are not `*_HEAD`.
const GIT_ROOT_REFS = [
	'AUTO_MERGE',
	'BISECT_EXPECTED_REV',
	'MERGE_AUTOSTASH',
	'NOTES_MERGE_PARTIAL',
	'NOTES_MERGE_REF',
];

/**
 * @param {'invocation' | 'bad-name'} kind
 * @param {string} failure
 * @returns {WorktreeInvocationResult}
 */
function refuse(kind, failure) {
	return { ok: false, refusal: { kind, failure, fix: FIX } };
}

/**
 * @param {string} name
 * @returns {boolean}
 */
function isBranchName(name) {
	// The set check runs first, so the name is pure ASCII when it is upper-cased:
	// no Unicode letter (a long s, a dotless i) can fold into the set.
	if (!/^[A-Za-z0-9_][A-Za-z0-9._-]*$/.test(name)) {
		return false;
	}
	const upper = name.toUpperCase();
	return (
		upper !== 'HEAD' &&
		!upper.endsWith('_HEAD') &&
		!GIT_ROOT_REFS.includes(upper)
	);
}
