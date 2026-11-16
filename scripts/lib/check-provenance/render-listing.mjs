/**
 * The provenance check's Report phase (scripts/DOCS.md § Provenance check):
 * the repository's flags into the lines the listing prints. Pure: it reads its
 * argument and changes nothing.
 *
 * Lines, exactly, with no prefix (the caller adds `check-provenance: ` and
 * escapes each):
 *
 * - one per file holding a flag, in the order its first flag comes:
 *   `<path>: <n> (<k> dated-ruling, <k> measured-tag, <k> stale-status)`,
 *   `<n>` the file's flags and each `<k>` its count of that kind, `0`
 *   included;
 * - then one total line:
 *   `<n> flags in <f> files (<k> dated-ruling, <k> measured-tag, <k> stale-status); a file a branch touches owes none (DEV.md § No task references in module docs or code)`.
 *
 * No flags → the total line alone, `0 flags in 0 files (0 dated-ruling, 0
 * measured-tag, 0 stale-status); …`.
 *
 * @typedef {import('./types.mjs').Flag} Flag
 */

const KINDS = /** @type {const} */ ([
	'dated-ruling',
	'measured-tag',
	'stale-status',
]);

const TAIL =
	'a file a branch touches owes none (DEV.md § No task references in module docs or code)';

/**
 * @param {readonly Flag[]} flags
 * @returns {string}
 */
function countsOf(flags) {
	const counts = KINDS.map(
		(kind) => `${flags.filter((flag) => flag.kind === kind).length} ${kind}`,
	);
	return counts.join(', ');
}

/**
 * @param {readonly Flag[]} flags In the order found; a file's flags need not
 *   be next to each other — its line comes where its first flag does.
 * @returns {string[]}
 */
export default function renderListing(flags) {
	/** @type {Map<string, Flag[]>} */
	const byPath = new Map();
	for (const flag of flags) {
		const group = byPath.get(flag.path);
		if (group === undefined) byPath.set(flag.path, [flag]);
		else group.push(flag);
	}
	const fileLines = [...byPath].map(
		([path, group]) => `${path}: ${group.length} (${countsOf(group)})`,
	);
	return [
		...fileLines,
		`${flags.length} flags in ${byPath.size} files (${countsOf(flags)}); ${TAIL}`,
	];
}
