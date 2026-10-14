import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import outlineDocuments from '../outline-documents.mjs';
import parseDocument from '../parse.mjs';
import checkStubTargets from '../stub-target.mjs';

function chainDocument(length: number) {
	const stubs = Array.from(
		{ length },
		(_unused, index) => `## S${index}\n\nMoved to [next](#s${index + 1}).\n`,
	);
	return `# A\n\n${stubs.join('\n')}\n## S${length}\n\nThe rule is stated here in full words.\n`;
}

function findingsFor(files: Record<string, string>) {
	return checkStubTargets(
		outlineDocuments(
			Object.entries(files).map(([path, content]) =>
				parseDocument({ path, content }),
			),
		),
	);
}

describe.skip('checkStubTargets', () => {
	it('follows a chain of any length to the section that is no stub', () => {
		fc.assert(
			fc.property(fc.integer({ min: 1, max: 8 }), (length) => {
				expect(
					findingsFor({
						'A.md': chainDocument(length),
						'docs/B.md': '# B\n\nRead [s](../A.md#s0) now.\n',
					}).find((finding) => finding.path === 'docs/B.md')?.message,
				).toContain(`fix: link ../A.md#s${length}`);
			}),
		);
	});

	it('reports nothing for links to sections of one link and five or more other words', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom('the', 'rule', 'is', 'stated', 'here'), {
					minLength: 5,
					maxLength: 9,
				}),
				(words) => {
					expect(
						findingsFor({
							'A.md': `# A\n\nRead [s](#home) now.\n\n## Home\n\n${words.join(' ')} [site](https://example.com/x)\n`,
						}),
					).toEqual([]);
				},
			),
		);
	});
});
