/**
 * The push coverage check's Read commits phase (scripts/DOCS.md § Push
 * coverage check): a cleaned body's settings lines into what they say of the
 * commit's security review. Each `work:` line is judged with only the lines
 * up to the next `work:` line, so one that ends before its direction word
 * does not borrow the next one's, and two complete lines in one paragraph
 * count twice. A stated limit: the count and the retired key read the
 * counted line, but the level reads `findSettingsLine` over the whole body,
 * which may be another extent — an uncounted first `work:` line's
 * `security:` value can set the level. Pure. The first that applies:
 *
 * 1. `no-settings-line` — no settings line is recognized.
 * 2. `several` — more than one. Counted so: each start line — a body line
 *    whose first non-blank text is `work:` — is handed to `findSettingsLine`
 *    (imported) with only the lines from it up to the next start line; each
 *    result that is not `null` is one recognized line.
 * 3. `retired` — the one recognized line, as that count found it, holds the
 *    whole `ceremony:` key after a separator (`·`, `,`, `;` or whitespace), so
 *    `preceremony:` is no key.
 * 4. `no-level` or `{ kind: 'level', level }` — the level read from
 *    `findSettingsLine(body)` over the whole body: the `security:` key matched
 *    whole after a separator, so `nosecurity:` is no key; no key → `off`;
 *    the key more than once → `no-level`, whatever the values; once → its
 *    value, leading whitespace skipped, up to the next separator or
 *    whitespace: `off`, `diff` or `trace` → that level, anything else, an
 *    empty value included → `no-level`.
 *
 * @typedef {import('./types.mjs').DialReading} DialReading
 */

import findSettingsLine from '../check-commit-message/find-settings-line.mjs';

/**
 * @param {readonly string[]} body A cleaned message's body
 *   (`cleanMessage(…).body`).
 * @returns {DialReading}
 */
export default function readCommitDials(body) {
	const lines = [...body];
	const settingsLines = findSettingsLines(lines);

	if (settingsLines.length === 0) return { kind: 'no-settings-line' };
	if (settingsLines.length > 1) return { kind: 'several' };
	if (CEREMONY_KEY.test(settingsLines[0])) return { kind: 'retired' };

	// A line was counted, so the whole body's first recognized line exists too.
	return readLevel(/** @type {string} */ (findSettingsLine(lines)));
}

const START_KEY = 'work:';

// The separator before the key is what makes it whole, so `preceremony:` and
// `nosecurity:` are no keys; the lookbehind keeps the separator out of the
// match, so the value is read from just after the colon.
const CEREMONY_KEY = /[·,;\s]ceremony:/;
const SECURITY_KEY = /(?<=[·,;\s])security:/g;

// A value ends at the next separator or whitespace.
const VALUE_END = /[·,;\s]/;

/**
 * @param {string[]} body
 * @returns {string[]} Every recognized settings line, in body order: each
 *   start line is handed to `findSettingsLine` with only the lines up to the
 *   next start line.
 */
function findSettingsLines(body) {
	const startIndexes = body.flatMap((line, index) =>
		line.trimStart().startsWith(START_KEY) ? [index] : [],
	);

	return startIndexes
		.map((start, position) =>
			findSettingsLine(body.slice(start, startIndexes[position + 1])),
		)
		.filter((line) => line !== null);
}

/**
 * @param {string} settingsLine The first recognized line of the whole body.
 * @returns {DialReading}
 */
function readLevel(settingsLine) {
	const keys = [...settingsLine.matchAll(SECURITY_KEY)];
	if (keys.length === 0) return { kind: 'level', level: 'off' };
	if (keys.length > 1) return { kind: 'no-level' };

	const [key] = keys;
	const afterKey = settingsLine.slice(key.index + key[0].length);
	const [value] = afterKey.trimStart().split(VALUE_END);
	if (value === 'off' || value === 'diff' || value === 'trace')
		return { kind: 'level', level: value };
	return { kind: 'no-level' };
}
