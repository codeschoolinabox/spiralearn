/**
 * The Clean phase (scripts/DOCS.md § Commit-message checker): the message
 * file becomes the message. Every line starting with `#` is dropped, and so
 * are the scissors line and everything below it; the first non-blank
 * paragraph is the subject, and every line after it the body. Git's cleanup
 * mode is not visible here, so `#` lines are dropped whatever it is.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 */

/**
 * @param {string} _text The message file's content.
 * @returns {CommitMessage}
 */
export default function cleanMessage(_text) {
	throw new Error('cleanMessage: not implemented');
}
