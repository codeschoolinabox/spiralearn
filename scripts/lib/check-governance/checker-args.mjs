/**
 * The checker's arguments, `--migration` aside: `--packet` and the paths after
 * `--`; any other argument throws.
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
