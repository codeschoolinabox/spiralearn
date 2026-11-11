/**
 * The Read phase (scripts/DOCS.md § Merge check): the check's arguments into
 * what it was asked, or the invocation refusal with its fix. Pure: git is not
 * asked anything here.
 *
 * - **Accepted** — exactly one argument that does not start with `-`: it is the
 *   base's name, kept exactly as given (the empty string included — no branch
 *   has that name, which Inspect then finds). Whether a branch has that name is
 *   not judged here.
 * - **Refused** — anything else, as one refusal of kind `invocation`, whose
 *   `fix` is always ``give one argument, the base's branch name: `npm run
 *   check:merge -- <base>` `` and whose `failure` is, by the first that applies:
 *   - no arguments: `no base given`;
 *   - more than one: `<n> arguments given, one expected`, `<n>` their count;
 *   - one that starts with `-`: `the argument <arg> starts with -`, `<arg>` as
 *     given (the caller escapes every printed line).
 *
 * @typedef {import('./types.mjs').MergeInvocationResult} MergeInvocationResult
 */

/**
 * @param {readonly string[]} args The arguments after the script's path.
 * @returns {MergeInvocationResult}
 */
export default function parseMergeArguments(args) {
	if (args.length === 0) {
		return refuse('no base given');
	}
	if (args.length > 1) {
		return refuse(`${args.length} arguments given, one expected`);
	}
	const [base] = args;
	if (base.startsWith('-')) {
		return refuse(`the argument ${base} starts with -`);
	}
	return { ok: true, invocation: { base } };
}

const INVOCATION_FIX =
	"give one argument, the base's branch name: `npm run check:merge -- <base>`";

/**
 * @param {string} failure
 * @returns {MergeInvocationResult}
 */
function refuse(failure) {
	return {
		ok: false,
		refusal: { kind: 'invocation', failure, fix: INVOCATION_FIX },
	};
}
