import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import checkCanonicalClaims from '../canonical-claim.mjs';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function findingsFor(placeLead: string, claimPhrase: string) {
	return checkCanonicalClaims(
		outlineDocuments(
			Object.entries({
				'A.md': `# A\n\n## Rule\n\nThe full rule text stands ${placeLead} [B § Rule](./B.md#rule) here.\n`,
				'B.md': '# B\n\n## Rule\n\nThe rule is stated here in full words.\n',
				'docs/C.md': `# C\n\nThe rule ${claimPhrase} [A § Rule](../A.md#rule).\n`,
			}).map(([path, content]) => parseDocument({ path, content })),
		),
	);
}

function claimPhraseArbitrary() {
	return fc.constantFrom(
		'argued in',
		'stated once in',
		'stated once, at',
		'lives in',
		'canonical in',
		'source of truth is',
	);
}

describe.skip('checkCanonicalClaims', () => {
	it('reports no place whose own text links only after a word that is no phrase', () => {
		fc.assert(
			fc.property(
				claimPhraseArbitrary(),
				fc.constantFrom('see', 'per', 'and', 'for', 'as in', 'kept in'),
				(claimPhrase, placeLead) => {
					expect(findingsFor(placeLead, claimPhrase)).toEqual([]);
				},
			),
		);
	});

	it("reports a place whose own text links after the claim's own phrase, its fix written from the claim", () => {
		fc.assert(
			fc.property(claimPhraseArbitrary(), (claimPhrase) => {
				expect(
					findingsFor(claimPhrase, claimPhrase).map(
						(finding) => finding.message.split('fix: point at ')[1],
					),
				).toEqual(['../B.md#rule']);
			}),
		);
	});
});
