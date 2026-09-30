/**
 * The invocation, read before any phase (scripts/DOCS.md § CI dry run): from
 * the entry's arguments, the mode and, in push mode, the given commit. `--tree`
 * selects tree mode; `--head <sha>` names the given commit, a full object name
 * (40 or 64 lowercase hex digits). Refused, with what failed and its fix
 * (the entry exits 3): `--head` without a full object name after it, a second
 * `--head`, `--head` with `--tree`, and any argument other than `--tree`,
 * `--head` and the name after `--head` — `--head=<sha>` and a bare object name
 * included.
 *
 * @typedef {import('./types.mjs').InvocationResult} InvocationResult
 */

/**
 * @param {readonly string[]} _args The arguments after the script's path.
 * @returns {InvocationResult}
 */
export default function parseInvocation(_args) {
	throw new Error('parseInvocation: not implemented');
}
