import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import assembleReport from '../assemble-report.mjs';

describe('assembleReport — properties', () => {
	it.skip('the text holds one printed line per finding, whatever a message holds', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						path: fc.constant('.git/COMMIT_EDITMSG'),
						line: fc.constant(null),
						check: fc.constantFrom(
							'settings-line' as const,
							'pin' as const,
							'word-ceiling' as const,
							'ruling-label' as const,
							'review-line' as const,
							'pass-line' as const,
						),
						severity: fc.constantFrom('error' as const, 'advisory' as const),
						message: fc.oneof(
							fc.string({ unit: 'binary' }),
							fc.string({
								unit: fc.constantFrom(
									'a',
									' ',
									'\n',
									'\r',
									'\u0085',
									'\u2028',
									'\u2029',
								),
							}),
						),
					}),
					{ minLength: 1, maxLength: 5 },
				),
				(findings) => {
					expect(
						assembleReport(findings).text.split(/[\n\r\u0085\u2028\u2029]/),
					).toHaveLength(findings.length);
				},
			),
		);
	});

	it.skip('the text holds one printed line per finding, whatever a path holds', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.record({
						path: fc.oneof(
							fc.string({ unit: 'binary' }),
							fc.string({
								unit: fc.constantFrom(
									'a',
									'/',
									'\n',
									'\r',
									'\u0085',
									'\u2028',
									'\u2029',
								),
							}),
						),
						line: fc.constant(null),
						check: fc.constant('pin' as const),
						severity: fc.constantFrom('error' as const, 'advisory' as const),
						message: fc.constant('removed'),
					}),
					{ minLength: 1, maxLength: 5 },
				),
				(findings) => {
					expect(
						assembleReport(findings).text.split(/[\n\r\u0085\u2028\u2029]/),
					).toHaveLength(findings.length);
				},
			),
		);
	});
});
