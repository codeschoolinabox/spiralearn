import { describe, expect, it } from 'vitest';

import classifyLeaves from '../../../../lib/shapes/classify-leaves.js';
import consAsSexp from '../../../../lib/shapes/cons-as-sexp.js';
import consFromTree from '../../../../lib/shapes/cons-from-tree.js';
import consSpansAsSpans from '../../../../lib/shapes/cons-spans-as-spans.js';
import skimCons from '../../../../lib/skimming/skim-cons.js';
import skim from '../../../../lib/skimming/skim.js';
import type {
	SexpSequence,
	SkimResult,
} from '../../../../lib/skimming/types.js';
import gatherSourceFacts from '../gather-source-facts.js';
import type Origin from '../types/origin.js';

function fromSource(source: string): {
	readonly source: string;
	readonly skim: SkimResult;
} {
	return { source, skim: skim(source) };
}

function synthetic(tree: SexpSequence): Origin {
	return { source: null, tree };
}

describe('gatherSourceFacts', () => {
	describe('zero', () => {
		it('an empty source gives an empty tree, no failures and no classes', () => {
			const facts = gatherSourceFacts(fromSource(''), 'elements', 'full');
			expect(facts.tree).toEqual([]);
			expect(facts.source).toBe('');
			expect(facts.failures).toEqual([]);
			expect(Object.keys(facts.kinds)).toEqual([]);
			expect(facts.cons).toEqual([]);
			expect(facts.consSpans).not.toBeNull();
		});

		it('an empty synthetic tree gives empty cons, null spans and source', () => {
			const facts = gatherSourceFacts(synthetic([]), 'cons', 'full');
			expect(facts.tree).toEqual([]);
			expect(facts.spans).toBeNull();
			expect(facts.source).toBeNull();
			expect(facts.cons).toEqual([]);
			expect(facts.consSpans).toBeNull();
		});
	});

	describe('one: a source in elements, full', () => {
		const origin = fromSource('(define x 1)');
		const facts = (): ReturnType<typeof gatherSourceFacts> =>
			gatherSourceFacts(origin, 'elements', 'full');

		it('hands back the skim’s own tree, spans and failures', () => {
			expect(facts().tree).toBe(origin.skim.tree);
			expect(facts().spans).toBe(origin.skim.spans);
			expect(facts().failures).toBe(origin.skim.failures);
			expect(facts().source).toBe('(define x 1)');
			expect(facts().shape).toBe('elements');
		});

		it('classifies the leaves in the elements grammar', () => {
			expect(facts().kinds).toEqual(
				classifyLeaves(origin.source, origin.skim.tree, origin.skim.spans),
			);
			expect(facts().kinds['$.0.0']).toEqual({
				lexical: 'symbol',
				special: true,
			});
			expect(facts().kinds['$.0.2']?.lexical).toBe('integer');
		});

		it('reads the cons shape from the source, with its spans', () => {
			expect(facts().cons).toEqual(skimCons('(define x 1)').tree);
			expect(facts().consSpans).toEqual(skimCons('(define x 1)').spans);
		});
	});

	describe('one: a dotted source in elements, full', () => {
		it('reads the cons shape as written, not derived from the elements tree', () => {
			const origin = fromSource('(1 . 2)');
			const facts = gatherSourceFacts(origin, 'elements', 'full');
			expect(facts.cons).toEqual(skimCons('(1 . 2)').tree);
			expect(facts.cons).not.toEqual(consFromTree(origin.skim.tree));
		});
	});

	describe('many: a source in cons, full', () => {
		it('draws the cons tree re-shaped, with its spans re-keyed', () => {
			const read = skimCons('(define x 1)');
			const facts = gatherSourceFacts(
				fromSource('(define x 1)'),
				'cons',
				'full',
			);
			expect(facts.tree).toEqual([['define', ['x', ['1', '()']]]]);
			expect(facts.tree).toEqual(consAsSexp(read.tree));
			expect(facts.spans).toEqual(consSpansAsSpans(read.spans));
			expect(facts.cons).toEqual(read.tree);
			expect(facts.shape).toBe('cons');
		});

		it('keys each class at the crossed cons path', () => {
			const facts = gatherSourceFacts(
				fromSource('(define x 1)'),
				'cons',
				'full',
			);
			expect(facts.kinds['$.0.0']).toEqual({
				lexical: 'symbol',
				special: true,
			});
			expect(facts.kinds['$.0.1.0']?.lexical).toBe('symbol');
			expect(facts.kinds['$.0.1.1.0']?.lexical).toBe('integer');
			expect(facts.kinds['$.0.1']).toBeUndefined();
			expect(facts.kinds['$.0.2']).toBeUndefined();
		});

		it('keeps a head unspecial off the head: define in (list define)', () => {
			const facts = gatherSourceFacts(
				fromSource('(list define)'),
				'cons',
				'full',
			);
			expect(facts.kinds['$.0.1.0']).toEqual({
				lexical: 'symbol',
				special: false,
			});
		});

		it('leaves the synthesized terminator unclassed', () => {
			const facts = gatherSourceFacts(fromSource('(a b)'), 'cons', 'full');
			expect(facts.tree).toEqual([['a', ['b', '()']]]);
			expect(facts.kinds['$.0.1.1']).toBeUndefined();
			expect(
				Object.keys(facts.kinds).sort((a, b) => a.localeCompare(b)),
			).toEqual(['$.0.0', '$.0.1.0']);
		});

		it('leaves a written () unclassed, as its empty branch is in elements', () => {
			const facts = gatherSourceFacts(fromSource('(a ())'), 'cons', 'full');
			expect(facts.tree).toEqual([['a', ['()', '()']]]);
			expect(facts.kinds['$.0.1.0']).toBeUndefined();
			expect(Object.keys(facts.kinds)).toEqual(['$.0.0']);
		});

		it('never keys the dot, and keys the dotted tail at its cdr', () => {
			const facts = gatherSourceFacts(fromSource('(1 . 2)'), 'cons', 'full');
			expect(facts.tree).toEqual([['1', '2']]);
			expect(
				Object.keys(facts.kinds).sort((a, b) => a.localeCompare(b)),
			).toEqual(['$.0.0', '$.0.1']);
			expect(facts.kinds['$.0.1']?.lexical).toBe('integer');
		});
	});

	describe('boundaries: skeleton mode', () => {
		it('derives cons from the tree even where a source exists', () => {
			const origin = fromSource('(1 . 2)');
			const facts = gatherSourceFacts(origin, 'elements', 'skeleton');
			expect(facts.cons).toEqual(consFromTree(origin.skim.tree));
			expect(facts.cons).not.toEqual(skimCons('(1 . 2)').tree);
			expect(facts.consSpans).toBeNull();
		});

		it.each(['elements', 'cons'] as const)(
			'gives no classes under %s',
			(shape) => {
				expect(
					Object.keys(
						gatherSourceFacts(fromSource('(define x 1)'), shape, 'skeleton')
							.kinds,
					),
				).toEqual([]);
			},
		);

		it('under cons, draws the derived pairs with no spans', () => {
			const facts = gatherSourceFacts(
				fromSource('(1 . 2)'),
				'cons',
				'skeleton',
			);
			expect(facts.tree).toEqual([['1', ['.', ['2', '()']]]]);
			expect(facts.spans).toBeNull();
		});

		it('keeps the source, spans and failures the origin handed', () => {
			const origin = fromSource('(1 2');
			const facts = gatherSourceFacts(origin, 'elements', 'skeleton');
			expect(facts.source).toBe('(1 2');
			expect(facts.spans).toBe(origin.skim.spans);
			expect(facts.failures).toBe(origin.skim.failures);
			expect(facts.failures.length).toBeGreaterThan(0);
		});
	});

	describe('interfaces: a synthetic tree', () => {
		const tree: SexpSequence = [['define', 'x', ['f', 'y']]];

		it('in elements: its own tree, no spans, source, failures or classes', () => {
			const facts = gatherSourceFacts(synthetic(tree), 'elements', 'full');
			expect(facts.tree).toBe(tree);
			expect(facts.spans).toBeNull();
			expect(facts.source).toBeNull();
			expect(facts.failures).toEqual([]);
			expect(Object.isFrozen(facts.failures)).toBe(true);
			expect(Object.keys(facts.kinds)).toEqual([]);
			expect(facts.cons).toEqual(consFromTree(tree));
			expect(facts.consSpans).toBeNull();
		});

		it('in cons: the derived pairs re-shaped, no spans', () => {
			const facts = gatherSourceFacts(synthetic(tree), 'cons', 'full');
			expect(facts.tree).toEqual(consAsSexp(consFromTree(tree)));
			expect(facts.spans).toBeNull();
			expect(Object.keys(facts.kinds)).toEqual([]);
		});
	});

	describe('exceptions: a source that fails to read', () => {
		it('under cons with cons read, hands the cons skim’s failures', () => {
			const origin = fromSource('(1 . . 2)');
			const facts = gatherSourceFacts(origin, 'cons', 'full');
			expect(origin.skim.failures).toEqual([]);
			expect(facts.failures).toEqual(skimCons('(1 . . 2)').failures);
			expect(facts.failures.map((failure) => failure.cause)).toEqual([
				'misplaced-dot',
			]);
		});

		it('in elements, and under cons in skeleton, hands the handed skim’s own', () => {
			const origin = fromSource('(1 . . 2)');
			expect(gatherSourceFacts(origin, 'elements', 'full').failures).toBe(
				origin.skim.failures,
			);
			expect(gatherSourceFacts(origin, 'cons', 'skeleton').failures).toBe(
				origin.skim.failures,
			);
		});

		it('still draws a half-typed program', () => {
			const facts = gatherSourceFacts(fromSource('(a (b'), 'cons', 'full');
			expect(facts.tree.length).toBe(1);
			expect(facts.cons.length).toBe(1);
		});
	});

	describe('simple: the record itself', () => {
		it('is frozen', () => {
			const facts = gatherSourceFacts(fromSource('(a)'), 'cons', 'full');
			expect(Object.isFrozen(facts)).toBe(true);
			expect(Object.isFrozen(facts.kinds)).toBe(true);
		});

		it.each([
			['a source', 'elements'],
			['a source', 'cons'],
			['a synthetic tree', 'elements'],
			['a synthetic tree', 'cons'],
		] as const)(
			'keeps kinds on a null prototype, from %s under %s',
			(from, shape) => {
				const origin =
					from === 'a source' ? fromSource('(a)') : synthetic([['a']]);
				const { kinds } = gatherSourceFacts(origin, shape, 'full');
				expect(Object.getPrototypeOf(kinds)).toBeNull();
			},
		);

		it('leaves the origin unchanged', () => {
			const origin = fromSource('(a (b c))');
			const before = JSON.stringify(origin);
			gatherSourceFacts(origin, 'cons', 'full');
			expect(JSON.stringify(origin)).toBe(before);
		});

		it('leaves an unfrozen synthetic tree unfrozen', () => {
			const tree: SexpSequence = [['define', 'x', ['f', 'y']]];
			gatherSourceFacts(synthetic(tree), 'elements', 'full');
			expect(Object.isFrozen(tree)).toBe(false);
		});
	});
});
