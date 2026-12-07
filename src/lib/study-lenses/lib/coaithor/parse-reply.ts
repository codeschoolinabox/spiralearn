import type { GenerationResult } from '../local-llm/types.js';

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
 *   Of the lines before the first line that starts with three
 *   backticks — every line where there is none — the first that starts with
 *   `title:` in any case is the title line. Spaces, `#` and `*` before
 *   `title:` are skipped (`**Title:** Sum`, `# Title: Sum`).
 * - The title is the rest of that line, with surrounding spaces and `*`
 *   trimmed. It is absent where there is no title line, or the rest is empty.
 *   A heading with no colon (`# Title`) is no title line.
 *
 * Pure. The returned object is frozen.
 */
export default function parseReply(_reply: GenerationResult): {
	readonly source: string;
	readonly title?: string;
} {
	throw new Error('parseReply: not implemented');
}
