import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkBodyLines from '../../check-commit-message/check-body-lines.mjs';
import findSettingsLine from '../../check-commit-message/find-settings-line.mjs';
import readSecurityLines from '../read-security-lines.mjs';

// Candidate pass lines, near misses among them, for the differential below.
const CANDIDATES = [
	'security diff (staged): PROCEED 90%',
	'security trace (staged): PAUSE 60%',
	'security diff (staged), fresh: CONSIDER 80%',
	'security trace (staged), fresh: PROCEED 94%',
	'  security trace (staged): PROCEED 90%',
	'security diff (staged), 71761f8b: PROCEED 90%',
	'security diff (staged), 71761F8B: PROCEED 90%',
	"security trace (staged), fresh: PROCEED 90% (71761f8b's)",
	'security diff (staged), first instance: PROCEED 90%',
	'security trace: PROCEED 93%',
	'security diff, 1a2b3c4: PROCEED 90%',
	'security trace (staged) PROCEED 90%',
	'security trace (staged): PROCEED',
	'Security trace (staged): PROCEED 90%',
	'security trace (staged): proceed 90%',
	'security diff (staged): PROCEED 90% abcdef',
	'the security diff (staged): PROCEED 90%',
];

describe.skip('readSecurityLines', () => {
	it.each(
		CANDIDATES.flatMap((candidate) => [
			[candidate, 'diff'],
			[candidate, 'trace'],
		]),
	)(
		'%j at %s → a pass line exactly when the commit-message hook counts it as one',
		(candidate, level) => {
			expect(passCovers(candidate, level)).toBe(hookCovers(candidate, level));
		},
	);

	it('finds one line per start line, whatever the lines between', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.constantFrom(
						'',
						'prose',
						'checklist 4, fresh: PROCEED 90%',
						'security diff (staged): PROCEED 90%',
						'security trace, 1a2b3c4: CONSIDER 80%',
						'full review: PROCEED 92%',
					),
					{ maxLength: 10 },
				),
				(body) => {
					expect(readSecurityLines(body)).toHaveLength(
						body.filter((line) => line.startsWith('security ')).length,
					);
				},
			),
		);
	});

	it('gives every name lower-cased, seven or more hex characters', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[0-9a-fA-F]{7,12}$/), {
					minLength: 1,
					maxLength: 5,
				}),
				(shas) => {
					expect(
						readSecurityLines([
							`security trace, ${shas.join(' ')}: PROCEED 90%`,
						])[0].names,
					).toEqual(shas.map((sha) => sha.toLowerCase()));
				},
			),
		);
	});

	it('takes the last verdict of the extent, whatever came before it', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('PROCEED', 'CONSIDER', 'PAUSE'), {
					minLength: 1,
					maxLength: 5,
				}),
				(verdicts) => {
					expect(
						readSecurityLines([
							'security diff, 1a2b3c4: fixed →',
							...verdicts.map((verdict) => `${verdict} 80% → again`),
						])[0].lastVerdict,
					).toBe(verdicts.at(-1));
				},
			),
		);
	});
});

// A one-line body at the level, read by this function: a pass line at the
// level or above.
function passCovers(candidate: string, level: string) {
	return readSecurityLines([candidate]).some(
		(securityLine: { kind: string; level: string }) =>
			securityLine.kind === 'pass' &&
			(securityLine.level === 'trace' || securityLine.level === level),
	);
}

// The same, read by the commit-message hook's pass-line check: with a fired
// trigger at the level, no pass-line finding means the line counts.
function hookCovers(candidate: string, level: string) {
	const body = [
		`work: software · twin-doc: none · security: ${level} · prospective`,
		'',
		candidate,
	];
	return !checkBodyLines({
		body,
		settingsLine: findSettingsLine(body),
		triggerResult: {
			reasons: [
				{
					kind: 'path',
					path: 'scripts/x.mjs',
					line: null,
					detail: 'scripts/**',
				},
			],
			governanceDocuments: [],
		},
		messageFile: 'm',
	}).some((finding: { check: string }) => finding.check === 'pass-line');
}
