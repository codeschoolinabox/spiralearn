/**
 * The Judge phase (scripts/DOCS.md § Pre-push hook): whether every push line
 * pushes HEAD. It takes at least one line — no lines is nothing to push,
 * decided before the judgement — and throws on none. A line pushes HEAD when
 * its local object, peeled to a commit, is HEAD's commit — judged by commit,
 * never by name. Each refusal carries its kind's fix: a deletion, and an object
 * that names no commit, name the human's `--no-verify`; a commit that is not
 * HEAD's names pushing HEAD or `--no-verify`, and never a checkout; an object
 * the facts do not name is refused as not a commit. One refused line refuses
 * the push, and every refused line is named; otherwise the check runs once, on
 * HEAD's commit.
 *
 * @typedef {import('./types.mjs').PushLine} PushLine
 * @typedef {import('./types.mjs').HeadFacts} HeadFacts
 * @typedef {import('./types.mjs').PushJudgement} PushJudgement
 */

/**
 * @param {readonly PushLine[]} _lines
 * @param {HeadFacts} _facts
 * @returns {PushJudgement}
 */
export default function judgePush(_lines, _facts) {
	throw new Error('judgePush: not implemented');
}
