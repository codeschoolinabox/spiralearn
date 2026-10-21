import { describe, expect, it } from 'vitest';
import readSecurityLines from '../read-security-lines.mjs';

describe('readSecurityLines', () => {
	describe('zero', () => {
		it('an empty body → no lines', () => {
			expect(readSecurityLines([])).toEqual([]);
		});

		it('a body with no security line → no lines', () => {
			expect(
				readSecurityLines([
					'what changed.',
					'',
					'checklist 4, fresh: PROCEED 90%',
				]),
			).toEqual([]);
		});
	});

	describe('one', () => {
		it("a commit's own pass line → kind pass, its level, verdict and text", () => {
			expect(
				readSecurityLines(['security diff (staged), fresh: PROCEED 90%']),
			).toEqual([
				{
					kind: 'pass',
					level: 'diff',
					names: [],
					namesRange: false,
					lastVerdict: 'PROCEED',
					text: 'security diff (staged), fresh: PROCEED 90%',
				},
			]);
		});

		it('a pass line without ", fresh" → kind pass', () => {
			expect(
				readSecurityLines(['security trace (staged): CONSIDER 80%'])[0].kind,
			).toBe('pass');
		});

		it('a line naming SHAs one by one → kind names, its names lower-cased', () => {
			expect(
				readSecurityLines([
					'security trace, session, 329082ED 07394dde: CONSIDER 85%',
				])[0],
			).toMatchObject({
				kind: 'names',
				level: 'trace',
				names: ['329082ed', '07394dde'],
				namesRange: false,
				lastVerdict: 'CONSIDER',
			});
		});

		it('a line naming a range → namesRange', () => {
			expect(
				readSecurityLines(['security diff, 1a2b3c4..5d6e7f8: PROCEED 90%'])[0]
					.namesRange,
			).toBe(true);
		});

		it('a range written with three dots → namesRange', () => {
			expect(
				readSecurityLines(['security diff, 1a2b3c4...5d6e7f8: PROCEED 90%'])[0]
					.namesRange,
			).toBe(true);
		});

		it.each([
			['to HEAD', 'security diff, 1a2b3c4..HEAD: PROCEED 90%'],
			['from a parent', 'security diff, 1a2b3c4^..5d6e7f8: PROCEED 90%'],
			['from an ancestor', 'security diff, 1a2b3c4~2..5d6e7f8: PROCEED 90%'],
			['open-ended', 'security diff, 29048d3d..: PROCEED 90%'],
			['from HEAD', 'security diff, HEAD..1a2b3c4: PROCEED 90%'],
		])('a range %s → namesRange', (_name, line) => {
			expect(readSecurityLines([line])[0].namesRange).toBe(true);
		});

		it.each([
			['a parent', 'security diff, 29048d3d^..: PROCEED 90%'],
			['an ancestor', 'security diff, 29048d3d~2..: PROCEED 90%'],
		])('an open-ended range from %s → namesRange', (_name, line) => {
			expect(readSecurityLines([line])[0].namesRange).toBe(true);
		});

		it.each([
			[
				'dots with no hex name near them',
				'security diff, HEAD..HEAD~2: PROCEED 90%',
			],
			[
				'spaces around the dots',
				'security diff, 1a2b3c4 .. 5d6e7f8: PROCEED 90%',
			],
			[
				'dots after a word that is no name',
				'security diff, fixed..: PROCEED 90%',
			],
		])('%s → no range: the dots must touch a name', (_name, line) => {
			expect(readSecurityLines([line])[0].namesRange).toBe(false);
		});

		it('names one by one with no dots → no range', () => {
			expect(
				readSecurityLines(['security diff, 1a2b3c4 5d6e7f8. Fixed.'])[0]
					.namesRange,
			).toBe(false);
		});

		it('a line with no verdict → lastVerdict null', () => {
			expect(
				readSecurityLines(['security trace, 1a2b3c4 still running'])[0]
					.lastVerdict,
			).toBeNull();
		});
	});

	describe('kinds', () => {
		it('security trace: with no (staged) → other', () => {
			expect(readSecurityLines(['security trace: PROCEED 93%'])[0].kind).toBe(
				'other',
			);
		});

		it('a (staged) line naming a SHA → other', () => {
			expect(
				readSecurityLines(['security diff (staged), 71761f8b: PROCEED 90%'])[0]
					.kind,
			).toBe('other');
		});

		it('a (staged) line with other text before its colon → other', () => {
			expect(
				readSecurityLines([
					'security diff (staged), first instance: PROCEED 90%',
				])[0].kind,
			).toBe('other');
		});

		it('a (staged) line whose SHA sits only on a later line of its extent → pass: the hook reads one line', () => {
			expect(
				readSecurityLines([
					'security diff (staged): CONSIDER 70%: fixed in',
					'71761f8b → PROCEED 90%',
				])[0].kind,
			).toBe('pass');
		});

		it('an indented pass line → pass', () => {
			expect(
				readSecurityLines(['  security diff (staged): PROCEED 90%'])[0].kind,
			).toBe('pass');
		});

		it('a (staged) line naming a SHA in upper case → other', () => {
			expect(
				readSecurityLines(['security diff (staged): PROCEED 90% (71761F8B)'])[0]
					.kind,
			).toBe('other');
		});

		it('a pass line holding a lone hex character and a seven-letter non-hex word → pass', () => {
			expect(
				readSecurityLines(['security diff (staged): PROCEED 90% a wrongly'])[0]
					.kind,
			).toBe('pass');
		});

		it('a names line that holds a pass line later on it → names', () => {
			expect(
				readSecurityLines([
					'security diff, then security trace (staged): PROCEED 90%',
				])[0].kind,
			).toBe('names');
		});

		it('a colon form that mentions a names line later on it → other', () => {
			expect(
				readSecurityLines([
					'security trace: PROCEED 93%, security diff, 1a2b3c4',
				])[0].kind,
			).toBe('other');
		});

		it('an indented names line → names', () => {
			expect(
				readSecurityLines(['  security diff, 1a2b3c4: PROCEED 90%'])[0].kind,
			).toBe('names');
		});

		it('"security diffé" — a non-ASCII letter after the level word — is kind other', () => {
			expect(
				readSecurityLines(['security diffé, 1a2b3c4: PROCEED 90%'])[0].kind,
			).toBe('other');
		});

		it('a tab-indented pass line → pass', () => {
			expect(
				readSecurityLines(['\tsecurity diff (staged): PROCEED 90%'])[0].kind,
			).toBe('pass');
		});

		it('security tracer → no line', () => {
			expect(
				readSecurityLines(['security tracer, 1a2b3c4: PROCEED 90%']),
			).toEqual([]);
		});

		it('a mention mid-line → no line', () => {
			expect(
				readSecurityLines(['the security diff (staged) pass: PROCEED 90%']),
			).toEqual([]);
		});
	});

	describe('the extent and its last verdict', () => {
		it("969324e8's pass line, wrapped over four lines → its last verdict, PROCEED", () => {
			expect(
				readSecurityLines([
					'security diff (staged): CONSIDER 70%: 5 IMPORTANT + 5 MINOR, 9 fixed, 1',
					'declined: a REROLL line that only narrows the reset → PAUSE 60%: 1 blocker (the',
					'same sentence) + 3 minor, all fixed → PROCEED 90%: 1 body claim, fixed →',
					'PROCEED 94%: none. Both PAUSEs fell on text the first fix round added, so',
					'withdrawing it cleared them; no ruling was needed.',
				])[0].lastVerdict,
			).toBe('PROCEED');
		});

		it('a PAUSE wrapped to the next line → the last verdict', () => {
			expect(
				readSecurityLines([
					'security trace (staged): CONSIDER 80% → fixed →',
					'PAUSE 60%: the human decides',
				])[0].lastVerdict,
			).toBe('PAUSE');
		});

		it('a verdict split across two lines → read from the joined extent', () => {
			expect(
				readSecurityLines([
					'security diff, 1a2b3c4: CONSIDER 80% → PAUSE',
					'75%',
				])[0].lastVerdict,
			).toBe('PAUSE');
		});

		it('names wrapped to a later line of the extent → read', () => {
			expect(
				readSecurityLines([
					'security diff, session, 1a2b3c4 2b3c4d5',
					'3c4d5e6: PROCEED 88%',
				])[0].names,
			).toEqual(['1a2b3c4', '2b3c4d5', '3c4d5e6']);
		});

		it("9d09cc20's shape: session lines, then full review lines → each line its own verdict", () => {
			expect(
				readSecurityLines([
					'security diff, session, 329082ed 07394dde: CONSIDER 85%',
					'security diff, session, e656e492 0d41556a: CONSIDER 82%',
					'full review, 329082ed 07394dde: PAUSE 70%',
					'checklist 6, fresh: PROCEED 88%',
				]).map((securityLine) => securityLine.lastVerdict),
			).toEqual(['CONSIDER', 'CONSIDER']);
		});

		it.each([
			['a blank line', ''],
			['a whitespace-only line', '   '],
			['a settings line', 'work: software · twin-doc: none · prospective'],
			['a full review line', 'full review, 1a2b3c4: PAUSE 70%'],
			['a checklist line', 'checklist 4, fresh: PAUSE 70%'],
			["a checklist's prose", "checklist 2's items: PAUSE 70%"],
			['a re-verify line', 're-verify of checklist 8, fresh: PAUSE 70%'],
			['an AR line', 'AR-4: PAUSE 70%'],
			['a lower-case ar line', 'ar-5 PAUSE 70%'],
			['a design challenge line', 'design challenge, fresh: PAUSE 70%'],
			['an architectural sketch line', 'architectural sketch: PAUSE 70%'],
			['a test strategy line', 'Test strategy: PAUSE 70%'],
			[
				'an implementation audit line',
				'implementation audit, fresh: PAUSE 70%',
			],
			['another security line', 'security trace (staged): PAUSE 70%'],
		])(
			"%s ends the extent: a PAUSE on it or after it is not the line's",
			(_name, next) => {
				expect(
					readSecurityLines([
						'security diff, 1a2b3c4: PROCEED 90%',
						next,
						'PAUSE 70%',
					])[0].lastVerdict,
				).toBe('PROCEED');
			},
		);

		it.each([
			['full review', '  full review, 1a2b3c4: PAUSE 70%'],
			['AR-', '  AR-4: PAUSE 70%'],
		])(
			'an indented %s line ends the extent: its first non-blank text opens it',
			(_name, next) => {
				expect(
					readSecurityLines([
						'security diff, 1a2b3c4: PROCEED 90%',
						next,
						'PAUSE 70%',
					])[0].lastVerdict,
				).toBe('PROCEED');
			},
		);

		it.each([
			['full review', 'see the full review: PAUSE 60%'],
			['AR-', 'noted ar-5 PAUSE 60%'],
		])('a %s mid-line mention stays in the extent', (_name, next) => {
			expect(
				readSecurityLines(['security diff, 1a2b3c4: PROCEED 90%', next])[0]
					.lastVerdict,
			).toBe('PAUSE');
		});

		it.each([
			['Work:', 'Work: software PAUSE 70%'],
			['Security trace', 'Security trace (staged): PAUSE 70%'],
			['Full review', 'Full review, 1a2b3c4: PAUSE 70%'],
			['Re-verify of', 'Re-verify of checklist 8, fresh: PAUSE 70%'],
		])('"%s" in another case stays in the extent', (_name, next) => {
			expect(
				readSecurityLines(['security diff, 1a2b3c4: PROCEED 90%', next])[0]
					.lastVerdict,
			).toBe('PAUSE');
		});

		it('a verdict split across lines padded with spaces → each line trimmed, read', () => {
			expect(
				readSecurityLines([
					'security diff, 1a2b3c4: CONSIDER 80% → PAUSE   ',
					'   75%',
				])[0].lastVerdict,
			).toBe('PAUSE');
		});

		it.each([
			['work', 'worked on it: PAUSE 70%'],
			['full', 'fully reviewed: PAUSE 70%'],
			['re-verify', 're-verifying once: PAUSE 70%'],
			['security tracer', 'security tracer, again: PAUSE 70%'],
			['checklist 0', 'checklist 0 PAUSE 70%'],
		])(
			'a line opening "%s" is no review name: it stays in the extent',
			(_name, next) => {
				expect(
					readSecurityLines(['security diff, 1a2b3c4: PROCEED 90%', next])[0]
						.lastVerdict,
				).toBe('PAUSE');
			},
		);

		it('a verdict word glued to a longer word is not a verdict', () => {
			expect(
				readSecurityLines(['security diff, 1a2b3c4: PROCEED 90% xPAUSE 60%'])[0]
					.lastVerdict,
			).toBe('PROCEED');
		});

		it('a verdict word with no percentage after the verdict → not a verdict', () => {
			expect(
				readSecurityLines([
					'security diff, 1a2b3c4: PROCEED 90% — no PAUSE seen',
				])[0].lastVerdict,
			).toBe('PROCEED');
		});

		it('a wrapped prose line opening "AR-4 and" ends the extent', () => {
			expect(
				readSecurityLines([
					'security trace, 1a2b3c4: CONSIDER 80% — the',
					'AR-4 and AR-5 focus bullet; PROCEED 90%',
				])[0].lastVerdict,
			).toBe('CONSIDER');
		});

		it('a line opening "check" (no review name) stays in the extent', () => {
			expect(
				readSecurityLines([
					'security diff, 1a2b3c4: CONSIDER 80% →',
					'checked again: PAUSE 60%',
				])[0].lastVerdict,
			).toBe('PAUSE');
		});

		it('"checklist 10" is no review name: it stays in the extent', () => {
			expect(
				readSecurityLines([
					'security diff, 1a2b3c4: CONSIDER 80% →',
					'checklist 10 PAUSE 60%',
				])[0].lastVerdict,
			).toBe('PAUSE');
		});

		it('"Checklist 4" in another case is no review name: it stays in the extent', () => {
			expect(
				readSecurityLines([
					'security diff, 1a2b3c4: CONSIDER 80% →',
					'Checklist 4 PAUSE 60%',
				])[0].lastVerdict,
			).toBe('PAUSE');
		});

		it('"Security trace" in another case starts no line', () => {
			expect(
				readSecurityLines(['Security trace (staged): PROCEED 90%']),
			).toEqual([]);
		});

		it('"security diffé" — a non-ASCII letter after the level word — starts a line', () => {
			expect(
				readSecurityLines(['security diffé, 1a2b3c4: PROCEED 90%']),
			).toHaveLength(1);
		});

		it('"checklist 9" is no review name: it stays in the extent', () => {
			expect(
				readSecurityLines([
					'security diff, 1a2b3c4: CONSIDER 80% →',
					'checklist 9 PAUSE 60%',
				])[0].lastVerdict,
			).toBe('PAUSE');
		});
	});

	describe('many', () => {
		it('lines come back in body order, one per start', () => {
			expect(
				readSecurityLines([
					'security trace (staged): PROCEED 90%',
					'',
					'security diff, 1a2b3c4: CONSIDER 80%',
				]).map((securityLine) => securityLine.kind),
			).toEqual(['pass', 'names']);
		});

		it('repeated names are kept', () => {
			expect(
				readSecurityLines(['security diff, 1a2b3c4 1A2B3C4: PROCEED 90%'])[0]
					.names,
			).toEqual(['1a2b3c4', '1a2b3c4']);
		});

		it('a hex run inside a longer word names nothing', () => {
			expect(
				readSecurityLines(['security diff, x1a2b3c4d: PROCEED 90%'])[0].names,
			).toEqual([]);
		});

		it('a six-character hex run names nothing', () => {
			expect(
				readSecurityLines(['security diff, abcdef: PROCEED 90%'])[0].names,
			).toEqual([]);
		});

		it('a SHA with a possessive suffix is a name', () => {
			expect(
				readSecurityLines(["security diff, 71761f8b's fix: PROCEED 90%"])[0]
					.names,
			).toEqual(['71761f8b']);
		});
	});
});
