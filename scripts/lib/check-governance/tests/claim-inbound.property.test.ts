import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import listClaimInbound from '../claim-inbound.mjs';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';

function documentArbitrary() {
	return fc
		.array(
			fc.constantFrom(
				'# Top',
				'## Gate',
				'## Gate',
				'The gate runs on every commit.',
				"[§ Gate](#gate)'s rule binds.",
				'It is argued in [B § Gate](./B.md#gate).',
				'Per [A § Top](./A.md#top), yes.',
				'"the gate runs" [§ Gate](#gate-1) now.',
				'',
			),
			{ maxLength: 12 },
		)
		.map((lines) => `${lines.join('\n\n')}\n`);
}

describe.skip('listClaimInbound', () => {
	it('lists nothing when the working corpus equals its baseline', () => {
		fc.assert(
			fc.property(documentArbitrary(), documentArbitrary(), (first, second) => {
				const docs = outlineDocuments([
					parseDocument({ path: 'A.md', content: first }),
					parseDocument({ path: 'B.md', content: second }),
				]);
				expect(listClaimInbound(docs, docs)).toEqual([]);
			}),
		);
	});

	it('lists a claim made of a section whose own text the change rewrote, whatever its new words', () => {
		fc.assert(
			fc.property(
				fc
					.array(fc.constantFrom('gate', 'runs', 'only', 'push', 'now'), {
						minLength: 1,
						maxLength: 6,
					})
					.map((words) => words.join(' ')),
				(newWords) => {
					expect(
						listClaimInbound(
							outlineDocuments([
								parseDocument({
									path: 'A.md',
									content: `# A\n\n## Gate\n\nThe new ${newWords}.\n`,
								}),
								parseDocument({
									path: 'B.md',
									content: "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
								}),
							]),
							outlineDocuments([
								parseDocument({
									path: 'A.md',
									content: '# A\n\n## Gate\n\nThe gate runs on every commit.\n',
								}),
								parseDocument({
									path: 'B.md',
									content: "# B\n\n[A § Gate](./A.md#gate)'s rule binds.\n",
								}),
							]),
						).length,
					).toBe(1);
				},
			),
		);
	});
});
