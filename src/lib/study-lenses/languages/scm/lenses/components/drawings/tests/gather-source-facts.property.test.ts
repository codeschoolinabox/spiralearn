import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import classifyLeaves from '../../../../lib/shapes/classify-leaves.js';
import consFromTree from '../../../../lib/shapes/cons-from-tree.js';
import crossPath from '../../../../lib/shapes/cross-path.js';
import sexpAt from '../../../../lib/shapes/sexp-at.js';
import skimCons from '../../../../lib/skimming/skim-cons.js';
import skim from '../../../../lib/skimming/skim.js';
import type {
	Sexp,
	SexpSequence,
	SpansByPath,
} from '../../../../lib/skimming/types.js';
import gatherSourceFacts from '../gather-source-facts.js';

const PIECES = [
	'(',
	')',
	'[',
	']',
	' ',
	'\n',
	'.',
	"'",
	'`',
	',',
	'a',
	'1',
	'2.5',
	'#t',
	'"s"',
	'define',
	'lambda',
	'#;',
	'; c\n',
	'()',
];

function sources(): fc.Arbitrary<string> {
	return fc
		.array(fc.constantFrom(...PIECES), { maxLength: 24 })
		.map((pieces) => pieces.join(''));
}

function trees(): fc.Arbitrary<SexpSequence> {
	const { sexp } = fc.letrec<{ sexp: Sexp }>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			fc.constantFrom('a', 'define', '1', '.', '()'),
			fc.array(tie('sexp'), { maxLength: 4 }),
		),
	}));
	return fc.array(sexp, { maxLength: 4 });
}

function shapes(): fc.Arbitrary<'elements' | 'cons'> {
	return fc.constantFrom('elements' as const, 'cons' as const);
}

function modes(): fc.Arbitrary<'full' | 'skeleton'> {
	return fc.constantFrom('full' as const, 'skeleton' as const);
}

describe.skip('gatherSourceFacts properties', () => {
	it('never throws on any string, in any shape and mode', () => {
		fc.assert(
			fc.property(
				fc.string({ unit: 'binary' }),
				shapes(),
				modes(),
				(s, sh, m) => {
					expect(
						gatherSourceFacts({ source: s, skim: skim(s) }, sh, m).shape,
					).toBe(sh);
				},
			),
		);
	});

	it('echoes the shape and the source, and hands the drawn skim’s failures', () => {
		fc.assert(
			fc.property(sources(), shapes(), modes(), (source, shape, mode) => {
				const read = skim(source);
				const facts = gatherSourceFacts({ source, skim: read }, shape, mode);
				const expected =
					shape === 'cons' && mode === 'full'
						? skimCons(source).failures
						: read.failures;
				expect(facts.shape).toBe(shape);
				expect(facts.source).toBe(source);
				expect(facts.failures).toEqual(expected);
			}),
		);
	});

	it('consSpans is null exactly when the cons shape was derived', () => {
		fc.assert(
			fc.property(sources(), shapes(), modes(), (source, shape, mode) => {
				const read = skim(source);
				const facts = gatherSourceFacts({ source, skim: read }, shape, mode);
				expect(facts.consSpans === null).toBe(mode === 'skeleton');
			}),
		);
	});

	it('in skeleton mode the cons shape is derived from the tree', () => {
		fc.assert(
			fc.property(sources(), shapes(), (source, shape) => {
				const read = skim(source);
				expect(
					gatherSourceFacts({ source, skim: read }, shape, 'skeleton').cons,
				).toEqual(consFromTree(read.tree));
			}),
		);
	});

	it('in skeleton mode no class is given, in either shape', () => {
		fc.assert(
			fc.property(sources(), shapes(), (source, shape) => {
				const facts = gatherSourceFacts(
					{ source, skim: skim(source) },
					shape,
					'skeleton',
				);
				expect(Object.keys(facts.kinds)).toEqual([]);
			}),
		);
	});

	it('under cons in skeleton mode no span is given', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				expect(
					gatherSourceFacts({ source, skim: skim(source) }, 'cons', 'skeleton')
						.spans,
				).toBeNull();
			}),
		);
	});

	it('in elements, full, the classes are the elements classification', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const read = skim(source);
				const facts = gatherSourceFacts(
					{ source, skim: read },
					'elements',
					'full',
				);
				expect({ ...facts.kinds }).toEqual({
					...classifyLeaves(source, read.tree, read.spans),
				});
			}),
		);
	});

	it('under cons, full, every class sits on a cons leaf', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const facts = gatherSourceFacts(
					{ source, skim: skim(source) },
					'cons',
					'full',
				);
				const keys = Object.keys(facts.kinds);
				expect(keys.map((p) => typeof sexpAt(facts.tree, p))).toEqual(
					keys.map(() => 'string'),
				);
			}),
		);
	});

	it('under cons, full, every class is its element answer’s', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const read = skim(source);
				const elements = { tree: read.tree, spans: read.spans };
				const byElements = classifyLeaves(source, read.tree, read.spans);
				const facts = gatherSourceFacts({ source, skim: read }, 'cons', 'full');
				const cons = {
					tree: facts.tree,
					spans: facts.spans ?? ({} satisfies SpansByPath),
				};
				const answers = Object.keys(facts.kinds).map((p) => {
					const back = crossPath(p, cons, elements);
					return back.kind === 'crossed' ? byElements[back.path] : back;
				});
				expect(answers).toEqual(Object.values(facts.kinds));
			}),
		);
	});

	it('under cons, full, every element class that crosses is kept', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const read = skim(source);
				const elements = { tree: read.tree, spans: read.spans };
				const facts = gatherSourceFacts({ source, skim: read }, 'cons', 'full');
				const cons = {
					tree: facts.tree,
					spans: facts.spans ?? ({} satisfies SpansByPath),
				};
				const crossed = Object.keys(
					classifyLeaves(source, read.tree, read.spans),
				).flatMap((p) => {
					const c = crossPath(p, elements, cons);
					return c.kind === 'crossed' ? [c.path] : [];
				});
				expect(crossed.filter((p) => facts.kinds[p] === undefined)).toEqual([]);
			}),
		);
	});

	it('a synthetic tree has no source, spans, failures or classes, in any shape and mode', () => {
		fc.assert(
			fc.property(trees(), shapes(), modes(), (tree, shape, mode) => {
				const facts = gatherSourceFacts({ source: null, tree }, shape, mode);
				expect(facts.source).toBeNull();
				expect(facts.spans).toBeNull();
				expect(facts.failures).toEqual([]);
				expect(Object.keys(facts.kinds)).toEqual([]);
				expect(facts.cons).toEqual(consFromTree(tree));
				expect(facts.consSpans).toBeNull();
			}),
		);
	});

	it('a synthetic tree in elements is handed back as itself', () => {
		fc.assert(
			fc.property(trees(), modes(), (tree, mode) => {
				expect(
					gatherSourceFacts({ source: null, tree }, 'elements', mode).tree,
				).toBe(tree);
			}),
		);
	});

	it('is pure: the same arguments give equal facts', () => {
		fc.assert(
			fc.property(sources(), shapes(), modes(), (source, shape, mode) => {
				const origin = { source, skim: skim(source) };
				expect(gatherSourceFacts(origin, shape, mode)).toEqual(
					gatherSourceFacts(origin, shape, mode),
				);
			}),
		);
	});
});
