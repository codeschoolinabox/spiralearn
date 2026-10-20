import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkBodyLines from '../check-body-lines.mjs';

describe('checkBodyLines — properties', () => {
	it.skip('a ceremony: settings line with no review line always carries a review-line finding', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.string().filter((line) => !REVIEW_NAME.test(line)),
					{
						maxLength: 6,
					},
				),
				(body) => {
					expect(
						checkBodyLines({
							body,
							settingsLine:
								'work: software · twin-doc: none · ceremony: medium · prospective',
							triggerResult: { reasons: [], governanceDocuments: [] },
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.check),
					).toContain('review-line');
				},
			),
		);
	});

	it.skip('a body with no line starting with a review name always carries a review-line finding', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.string().filter((line) => !REVIEW_NAME.test(line)),
					{
						maxLength: 6,
					},
				),
				(body) => {
					expect(
						checkBodyLines({
							body,
							settingsLine:
								'work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: trace · prospective',
							triggerResult: { reasons: [], governanceDocuments: [] },
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.check),
					).toContain('review-line');
				},
			),
		);
	});

	it.skip('a checklist 6, fresh line and a trace pass line, mixed into any prose with no line starting with a review name, never yield a finding', () => {
		fc.assert(
			fc.property(
				fc
					.tuple(
						fc.array(
							fc.string().filter((line) => !REVIEW_NAME.test(line)),
							{ maxLength: 6 },
						),
						fc.constantFrom(
							'checklist 6, fresh: PROCEED 88%',
							'checklist 6, fresh (with its security item): CONSIDER 85%',
							"checklist 6 (with checklist 2's items on hooks/DOCS.md), fresh: CONSIDER 84%:",
						),
						fc.constantFrom(
							'security trace (staged): PROCEED 90%',
							'security trace (staged), fresh: CONSIDER 80%: 2 MAJOR, all fixed',
						),
						fc.nat(),
						fc.nat(),
					)
					.map(([prose, review, pass, at, later]) =>
						insertAt(insertAt(prose, at, review), later, pass),
					),
				fc.constantFrom(
					' · security: off',
					' · security: diff',
					' · security: trace',
					'',
				),
				fc.array(
					fc.record({
						kind: fc.constantFrom(
							'path' as const,
							'binary' as const,
							'frontmatter' as const,
							'sink' as const,
						),
						path: fc.string(),
						line: fc.constant(null),
						detail: fc.string(),
					}),
					{ maxLength: 3 },
				),
				fc.array(fc.string(), { maxLength: 3 }),
				(body, security, reasons, governanceDocuments) => {
					expect(
						checkBodyLines({
							body,
							settingsLine: `work: software · twin-doc: none · ddd: on${security} · prospective`,
							triggerResult: { reasons, governanceDocuments },
							messageFile: '.git/COMMIT_EDITMSG',
						}),
					).toEqual([]);
				},
			),
		);
	});

	it('a staged pass line naming a SHA never satisfies a fired trigger', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^[0-9a-fA-F]{7,40}$/),
				fc.constantFrom('diff', 'trace'),
				(sha, level) => {
					expect(
						checkBodyLines({
							body: [
								'checklist 4, fresh: PROCEED 92%',
								`security ${level} (staged): PROCEED 90% (${sha})`,
							],
							settingsLine: `work: software · twin-doc: none · ddd: on · tests: full · review: fresh · security: ${level} · prospective`,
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
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.check),
					).toEqual(['pass-line']);
				},
			),
		);
	});

	it.skip('of the plain checklist lines, only checklist 6 run fresh covers a governance document, and only a pass line at the level or above covers a fired trigger', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 1, max: 8 }),
				fc.constantFrom('fresh' as const, 'self' as const),
				fc.constantFrom('diff' as const, 'trace' as const),
				fc.constantFrom('off' as const, 'diff' as const, 'trace' as const),
				fc.boolean(),
				fc.boolean(),
				(checklist, run, passLevel, level, isFired, hasGovernance) => {
					expect(
						checkBodyLines({
							body: [
								`checklist ${checklist}, ${run}: PROCEED 88%`,
								`security ${passLevel} (staged): PROCEED 90%`,
							],
							settingsLine: `work: software · twin-doc: none · ddd: on · security: ${level} · prospective`,
							triggerResult: {
								reasons: isFired
									? [
											{
												kind: 'path',
												path: 'scripts/x.mjs',
												line: null,
												detail: 'scripts/**',
											},
										]
									: [],
								governanceDocuments: hasGovernance ? ['HUMANS.md'] : [],
							},
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.check),
					).toEqual([
						...(hasGovernance && !(checklist === 6 && run === 'fresh')
							? ['review-line']
							: []),
						...(isFired &&
						level !== 'off' &&
						!(passLevel === 'trace' || passLevel === level)
							? ['pass-line']
							: []),
					]);
				},
			),
			{ numRuns: 1000 },
		);
	});
});

describe('checkBodyLines — properties of the re-verify and retired lines', () => {
	it.skip('a re-verify line covers a governance document only as a re-verify of checklist 6 or 8 run fresh', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 1, max: 8 }),
				fc.constantFrom('fresh' as const, 'self' as const),
				(checklist, run) => {
					expect(
						checkBodyLines({
							body: [
								`re-verify of checklist ${checklist}, ${run}: PROCEED 90%`,
							],
							settingsLine:
								'work: software · twin-doc: none · ddd: on · security: off · prospective',
							triggerResult: {
								reasons: [],
								governanceDocuments: ['HUMANS.md'],
							},
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.check),
					).toEqual(
						(checklist === 6 || checklist === 8) && run === 'fresh'
							? []
							: ['review-line'],
					);
				},
			),
		);
	});

	it.skip('a retired review line, mixed into any prose beside a review line, always yields exactly one finding', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.string().filter((line) => !REVIEW_NAME.test(line)),
					{ maxLength: 6 },
				),
				fc.constantFrom(
					'implementation audit',
					'test strategy',
					'architectural sketch',
					'architectural sketch challenge',
					'design challenge',
				),
				fc.constantFrom('', 're-verify of '),
				fc.constantFrom('fresh' as const, 'self' as const),
				fc.constantFrom('PROCEED', 'CONSIDER', 'PAUSE'),
				fc.nat(),
				(prose, name, prefix, run, verdict, at) => {
					expect(
						checkBodyLines({
							body: insertAt(
								['checklist 4, fresh: PROCEED 92%', ...prose],
								at,
								`${prefix}${name}, ${run}: ${verdict} 88%`,
							),
							settingsLine:
								'work: software · twin-doc: none · ddd: on · security: off · prospective',
							triggerResult: { reasons: [], governanceDocuments: [] },
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.check),
					).toEqual(['review-line']);
				},
			),
		);
	});
});

function insertAt(lines: string[], at: number, line: string): string[] {
	const index = at % (lines.length + 1);
	return [...lines.slice(0, index), line, ...lines.slice(index)];
}

const REVIEW_NAME =
	/^\s*(checklist|re-verify of|implementation audit|test strategy|architectural sketch|design challenge)/;
