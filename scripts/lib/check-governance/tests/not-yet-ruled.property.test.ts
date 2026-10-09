import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkNotYetRuled from '../not-yet-ruled.mjs';
import parseDocument from '../parse.mjs';

const PARAGRAPHS: [string, number][] = [
	['  A settled line.', 0],
	['  A reading. Not yet ruled: the form.', 1],
	['  wrapped mark here. Not yet\n  ruled: the bounds.', 1],
	['  Also not yet ruled, with a reason.', 0],
	['Not yet ruled: one. Not yet ruled: two.', 2],
	['Not yet decided, and ruled out later.', 0],
	['```text\nNot yet ruled: inside a fence.\n```', 0],
];

function humansWithChangedLines() {
	return fc
		.array(
			fc.constantFrom(
				'  A settled line.',
				'  A reading. Not yet ruled: the form.',
				'  wrapped mark here. Not yet',
				'  ruled: the bounds.',
				'',
				'  Also not yet ruled, with a reason.',
			),
			{ maxLength: 10 },
		)
		.chain((lines) =>
			fc.tuple(
				fc.constant(lines),
				fc.subarray(lines.map((_line, index) => index + 1)),
			),
		);
}

describe('checkNotYetRuled — properties', () => {
	it.skip('paragraphs whose marks are counted beforehand, every line changed, list exactly that many', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...PARAGRAPHS), { maxLength: 8 }),
				(chosen) => {
					const content = chosen.map(([text]) => text).join('\n\n');
					const lineCount = content.split('\n').length;
					expect(
						checkNotYetRuled(
							[parseDocument({ path: 'HUMANS.md', content: `${content}\n` })],
							{
								'HUMANS.md': Array.from(
									{ length: lineCount },
									(_unused, index) => index + 1,
								),
							},
						),
					).toHaveLength(chosen.reduce((sum, [, count]) => sum + count, 0));
				},
			),
		);
	});

	it.skip('every mark listed sits in HUMANS.md, on or one line above a changed line', () => {
		fc.assert(
			fc.property(humansWithChangedLines(), ([lines, changed]) => {
				const docs = [
					parseDocument({
						path: 'HUMANS.md',
						content: `${lines.join('\n')}\n`,
					}),
				];
				expect(
					checkNotYetRuled(docs, { 'HUMANS.md': changed }).every(
						(found) =>
							found.path === 'HUMANS.md' &&
							(changed.includes(found.line ?? 0) ||
								changed.includes((found.line ?? 0) + 1)),
					),
				).toBe(true);
			}),
		);
	});

	it.skip('every finding is an advisory, so the listing never fails a run', () => {
		fc.assert(
			fc.property(humansWithChangedLines(), ([lines, changed]) => {
				const docs = [
					parseDocument({
						path: 'HUMANS.md',
						content: `${lines.join('\n')}\n`,
					}),
				];
				expect(
					checkNotYetRuled(docs, { 'HUMANS.md': changed }).every(
						(found) => found.severity === 'advisory',
					),
				).toBe(true);
			}),
		);
	});
});
