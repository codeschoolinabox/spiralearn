import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import findBareCitations from '../find-bare-citations.mjs';
import parseDocument from '../parse.mjs';

const PARAGRAPHS: [string, number][] = [
	['See § Phases.', 1],
	['plain words with no citation', 0],
	['- an item citing § Two, and more', 1],
	["the AGENTS files' § Orchestrated delegation", 1],
	['The form `§ Phases` is code; DEV.md § Verification: yes', 1],
	['every bare "§ Phases" citation on a changed line', 0],
	['path A as § 0.2 puts it; on path B', 1],
	['[HUMANS.md § Governance rationale › phase-0](../HUMANS.md#phase-0)', 0],
	['| a table row § Cell | more |', 1],
	['## § Heading text', 1],
	['read its § When it runs, § Built-in review commands', 2],
	['a citation such as § X, which names no heading', 0],
	['See §Phases.', 0],
	['See § (nothing named).', 0],
];

function corpusLines() {
	return fc.array(
		fc.constantFrom(
			'See § Phases.',
			'plain words with no citation',
			'',
			'- an item citing § Two, and more',
			"the AGENTS files' § Orchestrated",
			'delegation — this skill is the launch checklist (a note) here',
			'The form `§ Phases` is code; DEV.md § Verification: yes',
			'every bare "§ X" citation on a changed line',
			'  path A as § 0.2 puts it; on path B',
			'[HUMANS.md § Governance rationale › phase-0](../HUMANS.md#phase-0)',
			'| a table row § Cell | more |',
			'## § Heading text',
		),
		{ maxLength: 10 },
	);
}

function documentWithChangedLines() {
	return corpusLines().chain((lines) =>
		fc.tuple(
			fc.constant(lines),
			fc.subarray(lines.map((_line, index) => index + 1)),
		),
	);
}

describe('findBareCitations — properties', () => {
	it.skip('paragraphs whose citations are counted beforehand yield exactly that many', () => {
		fc.assert(
			fc.property(
				fc.array(fc.constantFrom(...PARAGRAPHS), { maxLength: 8 }),
				(chosen) => {
					const lines = chosen
						.map(([text]) => text)
						.join('\n\n')
						.split('\n');
					const docs = [
						parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` }),
					];
					expect(
						findBareCitations(docs, {
							'A.md': lines.map((_line, index) => index + 1),
						}),
					).toHaveLength(chosen.reduce((sum, [, count]) => sum + count, 0));
				},
			),
		);
	});

	it.skip('every citation found sits on a line the change lists for its document', () => {
		fc.assert(
			fc.property(documentWithChangedLines(), ([lines, changed]) => {
				const docs = [
					parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` }),
				];
				expect(
					findBareCitations(docs, { 'A.md': changed }).every((citation) =>
						changed.includes(citation.line),
					),
				).toBe(true);
			}),
		);
	});

	it.skip('no cited text is empty, untrimmed, or holds a terminator', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				const docs = [
					parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` }),
				];
				const everyLine = lines.map((_line, index) => index + 1);
				expect(
					findBareCitations(docs, { 'A.md': everyLine }).every(
						(citation) =>
							citation.citedText !== '' &&
							citation.citedText === citation.citedText.trim() &&
							!/[\],;:()§]/.test(citation.citedText),
					),
				).toBe(true);
			}),
		);
	});

	it.skip('a document the change does not touch yields no citation', () => {
		fc.assert(
			fc.property(corpusLines(), (lines) => {
				const docs = [
					parseDocument({ path: 'A.md', content: `${lines.join('\n')}\n` }),
				];
				expect(findBareCitations(docs, { 'B.md': [1, 2, 3] })).toEqual([]);
			}),
		);
	});
});
