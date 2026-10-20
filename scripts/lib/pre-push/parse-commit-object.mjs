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
 * @param {string} _raw
 * @returns {ParsedCommit}
 */
export default function parseCommitObject(_raw) {
	throw new Error('parseCommitObject: not implemented');
}
