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
 * @param {string[]} _args Everything after the script's path.
 * @returns {CheckerArgs}
 */
export default function parseCheckerArgs(_args) {
	throw new Error('parseCheckerArgs: not implemented');
}
