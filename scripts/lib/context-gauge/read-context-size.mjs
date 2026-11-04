/**
 * The Measure phase (scripts/DOCS.md § Context gauge): the context size the
 * tail's last qualifying line gives, or `null`.
 *
 * - **Lines** — `tail.text` split at each `\n`. When `tail.fromStart` is
 *   false, the first line may be cut and is dropped unread. Each other line is
 *   parsed as JSON on its own — never searched for a substring — and skipped
 *   when it does not parse (a cut last line, an empty line) or its value is
 *   not a plain object.
 * - **A qualifying line** — every one of: its `type` is `"assistant"`; its
 *   `message` is a plain object; `message.model` is a string other than
 *   `"<synthetic>"`; its `isApiErrorMessage` is not `true`; its `isSidechain`
 *   is not `true`; and `message.usage` is a plain object whose
 *   `input_tokens`, `cache_read_input_tokens` and
 *   `cache_creation_input_tokens` are each a non-negative safe integer, with a
 *   sum that is a safe integer too. Its other fields are not read.
 * - **A compact boundary** — a line whose `type` is `"system"` and whose
 *   `subtype` is `"compact_boundary"`.
 * - **Output** — the last line, in file order, that is a qualifying line or a
 *   compact boundary decides: a qualifying line gives the sum of its three
 *   counts; a compact boundary gives `null`. A tail with neither gives `null`.
 * - **Never throws.**
 *
 * Stated limit: `message.usage.iterations` is not read. On the transcripts
 * measured (2026-11-04) it was absent, empty or held one entry, whose counts
 * equalled the top level's; what a longer one would mean is unmeasured.
 *
 * It runs on the hook's `node` — v20.11.0, measured on 2026-11-04 — so it
 * uses no API newer than Node 20.11.
 *
 * @typedef {import('./types.mjs').Tail} Tail
 */

/**
 * @param {Tail} tail The end of the transcript.
 * @returns {number | null}
 */
export default function readContextSize(tail) {
	const lines = tail.text.split('\n');
	const readable = tail.fromStart ? lines : lines.slice(1);

	for (const line of readable.reverse()) {
		const value = parseLine(line);
		if (value === null) {
			continue;
		}
		if (isCompactBoundary(value)) {
			return null;
		}
		const size = qualifyingSize(value);
		if (size !== null) {
			return size;
		}
	}
	return null;
}

/**
 * @param {string} line One line of the tail.
 * @returns {Record<string, unknown> | null} The line's JSON value when it is a
 *   plain object, otherwise `null`.
 */
function parseLine(line) {
	try {
		const value = JSON.parse(line);
		return isPlainObject(value) ? value : null;
	} catch {
		return null;
	}
}

/**
 * @param {unknown} value
 * @returns {value is Record<string, unknown>}
 */
function isPlainObject(value) {
	return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * @param {Record<string, unknown>} value A parsed line.
 * @returns {boolean}
 */
function isCompactBoundary(value) {
	return value.type === 'system' && value.subtype === 'compact_boundary';
}

/**
 * @param {Record<string, unknown>} value A parsed line.
 * @returns {number | null} The sum of the three input counts when the line
 *   qualifies, otherwise `null`.
 */
function qualifyingSize(value) {
	const { message } = value;
	if (
		value.type !== 'assistant' ||
		value.isApiErrorMessage === true ||
		value.isSidechain === true ||
		!isPlainObject(message) ||
		typeof message.model !== 'string' ||
		message.model === '<synthetic>' ||
		!isPlainObject(message.usage)
	) {
		return null;
	}

	const { usage } = message;
	const counts = [
		usage.input_tokens,
		usage.cache_read_input_tokens,
		usage.cache_creation_input_tokens,
	];
	if (!counts.every(isCount)) {
		return null;
	}
	const sum = counts.reduce((total, count) => total + count, 0);
	return Number.isSafeInteger(sum) ? sum : null;
}

/**
 * @param {unknown} count
 * @returns {count is number}
 */
function isCount(count) {
	return Number.isSafeInteger(count) && /** @type {number} */ (count) >= 0;
}
