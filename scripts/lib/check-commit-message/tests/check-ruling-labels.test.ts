import { describe, expect, it } from 'vitest';
import checkRulingLabels from '../check-ruling-labels.mjs';

describe('checkRulingLabels', () => {
	describe('zero', () => {
		it('no table → exactly one finding', () => {
			expect(check([], null)).toHaveLength(1);
		});

		it('no table → the finding is an advisory', () => {
			expect(check([], null)[0]?.severity).toBe('advisory');
		});

		it('no table → the advisory names GOVERNANCE_RULINGS_TABLE', () => {
			expect(check([], null)[0]?.message).toContain('GOVERNANCE_RULINGS_TABLE');
		});

		it('no table → a misquoted label is not judged', () => {
			expect(
				severitiesOf(
					check(
						[
							'Rulings applied: S4b-R11, "Wave bar: Confirm (Recommended)" (2026-10-06), the',
							"ask being one-shot's bar at the function's own files: one-shot's HUMANS.md mark",
							'drops, and fanout\'s "the brief carrying the trial quality bar" with it, a',
							"reading — only the bar's content was new.",
						],
						null,
					),
				),
			).toEqual(['advisory']);
		});

		it('a body quoting no ruling → no findings', () => {
			expect(check(['what and why'], table(R11))).toEqual([]);
		});
	});

	describe('one', () => {
		it('an id and its label, exactly → no findings', () => {
			expect(
				check(
					['Rulings: S4b-R46 "Rulings line checked, rest not (Recommended)".'],
					table(R46),
				),
			).toEqual([]);
		});

		it("0d41556a's rulings line — the item folded into the label → one error", () => {
			expect(
				severitiesOf(
					check(
						[
							'Rulings applied: S4b-R11, "Wave bar: Confirm (Recommended)" (2026-10-06), the',
							"ask being one-shot's bar at the function's own files: one-shot's HUMANS.md mark",
							'drops, and fanout\'s "the brief carrying the trial quality bar" with it, a',
							"reading — only the bar's content was new.",
						],
						table(R11),
					),
				),
			).toEqual(['error']);
		});

		it('a misquote error names the id', () => {
			expect(
				check(
					[
						'Rulings applied: S4b-R11, "Wave bar: Confirm (Recommended)" (2026-10-06), the',
						"ask being one-shot's bar at the function's own files: one-shot's HUMANS.md mark",
						'drops, and fanout\'s "the brief carrying the trial quality bar" with it, a',
						"reading — only the bar's content was new.",
					],
					table(R11),
				)[0]?.message,
			).toContain('S4b-R11');
		});

		it("a misquote error names the row's label, in double quotes", () => {
			expect(
				check(
					[
						'Rulings applied: S4b-R11, "Wave bar: Confirm (Recommended)" (2026-10-06), the',
						"ask being one-shot's bar at the function's own files: one-shot's HUMANS.md mark",
						'drops, and fanout\'s "the brief carrying the trial quality bar" with it, a',
						"reading — only the bar's content was new.",
					],
					table(R11),
				)[0]?.message,
			).toContain('"Confirm (Recommended)"');
		});

		it('a finding names the message file and the check, with no line', () => {
			expect(
				check(
					[
						'Rulings applied: S4b-R11, "Wave bar: Confirm (Recommended)" (2026-10-06), the',
						"ask being one-shot's bar at the function's own files: one-shot's HUMANS.md mark",
						'drops, and fanout\'s "the brief carrying the trial quality bar" with it, a',
						"reading — only the bar's content was new.",
					],
					table(R11),
				)[0],
			).toMatchObject({
				path: MESSAGE_FILE,
				line: null,
				check: 'ruling-label',
			});
		});
	});

	describe('many', () => {
		it("71761f8b's whole rulings line, every label matched, one wrapped → no findings", () => {
			expect(
				check(
					[
						'Rulings: S4b-R45 "One reviewer, both lenses (Recommended)", S4b-R46 "Rulings',
						'line checked, rest not (Recommended)", S4b-R47 "Amend now, automate next, then',
						'G1 (Recommended)", S4b-R43 "Yes, add them (Recommended)" (the human,',
						'2026-10-07).',
					],
					table(R43, R45, R46, R47),
				),
			).toEqual([]);
		});

		it.skip("54a71e83's rulings paragraph → one error, S4b-R36's dated quote", () => {
			expect(
				severitiesOf(
					check(
						[
							'Rulings: S4b-R18, "AGENTS.md now, rest on touch (Recommended)" (2026-10-06),',
							'with the reading the human confirmed: "rest on touch" covers every governance',
							'document but HUMANS.md, whole file. It lives in DEV.md § Ruling provenance.',
							'S4b-R36 (2026-10-07): "use your best judgement thinking about my goals for this',
							'workstream".',
						],
						table(R18, R36),
					),
				),
			).toEqual(['error']);
		});

		it("54a71e83's error names S4b-R36", () => {
			expect(
				check(
					[
						'Rulings: S4b-R18, "AGENTS.md now, rest on touch (Recommended)" (2026-10-06),',
						'with the reading the human confirmed: "rest on touch" covers every governance',
						'document but HUMANS.md, whole file. It lives in DEV.md § Ruling provenance.',
						'S4b-R36 (2026-10-07): "use your best judgement thinking about my goals for this',
						'workstream".',
					],
					table(R18, R36),
				)[0]?.message,
			).toContain('S4b-R36');
		});

		it('two misquotes → two errors', () => {
			expect(
				check(['S4b-R99 "x", S4b-R11 "Wave bar".'], table(R11, R46)),
			).toHaveLength(2);
		});

		it('findings follow body order', () => {
			expect(
				check(['S4b-R99 "x", S4b-R11 "Wave bar".'], table(R11, R46))[0]
					?.message,
			).toContain('S4b-R99');
		});

		it('a cell with several labels — the second one matches', () => {
			expect(
				check(['S3-R17 "Three focused models (Recommended)"'], table(R17)),
			).toEqual([]);
		});

		it('a cell with several labels — a later one, with backticks, matches', () => {
			expect(check(['S3-R17 "Registered `reviewer`"'], table(R17))).toEqual([]);
		});

		it('a cell with several labels — text joining two of them matches none', () => {
			expect(
				severitiesOf(
					check(
						[
							'S3-R17 "Three focused models (Recommended); Registered `reviewer`"',
						],
						table(R17),
					),
				),
			).toEqual(['error']);
		});

		it("the stated limit — text quoted from another row's item cell passes under that row's id", () => {
			expect(check(['S3-R17 "AR-5 stays `ar-5`"'], table(R17))).toEqual([]);
		});

		it("two rows sharing an id — the second row's label matches", () => {
			expect(
				check(['S4b-R11 "Hold (Recommended)"'], table(R11, DUPLICATE_R11)),
			).toEqual([]);
		});

		it("two rows sharing an id — the first row's label still matches", () => {
			expect(
				check(['S4b-R11 "Confirm (Recommended)"'], table(R11, DUPLICATE_R11)),
			).toEqual([]);
		});

		it("a misquote error keeps a row's several labels apart, each in its own quote marks", () => {
			expect(
				check(['S3-R17 "Three focused models"'], table(R17))[0]?.message,
			).not.toContain('""');
		});
	});

	describe('boundaries — body forms', () => {
		it('the comma form, matched → no findings', () => {
			expect(
				check(
					[
						'Rulings: S4b-R18, "AGENTS.md now, rest on touch (Recommended)" (2026-10-06),',
					],
					table(R18),
				),
			).toEqual([]);
		});

		it('the comma form, misquoted → one error', () => {
			expect(
				severitiesOf(
					check(['Rulings: S4b-R46, "Rulings line checked".'], table(R46)),
				),
			).toEqual(['error']);
		});

		it.skip("the date form, matched across three lines → one error, the dated quote's", () => {
			expect(
				severitiesOf(
					check(
						[
							'Rulings: S4b-R36 (2026-10-07): "I will be awfk, use your best judgement thinking',
							"about my goals for this workstream. you shouldn't stop to ask me questoins",
							'unless it\'s breaking".',
						],
						table(R36),
					),
				),
			).toEqual(['error']);
		});

		it('a label holding a double space, matched by a body that wrapped it → no findings', () => {
			expect(
				check(
					[
						'Rulings: S4b-R40 "stryker on browser. we\'ll test this in the',
						'trial run and adjust governance if necessary" (2026-10-07).',
					],
					table(R40),
				),
			).toEqual([]);
		});

		it('an indented continuation line still matches', () => {
			expect(
				check(
					['S4b-R46 "Rulings line checked,', '    rest not (Recommended)"'],
					table(R46),
				),
			).toEqual([]);
		});

		it('spaces inside the quote marks still match', () => {
			expect(check(['S4b-R11 " Confirm (Recommended) "'], table(R11))).toEqual(
				[],
			);
		});

		it('a run whose spaces fall elsewhere than in the label → one error', () => {
			expect(
				severitiesOf(check(['S4b-R11 "Confirm(Recommended)"'], table(R11))),
			).toEqual(['error']);
		});

		it('an id ending a line, its quote on an indented next line, is judged', () => {
			expect(
				severitiesOf(check(['S4b-R11', '    "Wave bar"'], table(R11))),
			).toEqual(['error']);
		});

		it('an id in parentheses before a colon is not judged', () => {
			expect(
				check(['Readings (S3-R18): "a reading of my own"'], table(R18_S3)),
			).toEqual([]);
		});

		it('an id followed by a colon with no date is not judged', () => {
			expect(check(['S4b-R46: "Rulings line checked"'], table(R46))).toEqual(
				[],
			);
		});

		it('a run in curly quotes is not judged', () => {
			expect(check(['S4b-R46 “Rulings line checked”'], table(R46))).toEqual([]);
		});

		it('a bare id in parentheses is not judged', () => {
			expect(
				check(['the indented line (S4b-R35) closes later'], table(R11)),
			).toEqual([]);
		});

		it('a range is not judged, even before a quote', () => {
			expect(
				check(
					['S4b-R28–R31 "One fix round, all points (Recommended)"'],
					table(R11),
				),
			).toEqual([]);
		});

		it('a bare id in prose is not judged', () => {
			expect(check(['a reading of S4b-R46, marked'], table(R11))).toEqual([]);
		});

		it('a bare R1 before a quote is no id, so is not judged', () => {
			expect(check(['R1 "Branch"'], table(R11, BARE_R1))).toEqual([]);
		});
	});

	describe('boundaries — table forms', () => {
		it('a \\| in the item cell does not end it — the ruling cell still matches', () => {
			expect(
				check(['S1-R25 "Raise floor to 22.18 (Recommended)"'], table(R25)),
			).toEqual([]);
		});

		it('a label holding \\| is matched by a body holding |', () => {
			expect(
				check(
					[
						"S4a-R13 \"see study-lenses/languages/scm/lib/reading|skimming/. the previous trial concept was for macro expansions on reading, I'm proposing we shift to expandsions skimming. there's also a start on lenses for skimming that can be used as inspiration/startingpoints for this new lens. it's a bigger scope on the surface but I think the logic is lighter and the data structure simpler so the acutabl build can be simpelr than the previous trial?\"",
					],
					table(R13),
				),
			).toEqual([]);
		});

		it('a label holding \\| is not matched by a body holding \\|', () => {
			expect(
				severitiesOf(
					check(
						[
							"S4a-R13 \"see study-lenses/languages/scm/lib/reading\\|skimming/. the previous trial concept was for macro expansions on reading, I'm proposing we shift to expandsions skimming. there's also a start on lenses for skimming that can be used as inspiration/startingpoints for this new lens. it's a bigger scope on the surface but I think the logic is lighter and the data structure simpler so the acutabl build can be simpelr than the previous trial?\"",
						],
						table(R13),
					),
				),
			).toEqual(['error']);
		});

		it('a quote in the item cell is not a label', () => {
			expect(
				severitiesOf(check(['S3-R2 "every gap closed by a test"'], table(R2))),
			).toEqual(['error']);
		});

		it("the ruling cell's label beside an item-cell quote matches", () => {
			expect(check(['S3-R2 "Confirm both"'], table(R2))).toEqual([]);
		});

		it('a row with no quoted label matches no quote', () => {
			expect(severitiesOf(check(['S4a-R8 "none named"'], table(R8)))).toEqual([
				'error',
			]);
		});

		it('a row with no quoted label → the error says the row has none', () => {
			expect(check(['S4a-R8 "none named"'], table(R8))[0]?.message).toContain(
				'the row has no label',
			);
		});

		it('a row with no quoted label is still a ruling row', () => {
			expect(check(['what and why'], table(R8))).toEqual([]);
		});

		it('an id with a two-digit session is judged — misquoted → one error', () => {
			expect(
				severitiesOf(check(['S12-R1 "Hold"'], table(TWO_DIGIT_SESSION))),
			).toEqual(['error']);
		});

		it('a line opening with text before an id cell is no ruling row', () => {
			expect(() => check([], table(TEXT_BEFORE_ID_CELL))).toThrow(
				/no ruling row/,
			);
		});

		it('a first cell holding text before an id is no ruling row', () => {
			expect(() => check([], table(TEXT_BEFORE_ID))).toThrow(/no ruling row/);
		});

		it('a first cell holding text after an id is no ruling row', () => {
			expect(() => check([], table(TEXT_AFTER_ID))).toThrow(/no ruling row/);
		});

		it('an id the table lacks → one error', () => {
			expect(severitiesOf(check(['S4b-R99 "x"'], table(R11)))).toEqual([
				'error',
			]);
		});

		it('an unknown-id error names the id', () => {
			expect(check(['S4b-R99 "x"'], table(R11))[0]?.message).toContain(
				'S4b-R99',
			);
		});
	});

	describe('dated quotes', () => {
		it.skip("no table → the advisory, then the dated quote's error", () => {
			expect(severitiesOf(check([DATED_R11], null))).toEqual([
				'advisory',
				'error',
			]);
		});

		it.skip('no table → the dated error names the id and the form to write', () => {
			expect(check([DATED_R11], null)[1]?.message).toMatch(opening('S4b-R11'));
		});

		it.skip('a dated quote whose run matches a label → one error', () => {
			expect(severitiesOf(check([DATED_R11], table(R11)))).toEqual(['error']);
		});

		it.skip("a dated quote whose run matches a label → its error names the row's label", () => {
			const message = check([DATED_R11], table(R11))[0]?.message;
			expect(message).toMatch(opening('S4b-R11'));
			expect(message).toContain('"Confirm (Recommended)"');
		});

		it.skip('a dated quote whose run matches no label → one error, not two', () => {
			const findings = check(['S4b-R11 (2026-10-05): "Wave bar"'], table(R11));
			expect(severitiesOf(findings)).toEqual(['error']);
			expect(findings[0]?.message).toMatch(opening('S4b-R11'));
		});

		it.skip('a dated quote of an id the table lacks → one error saying so', () => {
			const findings = check(
				['S4b-R99 (2026-10-05): "Confirm (Recommended)"'],
				table(R11),
			);
			expect(severitiesOf(findings)).toEqual(['error']);
			expect(findings[0]?.message).toMatch(opening('S4b-R99'));
			expect(findings[0]?.message).toContain('no ruling row');
		});

		it.skip('a dated quote of a row with no label → one error saying the row has none', () => {
			const findings = check(['S4a-R8 (2026-10-04): "trace"'], table(R8));
			expect(severitiesOf(findings)).toEqual(['error']);
			expect(findings[0]?.message).toMatch(opening('S4a-R8'));
			expect(findings[0]?.message).toContain('the row has no label');
		});

		it.skip('findings follow body order, a dated quote before an undated one', () => {
			const findings = check(
				['S4b-R11 (2026-10-05): "Confirm (Recommended)", S4b-R99 "x".'],
				table(R11),
			);
			expect(findings.map((finding) => finding.message.slice(0, 7))).toEqual([
				'S4b-R11',
				'S4b-R99',
			]);
		});

		it.skip('findings follow body order, an undated quote before a dated one', () => {
			const findings = check(
				['S4b-R99 "x", S4b-R11 (2026-10-05): "Confirm (Recommended)".'],
				table(R11),
			);
			expect(findings.map((finding) => finding.message.slice(0, 7))).toEqual([
				'S4b-R99',
				'S4b-R11',
			]);
		});

		it.skip('a dated quote wrapped, its date on an indented next line → one error', () => {
			expect(
				severitiesOf(
					check(
						['Rulings: S4b-R11', '    (2026-10-05): "Confirm (Recommended)"'],
						table(R11),
					),
				),
			).toEqual(['error']);
		});

		it.skip('a dated quote whose date follows a tab-indented line break → one error', () => {
			expect(
				severitiesOf(
					check(
						['S4b-R11', '\t(2026-10-05): "Confirm (Recommended)"'],
						table(R11),
					),
				),
			).toEqual(['error']);
		});

		it.skip('a date with no colon after it is not judged', () => {
			expect(check(['S4b-R11 (2026-10-05) "Wave bar"'], table(R11))).toEqual(
				[],
			);
		});

		it.skip('a date with a space before its colon is not judged', () => {
			expect(check(['S4b-R11 (2026-10-05) : "Wave bar"'], table(R11))).toEqual(
				[],
			);
		});

		it.skip('a date after a comma is not judged', () => {
			expect(check(['S4b-R11, (2026-10-05): "Wave bar"'], table(R11))).toEqual(
				[],
			);
		});

		it.skip('a date after the run is no part of the quote', () => {
			expect(
				check(['S4b-R11 "Confirm (Recommended)" (2026-10-05).'], table(R11)),
			).toEqual([]);
		});

		it.skip('a dated finding names the message file and the check, with no line', () => {
			expect(check([DATED_R11], null)[1]).toMatchObject({
				path: MESSAGE_FILE,
				line: null,
				check: 'ruling-label',
				severity: 'error',
			});
		});
	});

	describe('exceptions', () => {
		it('a table text with only a bare R1 row throws', () => {
			expect(() => check([], table(BARE_R1))).toThrow(/no ruling row/);
		});

		it('an empty table text throws', () => {
			expect(() => check([], '')).toThrow(/no ruling row/);
		});

		it.skip('an empty table text throws, a dated quote in the body or not', () => {
			expect(() => check([DATED_R11], '')).toThrow(/no ruling row/);
		});
	});
});

function check(body: string[], rulingTableText: string | null) {
	return checkRulingLabels({
		body,
		rulingTableText,
		messageFile: MESSAGE_FILE,
	});
}

// The dated error's opening, `<id>` filled and `"<label>"` written as is.
function opening(id: string): RegExp {
	return new RegExp(
		`^${id}'s quote carries a date, a refused form; write it ${id} "<label>"`,
	);
}

function severitiesOf(findings: { severity: string }[]): string[] {
	return findings.map((finding) => finding.severity);
}

function table(...rows: string[]): string {
	return ['| # | Item | Ruling |', '| --- | --- | --- |', ...rows, ''].join(
		'\n',
	);
}

const MESSAGE_FILE = '.git/COMMIT_EDITMSG';
const DATED_R11 = 'Rulings: S4b-R11 (2026-10-05): "Confirm (Recommended)".';

const R11 =
	'| S4b-R11 | Wave bar | "Confirm (Recommended)" (answered 2026-10-05 local) |';
const R46 =
	'| S4b-R46 | Body review | "Rulings line checked, rest not (Recommended)" — no reviewer reads the body; a hook (with the automation) checks each quoted ruling label against the design table; bodies capped at 250 words |';
const R45 =
	'| S4b-R45 | Gov security | "One reviewer, both lenses (Recommended)" — a governance-doc commit gets one fresh reviewer running checklist 6 with a security item; the per-commit pass fires on trigger paths only; the session and pre-push security reviews still run |';
const R47 =
	'| S4b-R47 | Sequence | "Amend now, automate next, then G1 (Recommended)" — now: one process-amendment docs commit (bodies capped, round history out; bounded review rounds; the trigger on trigger paths; one reviewer per governance commit) with the surviving-file fixes folded in, the closing record and the handoff; next: the sweep automated (delta Phase 0 + fan-out); then G1 rewriting AGENTS.md from scratch with G0 folded in, and DEV.md straight to a stub — replace, not coexist — the amendment\'s content is the "Where I agree" list of the message the question followed, which the choice accepted: bodies capped at 250 words, with drops, readings and round history out of the body; rounds bounded, a point taken only where it changes what an agent does or corrects a fact an agent or the human relies on, and a re-verify raising only MINOR points after one fix round ending the review; replace, not coexist; the sweep automated |';
const R43 =
	'| S4b-R43 | Path-B gate, the sketch | "Yes, add them (Recommended)" — path B\'s step 6 also names a structural constraint and an out-of-scope line of the DOCS sketch among the contract changes that fire the human gate (the session security review\'s range-2 concern 1) |';
const R36 =
	"| S4b-R36 | Working while the human is away (S4b-1b, 2026-10-07, typed mid-turn) | \"I will be awfk, use your best judgement thinking about my goals for this workstream.  you shouldn't stop to ask me questoins unless it's breaking\" — judgement replaces asks; what only the human can do (the `git rm`s at P1 and G1, reading G1's draft, S4b-R6) waits for the human |";
const R40 =
	'| S4b-R40 | Step 8 | "stryker on browser.  we\'ll test this in the trial run and adjust governance if necessary" — at `tests: full`, a function with a browser-only branch (a v8 pair, S4b-R37) has Stryker run against its browser test too, reversing "Point Stryker at unit" for those files; unmeasured here, the trial run measures it and the governance follows |';
const R18 =
	'| S4b-R18 | S4a-R5 | "AGENTS.md now, rest on touch (Recommended)" |';
const R17 =
	'| S3-R17 | Level names; threat model shape; who runs the end full review | "Keep the names, \'full\' = trace" (default `security: trace`); "Three focused models (Recommended)"; "Registered `reviewer`" (supersedes S3-R1\'s "AR-5 stays `ar-5`" for S3) |';
const R18_S3 =
	"| S3-R18 | How much to ask (2026-10-03, mid-C5) | \"stop asking me about every edit, it's slowing us down because I'm not available.  go through it all with your best judgement and we can reassess after the trial and it's data\" — value passes, fix-round choices and reviewer PAUSEs are resolved by the agent's judgement and listed in each commit body; nothing is asked unless it is irreversible or outside S3's scope |";
const R2 =
	'| S3-R2 | S2-R21\'s carve-outs (equivalent mutants, 🔍 build diffs exempt from "every gap closed by a test") | "Confirm both" |';
const R13 =
	"| S4a-R13 | (2026-10-04, after 36d30358) The trial unit: expand skimmed trees | \"see study-lenses/languages/scm/lib/reading\\|skimming/. the previous trial concept was for macro expansions on reading, I'm proposing we shift to expandsions skimming. there's also a start on lenses for skimming that can be used as inspiration/startingpoints for this new lens. it's a bigger scope on the surface but I think the logic is lighter and the data structure simpler so the acutabl build can be simpelr than the previous trial?\" |";
const R25 =
	'| S1-R25 | Node floor (engine-strict also enforces dependencies\' engines; 15 Babel 8 packages need `^22.18.0 \\|\\| >=24.11.0`) | "Raise floor to 22.18 (Recommended)" | live — `engines.node` states the full range `^22.18.0 \\|\\| >=24.11.0` (AR-5 concern 3) |';
const R8 =
	"| S4a-R8 | Security level | none named (asked in plain chat) → `trace`, the dial's default |";
const BARE_R1 = '| R1 | Branch | "Worktree" | live — see § Order |';
const DUPLICATE_R11 =
	'| S4b-R11 | Wave bar (asked again) | "Hold (Recommended)" |';
const TWO_DIGIT_SESSION = '| S12-R1 | Wave bar | "Confirm (Recommended)" |';
const TEXT_BEFORE_ID_CELL =
	'x | S4b-R11 | Wave bar | "Confirm (Recommended)" |';
const TEXT_BEFORE_ID = '| see S4b-R11 | Wave bar | "Confirm (Recommended)" |';
const TEXT_AFTER_ID =
	'| S4b-R11 (asked again) | Wave bar | "Confirm (Recommended)" |';
