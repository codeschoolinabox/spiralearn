/**
 * The 1-based file line holding an offset of a paragraph's text. Pure.
 *
 * - **The line** — the `line` of the last start whose `offset` is at most
 *   `offset`: the line whose text holds the offset, or, for the space that
 *   joins two lines, the earlier of them.
 * - An offset below every start's reads as the first start's line; one past
 *   the text's end, as the last start's.
 * - **Throws** an `Error` when `starts` is empty (a paragraph has a line).
 *
 * @param {{ line: number, offset: number }[]} _starts A paragraph's starts,
 *   in order (`Paragraph.starts`).
 * @param {number} _offset
 * @returns {number}
 */
export default function lineAt(_starts, _offset) {
	throw new Error('lineAt: not implemented');
}
