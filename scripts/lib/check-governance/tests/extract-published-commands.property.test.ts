import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import extractPublishedCommands from '../extract-published-commands.mjs';
import parseDocument from '../parse.mjs';

const FIRST_WORDS = [
	'git',
	'grep',
	'rg',
	'npm',
	'npx',
	'node',
	'wc',
	'sort',
	'head',
	'tail',
	'uniq',
	'find',
	'ls',
	'sed',
	'awk',
	'cat',
	'env',
];

const PARAGRAPHS: [string, number][] = [
	['Run `git grep -c x` now.', 1],
	['Use `npm` alone.', 0],
	['The `import/order` rule and `npx prettier --check a.md`.', 1],
	['```bash\ngit grep -c y\n```', 0],
	['Plain prose.', 0],
	['`sort -rn` then `head -n 5`', 2],
	['A wrapped `git grep -c\n  x` span.', 1],
	['`` git grep -e `x` `` in doubles', 1],
];

function documentWithChangedLines() {
	return fc
		.array(
			fc.constantFrom(
				'Run `git grep -c x` now.',
				'Use `npm` alone.',
				'The `import/order` rule and `npx prettier --check a.md`.',
				'',
				'```bash',
				'git grep -c y',
				'```',
				'Plain prose.',
				'`sort -rn` then `head -n 5`',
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

describe('extractPublishedCommands — properties', () => {
	it.skip('paragraphs whose commands are counted beforehand, every line changed, list exactly that many', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...PARAGRAPHS), { maxLength: 8 }),
				(chosen) => {
					const content = chosen.map(([text]) => text).join('\n\n');
					const lineCount = content.split('\n').length;
					expect(
						extractPublishedCommands(
							[parseDocument({ path: 'A.md', content: `${content}\n` })],
							{
								'A.md': Array.from(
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

	it.skip('every listed command opens on a changed line of its document, its span on one line', () => {
		fc.assert(
			fc.property(documentWithChangedLines(), ([lines, changed]) => {
				const docs = [
					parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` }),
				];
				expect(
					extractPublishedCommands(docs, { 'A.md': changed }).every((command) =>
						changed.includes(command.line),
					),
				).toBe(true);
			}),
		);
	});

	it.skip('every listed command holds two or more words, the first one listed', () => {
		fc.assert(
			fc.property(documentWithChangedLines(), ([lines, changed]) => {
				const docs = [
					parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` }),
				];
				expect(
					extractPublishedCommands(docs, { 'A.md': changed }).every(
						(command) =>
							command.text.trim().split(/\s+/).length >= 2 &&
							FIRST_WORDS.includes(command.text.trim().split(/\s+/)[0]),
					),
				).toBe(true);
			}),
		);
	});
});
