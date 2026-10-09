import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkRulingLabels from '../check-ruling-labels.mjs';

describe('checkRulingLabels — properties', () => {
	it.skip('a label quoted whole, however the body wraps it, never yields a finding', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[A-Za-z(),.;:']{1,8}$/), {
					minLength: 1,
					maxLength: 8,
				}),
				fc.constantFrom(' ', '\n', '  ', '\n    '),
				(words, gap) => {
					expect(
						checkRulingLabels({
							body: `Rulings: S9-R1 "${words.join(gap)}" (2026-10-08).`.split(
								'\n',
							),
							rulingTableText: `| S9-R1 | an item | "${words.join(' ')}" — what it settled |\n`,
							messageFile: '.git/COMMIT_EDITMSG',
						}),
					).toEqual([]);
				},
			),
		);
	});

	it.skip('a quoted id the table lacks always yields exactly one error', () => {
		fc.assert(
			fc.property(
				fc.integer({ min: 2, max: 999 }),
				fc.stringMatching(/^[A-Za-z ()]{1,24}$/),
				(number, label) => {
					expect(
						checkRulingLabels({
							body: [`Rulings: S9-R${number} "${label}".`],
							rulingTableText: `| S9-R1 | an item | "${label}" |\n`,
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.severity),
					).toEqual(['error']);
				},
			),
		);
	});

	it.skip('a label differing from the row in any word always yields exactly one error', () => {
		fc.assert(
			fc.property(
				fc.array(fc.stringMatching(/^[a-z]{1,8}$/), {
					minLength: 1,
					maxLength: 6,
				}),
				fc.stringMatching(/^[A-Z]{1,8}$/),
				(words, extra) => {
					expect(
						checkRulingLabels({
							body: [`Rulings: S9-R1 "${[...words, extra].join(' ')}".`],
							rulingTableText: `| S9-R1 | an item | "${words.join(' ')}" |\n`,
							messageFile: '.git/COMMIT_EDITMSG',
						}).map((finding) => finding.severity),
					).toEqual(['error']);
				},
			),
		);
	});
});
