/**
 * The checker's arguments, `--migration` aside (the entry reads that one
 * first): `--packet` and the paths after `--`; any other argument throws, so
 * a mistyped flag never runs the checker without it (scripts/DOCS.md
 * § Constraints, "The arguments"). Pure.
 *
 * - **Before the first `--`** — only `--packet`, at most once. Any other
 *   argument, `--migration` included, and a second `--packet` throw.
 * - **After the first `--`** — every argument is a path, a later `--`
 *   included; `paths` holds them in order, or null when there is no `--` or
 *   nothing after it.
 * - **Throws** an `Error` whose message opens `check-governance: ` and
 *   names the argument refused, as written (the entry escapes it when it
 *   prints).
 *
 * @typedef {import('./types.mjs').CheckerArgs} CheckerArgs
 */

/**
 * @param {string[]} args Everything after the script's path.
 * @returns {CheckerArgs}
 */
export default function parseCheckerArgs(args) {
	const dashes = args.indexOf('--');
	const flags = dashes === -1 ? args : args.slice(0, dashes);
	const given = dashes === -1 ? [] : args.slice(dashes + 1);

	const refused = flags.find(isRefusedFlag);
	if (refused !== undefined) {
		throw new Error(
			`check-governance: refused argument ${refused} — before --, only --packet is read, at most once`,
		);
	}

	return {
		packet: flags.includes('--packet'),
		paths: given.length === 0 ? null : given,
	};
}

/**
 * Only `--packet`, as the first flag, is read: a flag after it, a second
 * `--packet` included, is refused.
 *
 * @param {string} flag
 * @param {number} index
 * @returns {boolean}
 */
function isRefusedFlag(flag, index) {
	return flag !== '--packet' || index > 0;
}
