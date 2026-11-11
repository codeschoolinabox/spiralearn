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

function headingLineNumbers(lines: string[]) {
	return new Set(
		parseDocument({
			path: 'A.md',
			content: `${lines.join('\n')}\n`,
		}).headings.map((heading) => heading.line),
	);
}

function isOpening(line: string) {
	const rest = line.replace(/^[ \t]+/, '');
	const marker = /^(?:[-*+]|[0-9]+\.)/.exec(rest);
	const after = marker ? rest.charAt(marker[0].length) : null;
	return (
		rest.startsWith('|') || after === '' || after === ' ' || after === '\t'
	);
}

function paragraphIndexByLine(lines: string[]) {
	return new Map(
		split(lines).flatMap((paragraph, index) =>
			paragraph.starts.map((start) => [start.line, index] as const),
		),
	);
}

describe('splitParagraphs — properties', () => {
	it('every non-blank line starts exactly one paragraph line, in document order', () => {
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

	it('each paragraph’s line numbers are consecutive', () => {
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

	it('no paragraph’s text holds a line break', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				expect(
					split(lines).every((paragraph) => !/\n/.test(paragraph.text)),
				).toBe(true);
			}),
		);
	});

	it('the text from each start to the next joining space is that line, trimmed of spaces and tabs', () => {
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

	it('after its first line, no paragraph holds a heading, an opening line or a line right below a heading', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				const headings = headingLineNumbers(lines);
				expect(
					split(lines).every((paragraph) =>
						paragraph.starts
							.slice(1)
							.every(
								(start) =>
									!headings.has(start.line) &&
									!headings.has(start.line - 1) &&
									!isOpening(lines[start.line - 1]),
							),
					),
				).toBe(true);
			}),
		);
	});

	it('two adjacent non-blank lines share a paragraph unless the lower is a heading or an opening line or the upper is a heading', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				const headings = headingLineNumbers(lines);
				const paragraphOf = paragraphIndexByLine(lines);
				expect(
					lines.every((lowerLine, index) => {
						const upper = index;
						const lower = index + 1;
						const mustShare =
							index > 0 &&
							!isBlank(lines[index - 1]) &&
							!isBlank(lowerLine) &&
							!headings.has(lower) &&
							!isOpening(lowerLine) &&
							!headings.has(upper);
						return (
							!mustShare || paragraphOf.get(upper) === paragraphOf.get(lower)
						);
					}),
				).toBe(true);
			}),
		);
	});

	it('the first start is offset 0 and the character before each later start is one space', () => {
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
