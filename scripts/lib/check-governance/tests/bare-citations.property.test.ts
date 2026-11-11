import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkBareCitations from '../bare-citations.mjs';
import parseDocument from '../parse.mjs';

function headingTexts() {
	return fc.uniqueArray(
		fc.stringMatching(/^[A-Z][a-z]{1,8}( [a-z]{1,8}){0,3}$/),
		{ minLength: 1, maxLength: 6 },
	);
}

function headingsDoc(path: string, texts: string[]) {
	return parseDocument({
		path,
		content: texts.map((text) => `## ${text}\n`).join('\n'),
	});
}

function headingText() {
	return fc.stringMatching(/^[A-Z][a-z]{1,8}( [a-z]{1,8}){0,3}$/);
}

function word() {
	return fc.stringMatching(/^[a-z]{1,8}$/);
}

function markupRuns() {
	return fc.array(fc.constantFrom('', '`', '*', '**', '_'), {
		minLength: 5,
		maxLength: 5,
	});
}

function whitespaceRuns() {
	return fc.array(fc.constantFrom(' ', '  ', '\t', ' \t '), {
		minLength: 5,
		maxLength: 5,
	});
}

function decorate(text: string, marks: string[], gaps: string[]) {
	return text
		.split(' ')
		.map((part, index) => `${marks[index]}${part}${marks[index]}`)
		.map((part, index) => (index === 0 ? part : `${gaps[index - 1]}${part}`))
		.join('');
}

describe('checkBareCitations — properties', () => {
	it('a cited text equal to any heading of the cited corpus file, or that heading and a tail after a space, raises no finding', () => {
		fc.assert(
			fc.property(
				headingTexts().chain((texts) =>
					fc.tuple(
						fc.constant(texts),
						fc.constantFrom(...texts),
						fc.constantFrom('', ' and more', ' — the rest of the sentence'),
					),
				),
				([texts, cited, tail]) => {
					expect(
						checkBareCitations(
							[
								{
									path: 'CLAUDE.md',
									line: 1,
									citedText: `${cited}${tail}`,
									citedPath: 'HUMANS.md',
									citedBy: 'reference',
								},
							],
							[headingsDoc('HUMANS.md', texts)],
						),
					).toEqual([]);
				},
			),
		);
	});

	it('a heading cut where a cited text would end names a cited text running on past the part it keeps', () => {
		fc.assert(
			fc.property(
				headingText(),
				fc.constantFrom(':', ' (', ',', ';', ']', ')', ' §', '.'),
				word(),
				word(),
				(kept, mark, cutAway, runOn) => {
					expect(
						checkBareCitations(
							[
								{
									path: 'CLAUDE.md',
									line: 1,
									citedText: `${kept} ${runOn}`,
									citedPath: 'HUMANS.md',
									citedBy: 'reference',
								},
							],
							[headingsDoc('HUMANS.md', [`${kept}${mark} ${cutAway}`])],
						),
					).toEqual([]);
				},
			),
		);
	});

	it('backticks, emphasis and runs of whitespace on either side keep a named cited text named', () => {
		fc.assert(
			fc.property(
				headingText(),
				word(),
				markupRuns(),
				whitespaceRuns(),
				markupRuns(),
				whitespaceRuns(),
				(kept, runOn, headingMarks, headingGaps, citedMarks, citedGaps) => {
					expect(
						checkBareCitations(
							[
								{
									path: 'CLAUDE.md',
									line: 1,
									citedText: decorate(
										`${kept} ${runOn}`,
										citedMarks,
										citedGaps,
									),
									citedPath: 'HUMANS.md',
									citedBy: 'reference',
								},
							],
							[
								headingsDoc('HUMANS.md', [
									decorate(kept, headingMarks, headingGaps),
								]),
							],
						),
					).toEqual([]);
				},
			),
		);
	});

	it('a heading and a cited text where the longer runs on with a letter or a digit is exactly one error', () => {
		fc.assert(
			fc.property(
				headingText(),
				fc.stringMatching(/^[a-z0-9]{1,4}$/),
				fc.boolean(),
				(kept, glued, isHeadingLonger) => {
					const longer = `${kept}${glued}`;
					expect(
						checkBareCitations(
							[
								{
									path: 'CLAUDE.md',
									line: 1,
									citedText: isHeadingLonger ? kept : longer,
									citedPath: 'HUMANS.md',
									citedBy: 'reference',
								},
							],
							[headingsDoc('HUMANS.md', [isHeadingLonger ? longer : kept])],
						).map((found) => found.severity),
					).toEqual(['error']);
				},
			),
		);
	});

	it('a cited text no heading of the cited corpus file can name is exactly one error', () => {
		fc.assert(
			fc.property(
				fc.stringMatching(/^9[0-9]{1,4}( [a-z]{1,6}){0,2}$/),
				headingTexts(),
				(citedText, texts) => {
					expect(
						checkBareCitations(
							[
								{
									path: 'CLAUDE.md',
									line: 1,
									citedText,
									citedPath: 'HUMANS.md',
									citedBy: 'reference',
								},
							],
							[headingsDoc('HUMANS.md', texts)],
						).map((found) => found.severity),
					).toEqual(['error']);
				},
			),
		);
	});

	it('a citation of a file outside the corpus is always one advisory, whatever its cited text', () => {
		fc.assert(
			fc.property(
				fc.string({ minLength: 1 }),
				headingTexts(),
				(citedText, texts) => {
					expect(
						checkBareCitations(
							[
								{
									path: 'CLAUDE.md',
									line: 1,
									citedText,
									citedPath: 'src/x/README.md',
									citedBy: 'reference',
								},
							],
							[headingsDoc('HUMANS.md', texts)],
						).map((found) => found.severity),
					).toEqual(['advisory']);
				},
			),
		);
	});

	it('an undetermined citation is always one advisory, whatever its cited text', () => {
		fc.assert(
			fc.property(
				fc.string({ minLength: 1 }),
				headingTexts(),
				(citedText, texts) => {
					expect(
						checkBareCitations(
							[
								{
									path: 'CLAUDE.md',
									line: 1,
									citedText,
									citedPath: null,
									citedBy: 'reference',
								},
							],
							[headingsDoc('HUMANS.md', texts)],
						).map((found) => found.severity),
					).toEqual(['advisory']);
				},
			),
		);
	});
});
