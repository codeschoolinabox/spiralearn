import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import renderReport from '../render-report.mjs';

const FINDING = fc.record({
	path: fc.stringMatching(/^[a-z/]{1,12}\.md$/),
	line: fc.integer({ min: 1, max: 999 }),
	words: fc.integer({ min: 31, max: 99 }),
	level: fc.constantFrom('warn' as const, 'block' as const),
	opening: fc.stringMatching(/^[a-z ]{1,30}$/),
});

describe('renderReport', () => {
	it.skip('one line per finding, then a total that counts each level', () => {
		fc.assert(
			fc.property(
				fc.array(FINDING, { maxLength: 10 }),
				fc.nat(20),
				(findings, fileCount) => {
					const lines = renderReport(findings, fileCount);
					expect(lines).toHaveLength(findings.length + 1);
					const blocks = findings.filter((f) => f.level === 'block').length;
					expect(lines.at(-1)).toBe(
						`${blocks} block, ${findings.length - blocks} warn in ${fileCount} files (warn above 30 words, block above 45)`,
					);
				},
			),
		);
	});

	it.skip('each finding line names its path, line and level', () => {
		fc.assert(
			fc.property(FINDING, (finding) => {
				expect(renderReport([finding], 1)[0]).toBe(
					`${finding.path}:${finding.line}: ${finding.level}: ${finding.words} words: ${finding.opening}…`,
				);
			}),
		);
	});
});
