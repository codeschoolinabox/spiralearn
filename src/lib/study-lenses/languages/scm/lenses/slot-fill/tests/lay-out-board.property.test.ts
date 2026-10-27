import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type { Sexp, SexpSequence } from '../../../lib/skimming/types.js';
import layOutBoard from '../lay-out-board.js';

const trees = () => {
	const { tree } = fc.letrec<{ tree: Sexp }>((tie) => ({
		tree: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			fc.constantFrom('x', "'", '`', ',', ',@', '.', 'define', '▁', '"a b"'),
			fc.array(tie('tree'), { maxLength: 4 }),
		),
	}));
	return fc.array(tree, { maxLength: 4 }) as fc.Arbitrary<SexpSequence>;
};

const leavesOf = (sequence: SexpSequence): number =>
	JSON.stringify(sequence).match(/"(?:[^"\\]|\\.)*"/g)?.length ?? 0;

describe.skip('layOutBoard — properties', () => {
	it('draws one leaf or slot item per leaf of the tree', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				expect(
					layOutBoard(tree, [], []).filter(
						(item) => item.kind === 'leaf' || item.kind === 'slot',
					),
				).toHaveLength(leavesOf(tree));
			}),
		);
	});

	it('draws as many closing brackets as opening ones', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const items = layOutBoard(tree, [], []);
				expect(items.filter((item) => item.kind === 'close')).toHaveLength(
					items.filter((item) => item.kind === 'open').length,
				);
			}),
		);
	});

	it('draws one break fewer than there are top-level forms', () => {
		fc.assert(
			fc.property(
				trees().filter((tree) => tree.length > 0),
				(tree) => {
					expect(
						layOutBoard(tree, [], []).filter((item) => item.kind === 'break'),
					).toHaveLength(tree.length - 1);
				},
			),
		);
	});

	it('never gives an open slot item a text', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const paths = layOutBoard(tree, [], [])
					.filter((item) => item.kind === 'leaf')
					.map((item) => item.path);
				expect(
					layOutBoard(tree, paths, []).some(
						(item) => item.kind === 'slot' && 'text' in item,
					),
				).toBe(false);
			}),
		);
	});
});
