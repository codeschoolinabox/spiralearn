/**
 * A link target to a repo-relative path and fragment, written from the
 * folder of the document the link will sit in — the form a finding's fix
 * suggests. Pure.
 *
 * - **The same document** (`toPath` equals `fromPath`) — `#<fragment>`, or,
 *   with no fragment, `./<its file name>`.
 * - **Another document** — the POSIX relative path from `fromPath`'s folder
 *   to `toPath`, opening with `./` unless it opens with `../`, then
 *   `#<fragment>` when there is one.
 * - A fragment that is null or empty adds nothing. Paths are repo-relative,
 *   with no `.` or `..` segment and no leading or trailing `/`.
 *
 * @param {string} _fromPath The document the link will sit in.
 * @param {string} _toPath The repo-relative path it points at.
 * @param {string | null} _fragment Without its `#`.
 * @returns {string}
 */
export default function relativeLink(_fromPath, _toPath, _fragment) {
	throw new Error('relativeLink: not implemented');
}
