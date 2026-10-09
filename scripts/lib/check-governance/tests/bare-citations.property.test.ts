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

describe('checkBareCitations — properties', () => {
	it.skip('a cited text equal to any heading of the cited corpus file, or that heading and a tail after a space, raises no finding', () => {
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

	it.skip('a cited text no heading of the cited corpus file can name is exactly one error', () => {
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

	it.skip('a citation of a file outside the corpus is always one advisory, whatever its cited text', () => {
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

	it.skip('an undetermined citation is always one advisory, whatever its cited text', () => {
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
