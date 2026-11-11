/**
 * The Inspect phase's pure step (scripts/DOCS.md § Merge check): the
 * worktree's status into the paths the worktree holds uncommitted.
 *
 * - **Input** — the whole output of
 *   `git status --porcelain=v1 -z --untracked-files=all --ignore-submodules=none --no-renames`:
 *   records, each `XY`, a space and a path, each ended by a NUL. The entry asks
 *   with `--no-renames`, so a rename arrives as two records, a deletion and an
 *   addition; a record whose `X` or `Y` is `R` or `C` (a rename or copy, as
 *   git writes one without that flag) is still read: its path is followed by a
 *   second NUL-ended field, its source path.
 * - **Output** — every path the records name, in their order, each exactly as
 *   git wrote it (a path may hold spaces or a line feed), a path two records
 *   name named twice; a rename's or copy's source path follows its own path.
 *   Empty output gives no paths.
 * - **Throws** an `Error` naming what it met when the output is not records:
 *   it is not empty and does not end with a NUL, a record is shorter than `XY`,
 *   a space and one character, its third character is not a space, or a rename
 *   or copy record has no source field or an empty one. The entry fails closed
 *   on it.
 */

/**
 * @param {string} output
 * @returns {string[]}
 */
export default function parseStatusPaths(output) {
	if (output === '') {
		return [];
	}
	if (!output.endsWith('\0')) {
		throw new Error(
			'parseStatusPaths: the output does not end with a NUL, so it is not whole records',
		);
	}
	const fields = output.slice(0, -1).split('\0');
	const paths = [];
	let index = 0;
	while (index < fields.length) {
		const record = fields[index];
		assertIsRecord(record);
		paths.push(record.slice(PATH_START));
		index += 1;
		if (isRenameOrCopy(record)) {
			const source = fields[index];
			if (source === undefined || source === '') {
				throw new Error(
					`parseStatusPaths: the rename or copy record ${JSON.stringify(record)} has no source path`,
				);
			}
			paths.push(source);
			index += 1;
		}
	}
	return paths;
}

const PATH_START = 3;
const RENAME_OR_COPY = 'RC';

/** @param {string} record */
function assertIsRecord(record) {
	if (record.length <= PATH_START) {
		throw new Error(
			`parseStatusPaths: the record ${JSON.stringify(record)} is shorter than XY, a space and a path`,
		);
	}
	if (record[PATH_START - 1] !== ' ') {
		throw new Error(
			`parseStatusPaths: the record ${JSON.stringify(record)} has no space after XY`,
		);
	}
}

/**
 * @param {string} record
 * @returns {boolean}
 */
function isRenameOrCopy(record) {
	return (
		RENAME_OR_COPY.includes(record[0]) || RENAME_OR_COPY.includes(record[1])
	);
}
