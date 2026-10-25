import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import sexpAt from '../../../lib/shapes/sexp-at.js';
import walkSexps from '../../../lib/shapes/walk-sexps.js';
import type { Sexp, SexpPath } from '../../../lib/skimming/types.js';
import blankTree from '../blank-tree.js';
import BLANK from '../blank.js';
import type Puzzle from '../types/puzzle.js';

// Each board is an arbitrary tree, some of its leaves lifted and some of
// those filled. The leaves' paths come from `walkSexps`, the region's own
// walk, so no function of this module builds the board it is judged on.
type Board = {
	puzzle: Puzzle;
	filledPaths: SexpPath[];
	openPaths: SexpPath[];
	otherPaths: SexpPath[];
};

type Leaf = { path: SexpPath; text: string };

function boards(): fc.Arbitrary<Board> {
	const { sequence } = fc.letrec<{
		sexp: Sexp;
		branch: Sexp[];
		sequence: Sexp[];
	}>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small' },
			fc.oneof(
				fc.constantFrom(
					'x',
					'x',
					'*',
					"'",
					'.',
					',@',
					'car',
					'▁',
					'constructor',
				),
				fc.string({ unit: 'binary', maxLength: 6 }),
			),
			tie('branch'),
		),
		branch: fc.array(tie('sexp'), { maxLength: 12 }),
		sequence: fc.array(tie('sexp'), { maxLength: 4 }),
	}));
	return sequence.chain((tree) => liftedFrom(tree, leavesOf(tree)));
}

function leavesOf(tree: Sexp[]): Leaf[] {
	const leaves: Leaf[] = [];
	walkSexps(tree, (sexp, path) => {
		leaves.push(...(typeof sexp === 'string' ? [{ path, text: sexp }] : []));
	});
	return leaves;
}

function liftedFrom(tree: Sexp[], leaves: Leaf[]): fc.Arbitrary<Board> {
	return fc
		.subarray(leaves)
		.chain((slots) =>
			fc.subarray(slots).map((filled) => boardOf(tree, leaves, slots, filled)),
		);
}

function boardOf(
	tree: Sexp[],
	leaves: Leaf[],
	slots: Leaf[],
	filled: Leaf[],
): Board {
	const filledPaths = filled.map((slot) => slot.path);
	const openPaths = slots
		.map((slot) => slot.path)
		.filter((path) => !filledPaths.includes(path));
	return {
		puzzle: {
			tree,
			slots,
			bank: slots.map((slot, index) => ({
				id: `chip-${index}`,
				text: slot.text,
			})),
			candidateCount: leaves.length,
		},
		filledPaths,
		openPaths,
		otherPaths: leaves
			.map((leaf) => leaf.path)
			.filter((path) => !openPaths.includes(path)),
	};
}

describe.skip('blankTree — properties', () => {
	it('every open slot reads as the blank', () => {
		fc.assert(
			fc.property(boards(), ({ puzzle, filledPaths, openPaths }) => {
				const blanked = blankTree(puzzle, {
					filled: Object.fromEntries(
						filledPaths.map((path) => [path, 'chip-0']),
					),
					refused: 0,
				});
				expect(openPaths.every((path) => sexpAt(blanked, path) === BLANK)).toBe(
					true,
				);
			}),
		);
	});

	it('every other leaf reads as the tree has it', () => {
		fc.assert(
			fc.property(boards(), ({ puzzle, filledPaths, otherPaths }) => {
				const blanked = blankTree(puzzle, {
					filled: Object.fromEntries(
						filledPaths.map((path) => [path, 'chip-0']),
					),
					refused: 0,
				});
				expect(
					otherPaths.every(
						(path) => sexpAt(blanked, path) === sexpAt(puzzle.tree, path),
					),
				).toBe(true);
			}),
		);
	});

	it('the blanked tree has the tree’s shape: the same paths, branch for branch', () => {
		fc.assert(
			fc.property(boards(), ({ puzzle, filledPaths }) => {
				const blanked = blankTree(puzzle, {
					filled: Object.fromEntries(
						filledPaths.map((path) => [path, 'chip-0']),
					),
					refused: 0,
				});
				const shape: string[] = [];
				const expected: string[] = [];
				walkSexps(blanked, (sexp, path) => {
					shape.push(`${path}:${typeof sexp}`);
				});
				walkSexps(puzzle.tree, (sexp, path) => {
					expected.push(`${path}:${typeof sexp}`);
				});
				expect(shape).toEqual(expected);
			}),
		);
	});

	it('no open slot → the tree itself', () => {
		fc.assert(
			fc.property(boards(), ({ puzzle }) => {
				expect(
					blankTree(puzzle, {
						filled: Object.fromEntries(
							puzzle.slots.map((slot) => [slot.path, 'chip-0']),
						),
						refused: 0,
					}),
				).toBe(puzzle.tree);
			}),
		);
	});
});
