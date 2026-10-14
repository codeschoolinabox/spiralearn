import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkPositional from '../positional.mjs';

function findingCount(content: string) {
	return checkPositional(
		outlineDocuments([parseDocument({ path: 'A.md', content })]),
	).length;
}

function documentWith(side: string, filler: string, linkFirst: boolean) {
	const link = `See [§ B](#b) ${filler} ${side} for it.\n\n`;
	const section = '## B\n\nThe rule.\n\n';
	return linkFirst ? `# A\n\n${link}${section}` : `# A\n\n${section}${link}`;
}

describe.skip('checkPositional', () => {
	it('reports exactly one of below and above for a section link on either side', () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.constantFrom('is', 'the', 'rule', 'set'), { maxLength: 3 })
					.map((words) => words.join(' ')),
				fc.boolean(),
				(filler, linkFirst) => {
					expect(
						findingCount(documentWith('below', filler, linkFirst)) +
							findingCount(documentWith('above', filler, linkFirst)),
					).toBe(1);
				},
			),
		);
	});
});
