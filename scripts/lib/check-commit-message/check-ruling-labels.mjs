/**
 * The ruling-label check (scripts/README.md § Commit-message checker): each
 * ruling the body quotes is held against the ruling table, so a label that
 * was paraphrased, or quoted under the wrong id, blocks the commit.
 *
 * - **No table** — `rulingTableText` is `null` (the entry read
 *   `GOVERNANCE_RULINGS_TABLE` as unset, an empty value included): one
 *   `advisory` finding, "ruling labels not checked: GOVERNANCE_RULINGS_TABLE
 *   is unset", and nothing else is judged.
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
 *   `,` or a space, a parenthesised date `(YYYY-MM-DD)` and a `:`; then
 *   whitespace; then a run between two straight double quotes (`"`) —
 *   `S4b-R46 "…"`, `S4b-R46, "…"`, `S4b-R36 (2026-10-07): "…"`. Not ruling
 *   quotes, so not judged: an id in parentheses (`Readings (S3-R18): "…"`,
 *   `(S4b-R35)`); an id followed by a colon with no date (`S4b-R46: "…"`); a
 *   run in curly quotes; an id in a list or a range (`S4b-R28–R31`) or in
 *   prose, with no run after it.
 * - **Judged** — each ruling quote, in body order: an id the table has no
 *   ruling row for → `error`, naming the id; a run that, every run of
 *   whitespace read as one space and both ends trimmed, equals none of its
 *   row's labels read the same way → `error`, naming the id and the row's
 *   labels, each in double quotes, to quote one of exactly — or, for a row
 *   with no label, saying "the row has no label". So a label wrapped across
 *   body lines, holding a double space the body collapsed, or quoted with
 *   spaces inside its quote marks, still matches, while a piece of the
 *   human's words quoted straight after an id (`S4b-R36 (2026-10-07): "use
 *   your best judgement …"`) is an `error`: those words go elsewhere in the
 *   body.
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
 */

/**
 * @param {object} _input
 * @param {CommitMessage['body']} _input.body
 * @param {string | null} _input.rulingTableText The ruling table's text,
 *   whole; `null` when no table is set.
 * @param {string} _input.messageFile The path every finding names.
 * @returns {Finding[]} Each with the check `ruling-label`; empty when every
 *   ruling quote matches.
 */
export default function checkRulingLabels(_input) {
	throw new Error('checkRulingLabels: not implemented');
}
