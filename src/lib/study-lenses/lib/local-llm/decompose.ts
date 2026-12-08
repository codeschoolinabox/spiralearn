/**
 * @file Decompose a raw model reply into a {@link GenerationResult} by its
 * model-format — the pure tail of the generation seam (DOCS.md § Execution
 * phases, phase 4). Separation only: never validates, gates, or cleans.
 */

import freezeInPlace from '../utils/freeze-in-place.js';

import type { GenerationResult } from './types.js';

/**
 * Separates a raw model reply into its parts by model-format.
 *
 * A best-effort, lossy parse the consumer judges — never a validation. `raw` is
 * returned BYTE-EXACT (nothing here mutates it); `thinkTrace` is a `<think>`
 * reasoning block, present only when the reply emits one.
 *
 * `code` is the inner content of the first fenced code block after the reply's
 * first closed `<think>…</think>` block, or after the start of the reply where
 * no `<think>` block closes. A fence inside closed reasoning is a draft, never
 * the code. Where no fenced block follows, `code` is the trimmed `raw`: a
 * fence-miss, even where the reasoning held one. A `</think>` with no `<think>`
 * before it closes no block.
 *
 * @param raw - The unmodified model output.
 * @returns A frozen {@link GenerationResult} — `{ raw, code, thinkTrace? }`.
 *
 * @remarks
 * Decomposition is pure and never reaches the model. `.code` may be wrong (prose
 * mistaken for code); gating it is the consumer's job, never this module's.
 */
export default function decompose(raw: string): GenerationResult {
	// `thinkTrace` exists ONLY when a complete <think> block is present; the key
	// is omitted otherwise (never an empty-string placeholder) — the optional
	// contract under exactOptionalPropertyTypes. The fence search starts after
	// that block's close, so a draft fenced in reasoning is never the code.
	const open = raw.indexOf(THINK_OPEN);
	const contentStart = open + THINK_OPEN.length;
	const close = open === -1 ? -1 : raw.indexOf(THINK_CLOSE, contentStart);
	if (close === -1)
		return freezeInPlace({ raw, code: extractFencedCode(raw, 0) });

	const code = extractFencedCode(raw, close + THINK_CLOSE.length);
	const thinkTrace = raw.slice(contentStart, close);
	return freezeInPlace({ raw, code, thinkTrace });
}

const FENCE = '```';
const FENCE_LINE = '\n```';
const THINK_OPEN = '<think>';
const THINK_CLOSE = '</think>';

/**
 * The inner content of the first fenced block that opens at or after `from`,
 * byte-exact (separation, never cleaning); the whole trimmed `raw` — never
 * the part after `from` — on a fence-miss or unterminated fence.
 */
function extractFencedCode(raw: string, from: number): string {
	// Skip the opening fence line (``` + optional language tag) so the tag never
	// enters `code`. The closing fence must BEGIN its own line (\n```), so a ```
	// inside the code (a backtick string literal) does not truncate the block. A
	// fence-miss, an unterminated fence, or a fence with no content line falls
	// back to the trimmed raw — separation only. indexOf is linear (no backtracking).
	const open = raw.indexOf(FENCE, from);
	if (open === -1) return raw.trim();

	const lineEnd = raw.indexOf('\n', open + FENCE.length);
	if (lineEnd === -1) return raw.trim();

	// Search from lineEnd (the opening line's own \n) so an empty block (```\n```)
	// resolves to '' rather than a fence-miss; slice keeps the content's final \n.
	const close = raw.indexOf(FENCE_LINE, lineEnd);
	if (close === -1) return raw.trim();

	return raw.slice(lineEnd + 1, close + 1);
}
