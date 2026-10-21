import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import renderCoverageReport from '../render-coverage-report.mjs';

const RANGE = {
	baseRef: 'refs/remotes/origin/main',
	baseSha: '1'.repeat(40),
	headSha: '2'.repeat(40),
};

function hostileText() {
	return fc
		.array(
			fc.constantFrom(
				'x',
				'é',
				'😀',
				' ',
				'\n',
				'\r',
				'\u001b',
				'\u202e',
				'\u0007',
				'\u2028',
			),
			{ maxLength: 260 },
		)
		.map((characters) => characters.join(''));
}

function longHostileText() {
	return fc
		.tuple(
			fc.array(
				fc.constantFrom(
					'x',
					'é',
					'😀',
					' ',
					'\r',
					'\u001b',
					'\u202e',
					'\u0007',
					'\u2028',
				),
				{ minLength: 200, maxLength: 200 },
			),
			fc.constantFrom('\u001b', '\u202e', '\u0007', '\u2028', '\r'),
			hostileText(),
		)
		.map(([firstTwoHundred, control, rest]) => {
			return `${firstTwoHundred.join('')}${control}${rest}`;
		});
}

function statusArbitrary() {
	return fc.oneof(
		fc.record({
			status: fc.constant('covered'),
			by: fc.constantFrom('pass', 'names'),
		}),
		fc.record({ status: fc.constant('unlisted') }),
		fc.record({
			status: fc.constant('owed'),
			level: fc.constantFrom('diff', 'trace'),
		}),
		fc.record({
			status: fc.constant('listed'),
			why: fc.oneof(
				fc.record({
					kind: fc.constantFrom(
						'merge',
						'no-settings-line',
						'several',
						'retired',
						'no-level',
					),
				}),
				fc.record({
					kind: fc.constant('trigger-failed'),
					cause: hostileText(),
				}),
				fc.record({
					kind: fc.constant('fired'),
					reasons: fc.array(
						fc.record({
							kind: fc.constant('path'),
							path: hostileText(),
							line: fc.constant(null),
							detail: fc.constant('x'),
						}),
						{ minLength: 1, maxLength: 8 },
					),
				}),
			),
		}),
	);
}

function resultArbitrary() {
	return fc
		.tuple(
			fc.array(
				fc.tuple(
					fc.stringMatching(/^[0-9a-f]{40}$/),
					hostileText(),
					statusArbitrary(),
				),
				{ maxLength: 8 },
			),
			fc.array(
				fc.record({
					sha: fc.stringMatching(/^[0-9a-f]{40}$/),
					text: hostileText(),
				}),
				{ maxLength: 3 },
			),
		)
		.map(([entries, uncoveringLines]) => {
			const commits = entries.map(([sha, subject, status]) => ({
				sha,
				subject,
				...status,
			}));
			return {
				commits,
				counts: {
					covered: commits.filter((commit) => commit.status === 'covered')
						.length,
					unlisted: commits.filter((commit) => commit.status === 'unlisted')
						.length,
					listed: commits.filter((commit) => commit.status === 'listed').length,
					owed: commits.filter((commit) => commit.status === 'owed').length,
				},
				uncoveringLines,
			};
		});
}

describe('renderCoverageReport', () => {
	it("opens every line with the check's own words", () => {
		fc.assert(
			fc.property(resultArbitrary(), (result) => {
				expect(
					renderCoverageReport(result, RANGE)
						.split('\n')
						.every((line) => line.startsWith('push coverage: ')),
				).toBe(true);
			}),
		);
	});

	it('prints no control, format or line-separator character raw', () => {
		fc.assert(
			fc.property(resultArbitrary(), (result) => {
				expect(
					/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/u.test(
						renderCoverageReport(result, RANGE).replaceAll('\n', ''),
					),
				).toBe(false);
			}),
		);
	});

	it('a line that covers nothing past 200 code points is cut, then escaped → no raw control character, ending in …', () => {
		fc.assert(
			fc.property(longHostileText(), (text) => {
				const report = renderCoverageReport(
					{
						commits: [],
						counts: { covered: 0, unlisted: 0, listed: 0, owed: 0 },
						uncoveringLines: [{ sha: 'a'.repeat(40), text }],
					},
					RANGE,
				);
				expect(
					/^[^\p{Cc}\p{Cf}\p{Zl}\p{Zp}]*…$/u.test(report.split('\n')[3]),
				).toBe(true);
			}),
		);
	});

	it('a subject past 200 code points is cut, then escaped → no raw control character, ending in …', () => {
		fc.assert(
			fc.property(longHostileText(), (subject) => {
				const report = renderCoverageReport(
					{
						commits: [
							{ sha: 'a'.repeat(40), subject, status: 'owed', level: 'diff' },
						],
						counts: { covered: 0, unlisted: 0, listed: 0, owed: 1 },
						uncoveringLines: [],
					},
					RANGE,
				);
				expect(
					/^[^\p{Cc}\p{Cf}\p{Zl}\p{Zp}]*… — at diff$/u.test(
						report.split('\n')[3],
					),
				).toBe(true);
			}),
		);
	});

	it('a cause past 200 code points is cut, then escaped → no raw control character, ending in …', () => {
		fc.assert(
			fc.property(longHostileText(), (cause) => {
				const report = renderCoverageReport(
					{
						commits: [
							{
								sha: 'a'.repeat(40),
								subject: 's',
								status: 'listed',
								why: { kind: 'trigger-failed', cause },
							},
						],
						counts: { covered: 0, unlisted: 0, listed: 1, owed: 0 },
						uncoveringLines: [],
					},
					RANGE,
				);
				expect(
					/^[^\p{Cc}\p{Cf}\p{Zl}\p{Zp}]*…$/u.test(report.split('\n')[3]),
				).toBe(true);
			}),
		);
	});

	it('prints one line for each listed or owed commit and each line that covers nothing', () => {
		fc.assert(
			fc.property(resultArbitrary(), (result) => {
				expect(
					renderCoverageReport(result, RANGE)
						.split('\n')
						.filter((line) => line.startsWith('push coverage:   ')),
				).toHaveLength(
					result.counts.listed +
						result.counts.owed +
						result.uncoveringLines.length,
				);
			}),
		);
	});

	it('ends with the result line, nothing to put to the human exactly when both counts are zero', () => {
		fc.assert(
			fc.property(resultArbitrary(), (result) => {
				expect(
					renderCoverageReport(result, RANGE).endsWith(
						'push coverage: 0 listed, 0 owed — nothing to put to the human',
					),
				).toBe(result.counts.listed + result.counts.owed === 0);
			}),
		);
	});
});
