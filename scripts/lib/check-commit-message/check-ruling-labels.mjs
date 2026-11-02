/**
 * The ruling-label check (scripts/README.md § Commit-message checker): each
 * ruling the body quotes is held against the ruling table, so a label that
 * was paraphrased, or quoted under the wrong id, blocks the commit.
 *
 * - **No table** — `rulingTableText` is `null` (the entry read
 *   `GOVERNANCE_RULINGS_TABLE` as unset, an empty value included): one
 *   `advisory` finding, "ruling labels not checked: GOVERNANCE_RULINGS_TABLE
 *   is unset", first; then each dated quote's `error` (below), and no other
 *   quote is judged.
 * - **Ruling row** — a table line `| <id> | <item> | <ruling> |…` whose first
 *   cell, trimmed, is a ruling id: `S`, digits, an optional lower-case letter,
 *   `-R` and digits (`S4b-R11`, `S3-R2`); a bare `R1` is no id, so its row is
 *   no ruling row, and neither is a header or separator row. Cells split on
 *   every `|` not preceded by a backslash. A table text holding no ruling row
 *   throws an error whose message says the table holds no ruling row, so the
 *   entry blocks rather than judging every quote unknown.
 * - **Ruling label** — every double-quoted run in a ruling row's third cell —
 *   the text from a `"` to the next — with `\|` read as `|`. A quote in the
 *   item cell is not a label, and a row whose third cell holds no quote has no
 *   label. A cell may hold several. Where two rows share an id, every row's
 *   labels are that id's.
 * - **Ruling quote** — in the body, its lines joined with single spaces,
 *   exactly: a ruling id standing as a whole word; then, optionally, either a
 *   `,` alone, or whitespace — a wrapped line's indent included, since body
 *   lines are joined untrimmed — followed by a parenthesised date
 *   `(YYYY-MM-DD)` and a `:` straight after it; then whitespace; then a run
 *   between two straight double quotes (`"`) — `S4b-R46 "…"`, `S4b-R46, "…"`,
 *   `S4b-R36 (2026-10-07): "…"`. A **dated quote** is one carrying the date: a
 *   refused form, recognized so that it is always refused. Not ruling quotes,
 *   so not judged: a date between the id and the run with no colon straight
 *   after it, or after a comma (`S4b-R36 (2026-10-07) "…"`,
 *   `S4b-R36 (2026-10-07) : "…"`, `S4b-R36, (2026-10-07): "…"`); a date after
 *   the run is no part of a quote, so `S9-R1 "x" (2026-10-08).` is the quote
 *   `S9-R1 "x"`; and an id in parentheses (`Readings (S3-R18): "…"`,
 *   `(S4b-R35)`); an id followed by a colon with no date (`S4b-R46: "…"`); a
 *   run in curly quotes; an id in a list or a range (`S4b-R28–R31`) or in
 *   prose, with no run after it.
 * - **Dated quote** — table or not, and whether or not its run matches a
 *   label, one `error`, in place of that quote's id and label errors, its
 *   message opening `<id>'s quote carries a date, a refused form; write it
 *   <id> "<label>"` — `<id>` the quote's id, `"<label>"` written as is —
 *   and, where a table is set, going on to name the row's labels, each in
 *   double quotes, to quote one of exactly — or to say the row has no label,
 *   or that the table has no ruling row for the id.
 * - **Judged** — with a table, each other ruling quote: an id the table has no
 *   ruling row for → `error`, naming the id; a run that, every run of
 *   whitespace read as one space and both ends trimmed, equals none of its
 *   row's labels read the same way → `error`, naming the id and the row's
 *   labels, each in double quotes, to quote one of exactly — or, for a row
 *   with no label, saying "the row has no label". So a label wrapped across
 *   body lines, holding a double space the body collapsed, or quoted with
 *   spaces inside its quote marks, still matches, while a piece of the
 *   human's words quoted straight after an id (`S4b-R36, "use your best
 *   judgement …"`) is an `error`: those words go elsewhere in the body.
 * - **Order** — the no-table `advisory` first, then each ruling quote's
 *   finding, where it draws one, in body order.
 * - Stated limits: every double-quoted run of a row's third cell counts as
 *   its label, so text quoted from another row's item cell — S3-R17's
 *   `(supersedes S3-R1's "AR-5 stays `ar-5`")` — passes under that row's id;
 *   a label holding `"` reads as two runs, so a body quoting it whole matches
 *   neither; whether the quoted ruling is the one the commit applies is the
 *   reviewers'.
 *
 * Every finding names the message file, with no line, and carries its fix.
 *
 * @typedef {import('./types.mjs').CommitMessage} CommitMessage
 * @typedef {import('./types.mjs').Finding} Finding
 * @typedef {import('./types.mjs').Severity} Severity
 *
 * @typedef {object} RulingRow
 * @property {string} id
 * @property {string[]} labels
 */

/**
 * @param {object} input
 * @param {CommitMessage['body']} input.body
 * @param {string | null} input.rulingTableText The ruling table's text,
 *   whole; `null` when no table is set.
 * @param {string} input.messageFile The path every finding names.
 * @returns {Finding[]} Each with the check `ruling-label`; empty when a table
 *   is set and every ruling quote is undated and matches a label.
 */
export default function checkRulingLabels(input) {
	const { body, rulingTableText, messageFile } = input;

	const labelsById =
		rulingTableText === null ? null : readRulingTable(rulingTableText);
	if (labelsById?.size === 0) {
		throw new Error('the ruling table holds no ruling row');
	}

	// Joined with single spaces, so a quote wrapped across body lines reads
	// as one run.
	const quotes = [...body.join(' ').matchAll(RULING_QUOTE)];

	const errors = quotes
		.map(([, id, date, run]) =>
			date === undefined
				? judgeQuote(id, run, labelsById)
				: refuseDatedQuote(id, labelsById),
		)
		.filter((message) => message !== null)
		.map((message) => createFinding(messageFile, 'error', message));

	if (labelsById === null) {
		return [
			createFinding(messageFile, 'advisory', NO_TABLE_MESSAGE),
			...errors,
		];
	}
	return errors;
}

const NO_TABLE_MESSAGE =
	'ruling labels not checked: GOVERNANCE_RULINGS_TABLE is unset';

// Split on every `|` not preceded by a backslash: `\|` stays inside its cell.
const UNESCAPED_PIPE = /(?<!\\)\|/;

const RULING_ID = /^S\d+[a-z]?-R\d+$/;

// A whole-word id; then, optionally, a `,` or whitespace and `(YYYY-MM-DD):`
// (the second capture, set only for a dated quote); then whitespace and a run
// between straight double quotes (the third capture).
const RULING_QUOTE =
	/\b(S\d+[a-z]?-R\d+)(?:,|(\s+\(\d{4}-\d{2}-\d{2}\):))?\s+"([^"]*)"/g;

const QUOTED_RUN = /"([^"]*)"/g;

/**
 * @param {string} tableText
 * @returns {Map<string, string[]>} Each ruling id's labels, every row sharing
 *   the id contributing its own.
 */
function readRulingTable(tableText) {
	/** @type {Map<string, string[]>} */
	const labelsById = new Map();

	for (const line of tableText.split('\n')) {
		const row = readRulingRow(line);
		if (row === null) continue;

		const known = labelsById.get(row.id) ?? [];
		labelsById.set(row.id, [...known, ...row.labels]);
	}
	return labelsById;
}

/**
 * @param {string} line
 * @returns {RulingRow | null} `null` when the line is no ruling row: it does
 *   not open with `|`, or its first cell, trimmed, is no ruling id.
 */
function readRulingRow(line) {
	const [lead, idCell, ...restCells] = line.split(UNESCAPED_PIPE);
	if (lead !== '' || idCell === undefined) return null;

	const id = idCell.trim();
	if (!RULING_ID.test(id)) return null;

	// The ruling cell is the one after the item cell; a row that stops before
	// it slices to no cell, so has no label.
	const labels = restCells.slice(1, 2).flatMap(readLabels);
	return { id, labels };
}

/**
 * @param {string} cell
 * @returns {string[]} Every double-quoted run in the cell, `\|` read as `|`.
 */
function readLabels(cell) {
	return [...cell.matchAll(QUOTED_RUN)].map(([, run]) =>
		run.replaceAll('\\|', '|'),
	);
}

/**
 * @param {string} id
 * @param {string} run The quoted run, without its quote marks.
 * @param {Map<string, string[]> | null} labelsById `null` when no table is
 *   set, so no quote is judged.
 * @returns {string | null} The error's message; `null` when the run is one of
 *   the labels, or no table is set.
 */
function judgeQuote(id, run, labelsById) {
	if (labelsById === null) return null;

	const labels = labelsById.get(id);
	if (labels === undefined) {
		return `${id} is not in the ruling table; quote an id the table holds, with its label`;
	}

	if (labels.length === 0) {
		return `${id} is quoted, but the row has no label, so no quote after the id can match; put those words elsewhere in the body`;
	}

	const quoted = normalizeWhitespace(run);
	if (labels.some((label) => normalizeWhitespace(label) === quoted)) {
		return null;
	}

	return `${id}'s quote is none of its labels; quote one of exactly: ${quoteAll(labels)}`;
}

/**
 * @param {string} id
 * @param {Map<string, string[]> | null} labelsById `null` when no table is
 *   set, so the message names no label.
 * @returns {string} The error's message: the dated form is refused whatever
 *   its run says.
 */
function refuseDatedQuote(id, labelsById) {
	const refusal = `${id}'s quote carries a date, a refused form; write it ${id} "<label>"`;
	if (labelsById === null) return refusal;

	const labels = labelsById.get(id);
	if (labels === undefined) {
		return `${refusal}; the ruling table has no ruling row for ${id}`;
	}

	if (labels.length === 0) {
		return `${refusal}; the row has no label, so put those words elsewhere in the body`;
	}

	return `${refusal}; quote one of exactly: ${quoteAll(labels)}`;
}

/**
 * @param {string[]} labels
 * @returns {string} Each label in its own double quotes, comma-separated.
 */
function quoteAll(labels) {
	return labels.map((label) => `"${label}"`).join(', ');
}

/**
 * @param {string} text
 * @returns {string} Every run of whitespace read as one space, both ends
 *   trimmed.
 */
function normalizeWhitespace(text) {
	return text.replace(/\s+/g, ' ').trim();
}

/**
 * @param {string} path
 * @param {Severity} severity
 * @param {string} message
 * @returns {Finding}
 */
function createFinding(path, severity, message) {
	return { path, line: null, check: 'ruling-label', severity, message };
}
