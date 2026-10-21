/**
 * The push coverage check's Read commits phase (scripts/DOCS.md § Push
 * coverage check): a commit object's text, as `git cat-file commit` prints it,
 * into its parents and its raw message. Pure.
 *
 * - **Headers** — the lines before the first EMPTY line (a line of length
 *   zero). A header's continuation lines open with a space — a signature's
 *   blank line arrives as a single space — so they never end the headers.
 * - **Parents** — each header line that opens `parent ` (a space after the
 *   word), in order: the rest of the line, as written. Lines that open with a
 *   space (continuations) are never parents. None for a root commit.
 * - **Raw message** — everything after the first empty line, exactly as
 *   written, its trailing newline included; empty when the object ends with
 *   the empty line.
 * - **Throws** an `Error` when the text holds no empty line (no object
 *   `git cat-file commit` prints lacks one), or when a parent line's rest is
 *   not 40 lower-case hexadecimal characters.
 *
 * @typedef {import('./types.mjs').ParsedCommit} ParsedCommit
 */

/**
 * @param {string} raw
 * @returns {ParsedCommit}
 */
export default function parseCommitObject(raw) {
	// A line feed put before the text lets an empty first line match like any
	// other; the last line's own line feed ends it and starts no empty line.
	const emptyLineAt = `\n${raw}`.indexOf('\n\n');
	if (emptyLineAt === -1) {
		throw new Error('parseCommitObject: the commit object holds no empty line');
	}
	const parents = raw
		.slice(0, emptyLineAt)
		.split('\n')
		.filter(isParentLine)
		.map(readParentName);
	return { parents, rawMessage: raw.slice(emptyLineAt + 1) };
}

const PARENT_PREFIX = 'parent ';
const FULL_OBJECT_NAME = /^[0-9a-f]{40}$/;

/** @param {string} line */
function isParentLine(line) {
	return line.startsWith(PARENT_PREFIX);
}

/** @param {string} line */
function readParentName(line) {
	const name = line.slice(PARENT_PREFIX.length);
	if (!FULL_OBJECT_NAME.test(name)) {
		throw new Error(
			`parseCommitObject: a parent that is no full object name: ${JSON.stringify(line)}`,
		);
	}
	return name;
}
