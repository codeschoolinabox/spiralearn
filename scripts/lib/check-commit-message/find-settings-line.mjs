/**
 * The settings line's recognition contract, implemented as written in
 * scripts/README.md § Commit-message checker: a body line whose first
 * non-blank text is `work:` starts it; the rest of its paragraph, joined with
 * single spaces, extends it to the first whole word `prospective` or
 * `retrospective`; within that extent `work:` and `twin-doc:` must each carry
 * a value, in that order, before the word. `ceremony:` may be present or
 * absent; separators, values and annotations are not judged.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 */

/**
 * @param {CommitMessage['body']} _body
 * @returns {string | null} The first recognized settings line, flattened;
 *   `null` when the body has none.
 */
export default function findSettingsLine(_body) {
	throw new Error('findSettingsLine: not implemented');
}
