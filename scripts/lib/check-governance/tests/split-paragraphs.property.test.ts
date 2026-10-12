import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import parseDocument from '../parse.mjs';
import splitParagraphs from '../split-paragraphs.mjs';

function corpusLines() {
	return fc
		.array(
			fc.tuple(
				fc.constantFrom('', ' ', '\t', '  '),
				fc.constantFrom(
					'',
					'plain words',
					'See § Phases, and more',
					'## A heading',
					'- an item',
					'* a star item',
					'+ a plus item',
					'1. an ordered item',
					'| a | row |',
					'**bold** opens this wrap',
					'0.2 opens this wrap',
					'-no space after the dash',
					'> a quoted line',
					'#tag is no heading',
				),
				fc.constantFrom('', ' ', '\t'),
			),
			{ maxLength: 12 },
		)
		.map((parts) =>
			parts.map(([before, text, after]) => `${before}${text}${after}`),
		);
}

function split(lines: string[]) {
	return splitParagraphs(
		parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` }),
	);
}

function isBlank(line: string) {
	return /^[ \t]*$/.test(line);
}

describe('splitParagraphs — properties', () => {
	it.skip('every non-blank line starts exactly one paragraph line, in document order', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				const nonBlank = lines.flatMap((line, index) =>
					isBlank(line) ? [] : [index + 1],
				);
				expect(
					split(lines).flatMap((paragraph) =>
						paragraph.starts.map((start) => start.line),
					),
				).toEqual(nonBlank);
			}),
		);
	});

	it.skip('each paragraph’s line numbers are consecutive', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				expect(
					split(lines).every((paragraph) =>
						paragraph.starts.every(
							(start, index) =>
								index === 0 ||
								start.line === paragraph.starts[index - 1].line + 1,
						),
					),
				).toBe(true);
			}),
		);
	});

	it.skip('no paragraph’s text holds a line break', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				expect(
					split(lines).every((paragraph) => !/\n/.test(paragraph.text)),
				).toBe(true);
			}),
		);
	});

	it.skip('the text from each start to the next joining space is that line, trimmed of spaces and tabs', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				expect(
					split(lines).every((paragraph) =>
						paragraph.starts.every((start, index) => {
							const next = paragraph.starts[index + 1];
							const end = next ? next.offset - 1 : paragraph.text.length;
							return (
								paragraph.text.slice(start.offset, end) ===
								lines[start.line - 1].replace(/^[ \t]+|[ \t]+$/g, '')
							);
						}),
					),
				).toBe(true);
			}),
		);
	});

	it.skip('the first start is offset 0 and the character before each later start is one space', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				expect(
					split(lines).every((paragraph) =>
						paragraph.starts.every((start, index) =>
							index === 0
								? start.offset === 0
								: paragraph.text[start.offset - 1] === ' ',
						),
					),
				).toBe(true);
			}),
		);
	});
});
