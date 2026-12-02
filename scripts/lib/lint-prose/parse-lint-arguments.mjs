/**
 * The prose lint's Read phase (scripts/DOCS.md § Prose lint): the command's
 * arguments into the base and the paths, or a refusal. Pure: it reads its
 * argument and changes nothing.
 *
 * The arguments are read left to right; the first refusal met is returned:
 *
 * - `--base` takes the next argument as the base. Refused, with these exact
 *   texts: `--base needs a rev` where nothing follows it or `--` does;
 *   `--base given twice` on its second use; `a base may not start with -: <rev>`
 *   where the rev starts with `-`.
 * - `--` ends the options: every argument after it is a path, even one that
 *   starts with `-`. Only the first `--` is read so; a later one is a path.
 * - Before `--`, any other argument that starts with `-` is refused:
 *   `unknown option: <arg>`. Any argument that does not is a path.
 * - Each path, in order, must end in `.md`, else `not a .md path: <path>`.
 * - No path at all is refused last: `no path given`.
 *
 * With no `--base`, the base is `HEAD`. Paths are given back in order, as
 * written, repeats included.
 *
 * @typedef {import('./types.mjs').Invocation} Invocation
 */

/**
 * @param {readonly string[]} args The arguments after the script's name.
 * @returns {Invocation}
 */
export default function parseLintArguments(args) {
	/** @type {string | undefined} */
	let base;
	/** @type {string[]} */
	const paths = [];
	let optionsEnded = false;

	for (let index = 0; index < args.length; index += 1) {
		const arg = args[index];
		if (!optionsEnded && arg === '--') {
			optionsEnded = true;
		} else if (!optionsEnded && arg === '--base') {
			if (base !== undefined) {
				return { refusal: '--base given twice' };
			}
			index += 1;
			const rev = args[index];
			if (rev === undefined || rev === '--') {
				return { refusal: '--base needs a rev' };
			}
			if (rev.startsWith('-')) {
				return { refusal: `a base may not start with -: ${rev}` };
			}
			base = rev;
		} else if (!optionsEnded && arg.startsWith('-')) {
			return { refusal: `unknown option: ${arg}` };
		} else if (arg.endsWith('.md')) {
			paths.push(arg);
		} else {
			return { refusal: `not a .md path: ${arg}` };
		}
	}

	if (paths.length === 0) {
		return { refusal: 'no path given' };
	}
	return { base: base ?? 'HEAD', paths };
}
