import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkBodyLines from '../../check-commit-message/check-body-lines.mjs';
import findSettingsLine from '../../check-commit-message/find-settings-line.mjs';
import runChecks from '../../check-commit-message/run-checks.mjs';
import readCommitDials from '../read-commit-dials.mjs';

// Body lines a commit body holds, settings-line pieces among them; no pass
// line, so the hook's pass-line finding always shows the level it read.
const LINES = [
	'',
	'what changed and why.',
	'checklist 4, fresh: PROCEED 90%',
	'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: off · prospective',
	'work: software · twin-doc: none · security: diff · prospective',
	'work: software · twin-doc: none · security: trace · prospective',
	'work: software · twin-doc: none · security: high · prospective',
	'work: software · twin-doc: none · security: · prospective',
	'work: software · twin-doc: none · security: off · security: trace · prospective',
	'work: software · twin-doc: none · ceremony: full · prospective',
	'work: software · twin-doc: none · nosecurity: trace · prospective',
	'work: draft · twin-doc: none',
	'work: software · twin-doc: none ·',
	'security: trace · prospective',
	'review: fresh · retrospective',
	'  work: software, twin-doc: none, security: diff, prospective',
	'> work: software · twin-doc: none · security: trace · prospective',
];

describe.skip('readCommitDials', () => {
	it("reads any body of these lines as the commit-message hook's own checks read it", () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...LINES), { maxLength: 8 }),
				(body) => {
					expect(readCommitDials(body)).toEqual(hookReading(body));
				},
			),
		);
	});

	it.each([
		[[]],
		[
			[
				'work: software · twin-doc: none · security: diff · prospective',
				'',
				'work: software · twin-doc: none · security: trace · prospective',
			],
		],
		[
			[
				'work: draft · twin-doc: none',
				'work: software · twin-doc: none · security: trace · prospective',
			],
		],
		[
			[
				'work: software · twin-doc: none ·',
				'security: diff · prospective',
				'',
				'checklist 4, fresh: PROCEED 90%',
			],
		],
		[['work: software · twin-doc: none · ceremony: full · prospective']],
		[
			[
				'work: software · twin-doc: none · security: off · security: trace · prospective',
			],
		],
	])('%j → read as the hook reads it', (body) => {
		expect(readCommitDials(body)).toEqual(hookReading(body));
	});

	it('never mutates the body', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...LINES), { maxLength: 8 }),
				(body) => {
					const before = [...body];
					readCommitDials(body);
					expect(body).toEqual(before);
				},
			),
		);
	});
});

// The hook's own reading, through its public checks (scripts/DOCS.md § Push
// coverage check › Constraints): its settings-line findings give the count and
// the retired key; its pass-line finding, with a trigger that fired and no
// pass line in the body, gives the level it read.
function hookReading(body: string[]) {
	const settingsMessages: string[] = runChecks({
		message: { subject: 's', subjectLines: ['s'], body },
		pinCount: 0,
		messageFile: 'm',
	}).map((finding: { message: string }) => finding.message);
	const passMessages: string[] = checkBodyLines({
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
	})
		.filter((finding: { check: string }) => finding.check === 'pass-line')
		.map((finding: { message: string }) => finding.message);
	const level = passMessages
		.map((message) => /at security: (diff|trace)/.exec(message)?.[1])
		.find(Boolean);
	const readings = [
		{
			applies: settingsMessages.some((m) => m.startsWith('no settings line')),
			reading: { kind: 'no-settings-line' },
		},
		{
			applies: settingsMessages.some((m) => m.startsWith('more than one')),
			reading: { kind: 'several' },
		},
		{
			applies: settingsMessages.some((m) =>
				m.startsWith('the retired ceremony key'),
			),
			reading: { kind: 'retired' },
		},
		{
			applies: passMessages.some((m) =>
				/security: value|more than once/.test(m),
			),
			reading: { kind: 'no-level' },
		},
	];
	return (
		readings.find((entry) => entry.applies)?.reading ?? {
			kind: 'level',
			level: level ?? 'off',
		}
	);
}
