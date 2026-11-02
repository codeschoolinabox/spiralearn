import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkRulingLabels from '../check-ruling-labels.mjs';

describe('checkRulingLabels — properties', () => {
	it('a label quoted whole, however the body wraps it, never yields a finding', () => {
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

	it('each dated quote draws exactly one error, table or not', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(
						fc.integer({ min: 1, max: 999 }),
						fc.stringMatching(/^[A-Za-z ()]{1,24}$/),
					),
					{ minLength: 1, maxLength: 4 },
				),
				fc.boolean(),
				(quotes, withTable) => {
					const quoted = quotes
						.map(([number, label]) => `S9-R${number} (2026-10-08): "${label}"`)
						.join(', ');
					expect(
						checkRulingLabels({
							body: [`Rulings: ${quoted}.`],
							rulingTableText: withTable
								? quotes
										.map(
											([number, label]) =>
												`| S9-R${number} | an item | "${label}" |`,
										)
										.join('\n')
								: null,
							messageFile: '.git/COMMIT_EDITMSG',
						}).filter((finding) => finding.severity === 'error'),
					).toHaveLength(quotes.length);
				},
			),
		);
	});

	it('each dated quote draws exactly one finding, whether its row matches, differs or is absent', () => {
		fc.assert(
			fc.property(
				fc.array(
					fc.tuple(
						fc.integer({ min: 1, max: 999 }),
						fc.stringMatching(/^[A-Za-z ()]{1,24}$/),
						fc.constantFrom('match', 'mismatch', 'absent'),
					),
					{ minLength: 1, maxLength: 4 },
				),
				(quotes) => {
					const quoted = quotes
						.map(([number, label]) => `S9-R${number} (2026-10-08): "${label}"`)
						.join(', ');
					const rows = quotes.map(
						([number, label, kind]) =>
							({
								match: `| S9-R${number} | an item | "${label}" |`,
								mismatch: `| S9-R${number} | an item | "another ${label}" |`,
								absent: '',
							})[kind],
					);
					expect(
						checkRulingLabels({
							body: [`Rulings: ${quoted}.`],
							rulingTableText: ['| S9-R0 | an item | "filler" |', ...rows].join(
								'\n',
							),
							messageFile: '.git/COMMIT_EDITMSG',
						}),
					).toHaveLength(quotes.length);
				},
			),
		);
	});

	it('a quoted id the table lacks always yields exactly one error', () => {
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

	it('a label differing from the row in any word always yields exactly one error', () => {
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
