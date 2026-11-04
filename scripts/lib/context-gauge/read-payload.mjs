/**
 * The Read phase's parse (scripts/DOCS.md § Context gauge): the transcript
 * path a UserPromptSubmit payload names, or `null`.
 *
 * @param {string} _stdin The gauge's stdin, whole.
 * @returns {string | null}
 */
export default function readPayload(_stdin) {
	throw new Error('readPayload: not implemented');
}
