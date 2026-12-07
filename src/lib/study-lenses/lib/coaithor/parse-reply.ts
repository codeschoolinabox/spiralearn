import type { GenerationResult } from '../local-llm/types.js';
import freezeInPlace from '../utils/freeze-in-place.js';

/**
 * Reads the program and its title from a model's reply, as local-llm
 * separated it.
 *
 * @remarks
 * - `source` is the reply's `code`, unchanged: the content of the first fenced
 *   block after the first closed `<think>` block, or after the reply's start where
 *   none closes; on a fence-miss, local-llm's trimmed whole reply, title line
 *   and any think block included. Whether it is a program is the check's to
 *   judge. A draft fenced inside closed reasoning is never the source; in a
 *   reply cut off while reasoning, the first fenced draft is.
 * - `title` is read from `raw`. Where the reply opens a `<think>` block and
 *   closes it, everything up to the `</think>` that closes the first `<think>`
 *   is skipped; a `<think>`
 *   with no `</think>` — a reply cut off while reasoning — leaves no title.
 *   A line ends at a line feed or at the end of the reply; a carriage return
 *   that ends a line is not part of it. Of the lines before the first fence
 *   line (one whose first characters, after any spaces, are three
 *   backticks), or every line where there is no fence line, the first that
 *   starts with `title:` in any case is the title line. Spaces, tabs, `#` and `*` before `title:` are skipped
 *   (`**Title:** Sum`, `# Title: Sum`).
 * - The title is the rest of that line, with surrounding spaces, tabs and
 *   `*` trimmed. It is absent where there is no title line, or the rest is empty.
 *   A heading with no colon (`# Title`) is no title line.
 *
 * Pure. The returned object is frozen.
 */
export default function parseReply(reply: GenerationResult): {
	readonly source: string;
	readonly title?: string;
} {
	const title = readTitle(reply.raw);
	return freezeInPlace(
		title === undefined
			? { source: reply.code }
			: { source: reply.code, title },
	);
}

const FENCE = '```';
const THINK_OPEN = '<think>';
const THINK_CLOSE = '</think>';
const TITLE_KEY = 'title:';

// Model text is untrusted: every step below is a linear scan, no backtracking.
function readTitle(raw: string): string | undefined {
	const from = findTitleSearchStart(raw);
	if (from === undefined) return undefined;

	for (const rawLine of raw.slice(from).split('\n')) {
		const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
		if (isFenceLine(line)) return undefined;
		const rest = readAfterTitleKey(line);
		if (rest !== undefined) return trimMarks(rest) || undefined;
	}
	return undefined;
}

function isFenceLine(line: string): boolean {
	let start = 0;
	while (line[start] === ' ') start += 1;
	return line.startsWith(FENCE, start);
}

function findTitleSearchStart(raw: string): number | undefined {
	const open = raw.indexOf(THINK_OPEN);
	if (open === -1) return 0;
	const close = raw.indexOf(THINK_CLOSE, open + THINK_OPEN.length);
	return close === -1 ? undefined : close + THINK_CLOSE.length;
}

function readAfterTitleKey(line: string): string | undefined {
	let start = 0;
	while (start < line.length && isSkippedMark(line[start])) start += 1;
	const key = line.slice(start, start + TITLE_KEY.length).toLowerCase();
	return key === TITLE_KEY ? line.slice(start + TITLE_KEY.length) : undefined;
}

function trimMarks(text: string): string {
	let start = 0;
	let end = text.length;
	while (start < end && isTrimmedMark(text[start])) start += 1;
	while (end > start && isTrimmedMark(text[end - 1])) end -= 1;
	return text.slice(start, end);
}

function isSkippedMark(char: string | undefined): boolean {
	return char === ' ' || char === '\t' || char === '#' || char === '*';
}

function isTrimmedMark(char: string | undefined): boolean {
	return char === ' ' || char === '\t' || char === '*';
}
