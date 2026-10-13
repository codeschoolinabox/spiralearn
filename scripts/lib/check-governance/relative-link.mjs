/**
 * A link target to a repo-relative path and fragment, written from the
 * folder of the document the link will sit in.
 *
 * @param {string} _fromPath The document the link will sit in.
 * @param {string} _toPath The repo-relative path it points at.
 * @param {string | null} _fragment
 * @returns {string}
 */
export default function relativeLink(_fromPath, _toPath, _fragment) {
	throw new Error('relativeLink: not implemented');
}
