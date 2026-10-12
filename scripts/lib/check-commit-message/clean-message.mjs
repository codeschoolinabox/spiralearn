/**
 * The Clean phase (scripts/DOCS.md § Commit-message checker): the message
 * file becomes the message. Every line starting with `#` is dropped, and so
 * are the scissors line and everything below it; the first non-blank
 * paragraph is the subject, and every line after it the body. The subject is
 * handed back twice: joined with single spaces, and as its paragraph's lines,
 * as written (`subjectLines`), so the word-ceiling check can count the lines
 * after the first — a message whose blank line after the subject is missing
 * cannot hide sentences there. Git's cleanup mode is not visible here, so `#`
 * lines are dropped whatever it is.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 */

/**
 * @param {string} text The message file's content.
 * @returns {CommitMessage}
 */
export default function cleanMessage(text) {
	const messageFileLines = text.split('\n');

	// The scissors line itself starts with `#`, so it is found before the
	// comment lines are dropped, or it would never be seen.
	const aboveScissors = dropScissorsSection(messageFileLines);
	const messageLines = aboveScissors.filter((line) => !isCommentLine(line));

	return splitSubjectAndBody(messageLines);
}

const SCISSORS_LINE = '# ------------------------ >8 ------------------------';

/**
 * @param {string[]} lines
 * @returns {string[]} The lines above the scissors line; all of them when
 *   there is none.
 */
function dropScissorsSection(lines) {
	const scissorsIndex = lines.indexOf(SCISSORS_LINE);
	return scissorsIndex === -1 ? lines : lines.slice(0, scissorsIndex);
}

/**
 * Only a `#` in column 0 marks a comment, as git reads it.
 *
 * @param {string} line
 * @returns {boolean}
 */
function isCommentLine(line) {
	return line.startsWith('#');
}

/**
 * @param {string[]} messageLines
 * @returns {CommitMessage}
 */
function splitSubjectAndBody(messageLines) {
	const subjectStart = messageLines.findIndex((line) => !isBlankLine(line));
	if (subjectStart === -1) return { subject: '', subjectLines: [], body: [] };

	const afterSubjectStart = messageLines.slice(subjectStart);
	const paragraphEnd = afterSubjectStart.findIndex(isBlankLine);
	const subjectLines =
		paragraphEnd === -1
			? afterSubjectStart
			: afterSubjectStart.slice(0, paragraphEnd);
	const bodyLines =
		paragraphEnd === -1 ? [] : afterSubjectStart.slice(paragraphEnd);

	return {
		subject: subjectLines.join(' '),
		subjectLines,
		body: dropOuterBlankLines(bodyLines),
	};
}

/**
 * @param {string[]} lines
 * @returns {string[]} The lines less any leading and trailing blank ones;
 *   blank lines between paragraphs are kept.
 */
function dropOuterBlankLines(lines) {
	const isKept = lines.map((line) => !isBlankLine(line));
	const firstKept = isKept.indexOf(true);
	const lastKept = isKept.lastIndexOf(true);
	return firstKept === -1 ? [] : lines.slice(firstKept, lastKept + 1);
}

/**
 * @param {string} line
 * @returns {boolean}
 */
function isBlankLine(line) {
	return line.trim() === '';
}
