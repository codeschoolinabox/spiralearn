import { describe, expect, it } from 'vitest';

import embody from '../../../../languages/js/embodiments/js/index.js';
import jejLevel from '../../../../languages/js/levels/jej/index.js';
import assembleParseFacts from '../../../../languages/js/lib/distilling/assemble-parse-facts.js';

// The seam a real level crosses: embody -> assembleParseFacts ->
// level.validate. Two independent algorithms stamp the node paths that land
// in ONE violation list — the vocabulary path is distilled off embody's
// entwined graph, the grammar path is accumulated by the level's own walk as
// it descends. Nothing else forces them to agree, and a divergence would be
// silent: half the violations would carry a foreign dialect and every unit
// suite would stay green.
//
// This half of the suite stays here rather than moving with the distilling
// leaf: the leaf is level-blind by contract, and both halves of this seam are
// only legally in scope inside a region that already consults levels.
describe('a real level consuming the distillation (Interfaces)', () => {
	it('the level reports both its grammar and its vocabulary violation', () => {
		expect(jejViolations('var x = document;\n').length).toBe(2);
	});

	it('every violation is Program-rooted, whichever walk stamped it', () => {
		expect(
			jejViolations('var x = document;\n').every((violation) =>
				violation.nodePath.startsWith('$'),
			),
		).toBe(true);
	});

	it('the distilled escape path survives into the level’s violation', () => {
		const { facts } = embody('var x = document;\n');
		const assembled = assembleParseFacts(facts)?.unresolvedReferences[0];

		expect(jejViolations('var x = document;\n')).toContainEqual(
			expect.objectContaining({ nodePath: assembled?.nodePath }),
		);
	});

	it('an admitted program crosses the seam with nothing to report', () => {
		expect(jejViolations('let count = 1;\n')).toEqual([]);
	});

	it('a grouping parenthesis reaches the level as neither a node nor a longer path', () => {
		// PINNED(human ruling 2026-07-30: published ast is ESTree-shaped — parens fold away; the level's allowlist carries no ParenthesizedExpression rule under a default-deny screen, so a surviving wrapper would be reported as a grammar violation)
		expect(
			jejViolations('let x = (document);\n').map(
				(violation) => violation.nodePath,
			),
		).toEqual(['$.body.0.declarations.0.init']);
	});
});

function jejViolations(source: string): ReturnType<typeof jejLevel.validate> {
	const { facts } = embody(source);
	const parseFacts = assembleParseFacts(facts);
	if (parseFacts === null) {
		throw new Error(`jejViolations: "${source}" did not distil`);
	}

	return jejLevel.validate(parseFacts);
}
