import { describe, expect, it } from 'vitest';

import type LeafClass from '../../../../../lib/shapes/types/leaf-class.js';
import type LeavesByPath from '../../../../../lib/shapes/types/leaves-by-path.js';
import type { Sexp, SexpPath } from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';
import type Mark from '../../types/mark.js';
import faceTree from '../face-tree.js';
import type FacedTree from '../types/faced-tree.js';
import type TreeFace from '../types/tree-face.js';
import type TreeRoot from '../types/tree-root.js';

type Properties = Parameters<typeof faceTree>[1];

const BLANK = '▁▁▁▁';
const HEADLESS = '⟨ ⟩';

function properties(overrides: Partial<Properties> = {}): Properties {
	return {
		mode: 'full',
		annotations: [],
		kinds: kindsOf({}),
		expandAbbreviations: false,
		hovered: null,
		selected: null,
		...overrides,
	};
}

function kindsOf(entries: Record<SexpPath, LeafClass>): LeavesByPath {
	return Object.assign(Object.create(null) as Record<SexpPath, LeafClass>, {
		...entries,
	});
}

function roots(...sexps: Sexp[]): TreeRoot[] {
	return sexps.map((sexp, index) => ({ sexp, path: `$.${index}` }));
}

function blank(path: SexpPath): Annotation {
	return { as: 'blank', target: { kind: 'at', path } };
}

function mark(as: Mark, path: SexpPath): Annotation {
	return { as, target: { kind: 'at', path } };
}

function ghost(as: Mark, parent: SexpPath, index: number): Annotation {
	return { as, target: { kind: 'before', parent, index } };
}

function face(overrides: Partial<TreeFace>): TreeFace {
	return {
		label: 'x',
		role: 'leaf',
		isHead: false,
		arity: null,
		wash: 0,
		lexical: null,
		special: false,
		mark: null,
		hovered: null,
		selected: null,
		...overrides,
	};
}

/** Every node in the walk's order, flattened, for lookups by id. */
function flat(faced: FacedTree): FacedTree[number][] {
	return faced.flatMap((node) => [node, ...flat(node.children)]);
}

function at(faced: FacedTree, id: string): FacedTree[number] | undefined {
	return flat(faced).find((node) => node.id === id);
}

function ids(faced: FacedTree): string[] {
	return flat(faced).map((node) => node.id);
}

// (define (square x) (* x x))
const SQUARE: Sexp = ['define', ['square', 'x'], ['*', 'x', 'x']];

describe('faceTree', () => {
	describe('zero', () => {
		it('no roots face nothing', () => {
			expect(faceTree([], properties())).toEqual([]);
		});

		it('the empty result is frozen', () => {
			expect(Object.isFrozen(faceTree([], properties()))).toBe(true);
		});
	});

	describe('one', () => {
		it('a lone leaf is a leaf face at depth 0, its id its path', () => {
			expect(faceTree(roots('x'), properties())).toEqual([
				{ id: '$.0', face: face({ label: 'x' }), children: [] },
			]);
		});

		it('a lone leaf keeps its own text as its label', () => {
			expect(at(faceTree(roots('car'), properties()), '$.0')?.face.label).toBe(
				'car',
			);
		});

		it('the empty branch is the empty face: () with no pill', () => {
			expect(faceTree(roots([]), properties())).toEqual([
				{
					id: '$.0',
					face: face({ label: '()', role: 'empty' }),
					children: [],
				},
			]);
		});

		it("the cons shape's leaf '()' takes the same empty face", () => {
			expect(faceTree(roots('()'), properties())).toEqual(
				faceTree(roots([]), properties()),
			);
		});

		it('a headed form says its head, counts its elements and faces each', () => {
			const faced = faceTree(roots(['f', 'x']), properties());
			expect(faced).toEqual([
				{
					id: '$.0',
					face: face({ label: 'f', role: 'headed', arity: 2 }),
					children: [
						{
							id: '$.0.0',
							face: face({ label: 'f', isHead: true, wash: 1 }),
							children: [],
						},
						{ id: '$.0.1', face: face({ label: 'x', wash: 1 }), children: [] },
					],
				},
			]);
		});
	});

	describe('many', () => {
		it('faces every node depth first, in source order, each id a path', () => {
			expect(ids(faceTree(roots(SQUARE, 'y'), properties()))).toEqual([
				'$.0',
				'$.0.0',
				'$.0.1',
				'$.0.1.0',
				'$.0.1.1',
				'$.0.2',
				'$.0.2.0',
				'$.0.2.1',
				'$.0.2.2',
				'$.1',
			]);
		});

		it('each node washes by its depth', () => {
			const faced = faceTree(roots(SQUARE), properties());
			expect(at(faced, '$.0')?.face.wash).toBe(0);
			expect(at(faced, '$.0.1')?.face.wash).toBe(1);
			expect(at(faced, '$.0.1.1')?.face.wash).toBe(2);
		});

		it('every element 0 is a head, and nothing else is', () => {
			const heads = flat(faceTree(roots(SQUARE), properties()))
				.filter((node) => node.face.isHead)
				.map((node) => node.id);
			expect(heads).toEqual(['$.0.0', '$.0.1.0', '$.0.2.0']);
		});

		it('a form whose head is a branch is headless: ⟨ ⟩, its pill still counted', () => {
			const faced = faceTree(roots([['f', 'x'], 'y']), properties());
			expect(at(faced, '$.0')?.face).toEqual(
				face({ label: HEADLESS, role: 'headless', arity: 2 }),
			);
			expect(at(faced, '$.0.0')?.face).toEqual(
				face({ label: 'f', role: 'headed', arity: 2, isHead: true, wash: 1 }),
			);
		});

		it('a form whose head is the empty list is headless, in both shapes', () => {
			expect(
				at(faceTree(roots([[], '1']), properties()), '$.0')?.face.role,
			).toBe('headless');
			expect(
				at(faceTree(roots(['()', ['1', '()']]), properties()), '$.0')?.face
					.role,
			).toBe('headless');
		});

		it('the cons shape draws by the same rules: a pair is a two-element form', () => {
			// (1 2) under cons: ('1' . ('2' . '()'))
			const faced = faceTree(roots(['1', ['2', '()']]), properties());
			expect(at(faced, '$.0')?.face).toEqual(
				face({ label: '1', role: 'headed', arity: 2 }),
			);
			expect(at(faced, '$.0.1.1')?.face).toEqual(
				face({ label: '()', role: 'empty', wash: 2 }),
			);
		});

		it('a leaf takes its hue and underline from kinds at its own path', () => {
			const kinds = kindsOf({
				'$.0.1': { lexical: 'integer', special: false },
			});
			expect(
				at(faceTree(roots(['f', '1']), properties({ kinds })), '$.0.1')?.face,
			).toEqual(face({ label: '1', wash: 1, lexical: 'integer' }));
		});

		it("a headed box takes its head child's hue and underline", () => {
			const kinds = kindsOf({
				'$.0': { lexical: 'string', special: false },
				'$.0.0': { lexical: 'symbol', special: true },
			});
			const faced = faceTree(roots(SQUARE), properties({ kinds }));
			expect(at(faced, '$.0')?.face.lexical).toBe('symbol');
			expect(at(faced, '$.0')?.face.special).toBe(true);
			expect(at(faced, '$.0.0')?.face.special).toBe(true);
		});

		it('a leaf kinds has no entry for is plain', () => {
			const kinds = kindsOf({ '$.0.0': { lexical: 'symbol', special: true } });
			const faced = faceTree(roots(SQUARE), properties({ kinds }));
			expect(at(faced, '$.0.2')?.face.lexical).toBeNull();
			expect(at(faced, '$.0.2.1')?.face.special).toBe(false);
		});

		it('a headless box takes no hue, even with kinds at its own path', () => {
			const kinds = kindsOf({ '$.0': { lexical: 'symbol', special: true } });
			const box = at(
				faceTree(roots([['f'], 'y']), properties({ kinds })),
				'$.0',
			);
			expect(box?.face.lexical).toBeNull();
			expect(box?.face.special).toBe(false);
		});
	});

	describe('boundaries', () => {
		it('the wash stops at 5', () => {
			const deep: Sexp = ['a', ['b', ['c', ['d', ['e', ['f', ['g']]]]]]];
			const washes = flat(faceTree(roots(deep), properties()))
				.filter((node) => !node.face.isHead)
				.map((node) => node.face.wash);
			expect(washes).toEqual([0, 1, 2, 3, 4, 5, 5]);
		});

		it('a focused root washes from 0 and keeps its real path', () => {
			const faced = faceTree(
				[{ sexp: ['*', 'x', 'x'], path: '$.0.2' }],
				properties(),
			);
			expect(ids(faced)).toEqual(['$.0.2', '$.0.2.0', '$.0.2.1', '$.0.2.2']);
			expect(at(faced, '$.0.2')?.face.wash).toBe(0);
			expect(at(faced, '$.0.2.1')?.face.wash).toBe(1);
		});

		it("a root kept as '$.0.' is depth 0, counted by the walk, not the text", () => {
			const faced = faceTree(
				[{ sexp: ['f', 'x'], path: '$.0.' }],
				properties(),
			);
			expect(ids(faced)).toEqual(['$.0.', '$.0..0', '$.0..1']);
			expect(faced[0]?.face.wash).toBe(0);
			expect(at(faced, '$.0..1')?.face.wash).toBe(1);
		});

		it('a root is never a head, even when its path is an element 0', () => {
			const faced = faceTree([{ sexp: 'f', path: '$.0.0' }], properties());
			expect(faced[0]?.face.isHead).toBe(false);
		});

		it('a leaf of 18 characters is whole; one of 19 is cut to 18', () => {
			const faced = faceTree(
				roots('abcdefghijklmnopqr', 'abcdefghijklmnopqrs'),
				properties(),
			);
			expect(at(faced, '$.0')?.face.label).toBe('abcdefghijklmnopqr');
			expect(at(faced, '$.1')?.face.label).toBe('abcdefghijklmnopq…');
		});

		it('a box says a head of 14 whole and cuts one of 15 to 14, its head child to 18', () => {
			const faced = faceTree(
				roots(['abcdefghijklmn', 'x'], ['abcdefghijklmno', 'x']),
				properties(),
			);
			expect(at(faced, '$.0')?.face.label).toBe('abcdefghijklmn');
			expect(at(faced, '$.1')?.face.label).toBe('abcdefghijklm…');
			expect(at(faced, '$.1.0')?.face.label).toBe('abcdefghijklmno');
		});

		it('control whitespace in a label shows as glyphs', () => {
			expect(
				at(faceTree(roots('"a\nb\tc"'), properties()), '$.0')?.face.label,
			).toBe('"a␊b␉c"');
		});

		it('sugar heads are spelled out by name only when asked, box and head child alike', () => {
			const quoted: Sexp = ["'", 'x'];
			const plain = faceTree(roots(quoted), properties());
			const named = faceTree(
				roots(quoted),
				properties({ expandAbbreviations: true }),
			);
			expect(at(plain, '$.0')?.face.label).toBe("'");
			expect(at(named, '$.0')?.face.label).toBe('quote');
			expect(at(named, '$.0.0')?.face.label).toBe('quote');
			expect(at(named, '$.0.1')?.face.label).toBe('x');
		});

		it('a head child keeps its sugar as typed when no expansion is asked', () => {
			expect(
				at(faceTree(roots(["'", 'x']), properties()), '$.0.0')?.face.label,
			).toBe("'");
		});

		it('a sugar leaf that is no head keeps its sugar as typed, expansion asked', () => {
			expect(
				at(
					faceTree(
						roots(['f', "'"]),
						properties({ expandAbbreviations: true }),
					),
					'$.0.1',
				)?.face.label,
			).toBe("'");
		});
	});

	describe('skeleton', () => {
		const kinds = kindsOf({
			'$.0.0': { lexical: 'symbol', special: true },
			'$.0.1.1': { lexical: 'symbol', special: false },
		});

		it('every leaf is a dot, every box only its pill, and nothing is coloured', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ mode: 'skeleton', kinds }),
			);
			expect(at(faced, '$.0')?.face).toEqual(
				face({ label: '', role: 'headed', arity: 3 }),
			);
			expect(at(faced, '$.0.0')?.face).toEqual(
				face({ label: '•', isHead: true, wash: 1 }),
			);
			expect(at(faced, '$.0.1.1')?.face).toEqual(face({ label: '•', wash: 2 }));
		});

		it('a headless box is empty of words too', () => {
			const faced = faceTree(
				roots([['f'], 'y']),
				properties({ mode: 'skeleton' }),
			);
			expect(at(faced, '$.0')?.face.label).toBe('');
			expect(at(faced, '$.0')?.face.role).toBe('headless');
		});

		it('the empty list keeps its () face, never a dot', () => {
			const faced = faceTree(roots([], '()'), properties({ mode: 'skeleton' }));
			expect(faced.map((node) => node.face.label)).toEqual(['()', '()']);
		});

		it('sugar is not spelled out where no lexeme is shown', () => {
			const faced = faceTree(
				roots(["'", 'x']),
				properties({ mode: 'skeleton', expandAbbreviations: true }),
			);
			expect(at(faced, '$.0.0')?.face.label).toBe('•');
		});
	});

	describe('blanks', () => {
		it('a blanked leaf is a dashed placeholder whatever its length', () => {
			const faced = faceTree(
				roots(['f', 'x', 'a-very-long-name']),
				properties({ annotations: [blank('$.0.1'), blank('$.0.2')] }),
			);
			expect(at(faced, '$.0.1')?.face).toEqual(
				face({ label: BLANK, role: 'blank', wash: 1 }),
			);
			expect(at(faced, '$.0.2')?.face).toEqual(at(faced, '$.0.1')?.face);
		});

		it('a blanked leaf shows no hue', () => {
			const kinds = kindsOf({
				'$.0.1': { lexical: 'integer', special: false },
			});
			const faced = faceTree(
				roots(['f', '1']),
				properties({ kinds, annotations: [blank('$.0.1')] }),
			);
			expect(at(faced, '$.0.1')?.face.lexical).toBeNull();
		});

		it('a blanked branch has no children and no pill, like a blanked leaf', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [blank('$.0.2')] }),
			);
			expect(at(faced, '$.0.2')).toEqual({
				id: '$.0.2',
				face: face({ label: BLANK, role: 'blank', wash: 1 }),
				children: [],
			});
			expect(at(faced, '$.0.2.0')).toBeUndefined();
		});

		it('a blanked root is one blank', () => {
			expect(
				faceTree(roots(SQUARE), properties({ annotations: [blank('$.0')] })),
			).toEqual([
				{
					id: '$.0',
					face: face({ label: BLANK, role: 'blank' }),
					children: [],
				},
			]);
		});

		it('a blanked head blanks its box: label and hue, the box still headed', () => {
			const kinds = kindsOf({ '$.0.0': { lexical: 'symbol', special: true } });
			const faced = faceTree(
				roots(SQUARE),
				properties({ kinds, annotations: [blank('$.0.0')] }),
			);
			expect(at(faced, '$.0')?.face).toEqual(
				face({ label: BLANK, role: 'headed', arity: 3 }),
			);
			expect(at(faced, '$.0.0')?.face).toEqual(
				face({ label: BLANK, role: 'blank', isHead: true, wash: 1 }),
			);
		});

		it('a blanked branch head leaves a headless box as it was', () => {
			const faced = faceTree(
				roots([['f', 'x'], 'y']),
				properties({ annotations: [blank('$.0.0')] }),
			);
			expect(at(faced, '$.0')?.face.label).toBe(HEADLESS);
		});

		it('a blank on the empty list is a blank', () => {
			expect(
				faceTree(roots([]), properties({ annotations: [blank('$.0')] }))[0]
					?.face.role,
			).toBe('blank');
		});

		it('a blank outranks skeleton mode, and a blanked head’s box still says nothing', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({
					mode: 'skeleton',
					annotations: [blank('$.0.0'), blank('$.0.1.1')],
				}),
			);
			expect(at(faced, '$.0.1.1')?.face).toEqual(
				face({ label: BLANK, role: 'blank', wash: 2 }),
			);
			expect(at(faced, '$.0')?.face.label).toBe('');
		});

		it('a blank on a path outside the roots changes nothing', () => {
			expect(
				faceTree(roots(SQUARE), properties({ annotations: [blank('$.1')] })),
			).toEqual(faceTree(roots(SQUARE), properties()));
		});
	});

	describe('marks', () => {
		it('a mark at a node fills its mark slot, and no other', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [mark('wrong', '$.0.1.1')] }),
			);
			expect(at(faced, '$.0.1.1')?.face.mark).toBe('wrong');
			expect(
				flat(faced).filter((node) => node.face.mark !== null),
			).toHaveLength(1);
		});

		it('a mark changes only its own mark slot', () => {
			const marked = faceTree(
				roots(SQUARE),
				properties({ annotations: [mark('wrong', '$.0.1')] }),
			);
			expect(at(marked, '$.0.1')?.face).toEqual({
				...at(faceTree(roots(SQUARE), properties()), '$.0.1')?.face,
				mark: 'wrong',
			});
		});

		it('two marks on one node: the last in the list wins', () => {
			const first = faceTree(
				roots(SQUARE),
				properties({
					annotations: [mark('right', '$.0.1'), mark('dim', '$.0.1')],
				}),
			);
			const second = faceTree(
				roots(SQUARE),
				properties({
					annotations: [mark('dim', '$.0.1'), mark('right', '$.0.1')],
				}),
			);
			expect(at(first, '$.0.1')?.face.mark).toBe('dim');
			expect(at(second, '$.0.1')?.face.mark).toBe('right');
		});

		it('a blank and a mark on one node both apply', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [mark('target', '$.0.2'), blank('$.0.2')] }),
			);
			expect(at(faced, '$.0.2')?.face.role).toBe('blank');
			expect(at(faced, '$.0.2')?.face.mark).toBe('target');
		});

		it('a mark under a blanked branch draws nothing', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [blank('$.0.2'), mark('wrong', '$.0.2.1')] }),
			);
			expect(flat(faced).some((node) => node.face.mark !== null)).toBe(false);
		});

		it('a mark outside a focused root draws nothing', () => {
			const faced = faceTree(
				[{ sexp: ['*', 'x', 'x'], path: '$.0.2' }],
				properties({ annotations: [mark('wrong', '$.0.1')] }),
			);
			expect(flat(faced).some((node) => node.face.mark !== null)).toBe(false);
		});
	});

	describe('ghosts', () => {
		it('a ghost is spliced before the child at its index, keyed parent~index', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [ghost('target', '$.0', 2)] }),
			);
			expect(at(faced, '$.0')?.children.map((child) => child.id)).toEqual([
				'$.0.0',
				'$.0.1',
				'$.0~2',
				'$.0.2',
			]);
			expect(at(faced, '$.0~2')).toEqual({
				id: '$.0~2',
				face: face({ label: '', role: 'ghost', wash: 1, mark: 'target' }),
				children: [],
			});
		});

		it('a ghost does not count toward its parent’s pill', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [ghost('target', '$.0', 1)] }),
			);
			expect(at(faced, '$.0')?.face.arity).toBe(3);
		});

		it('a ghost at the element count goes after the last child', () => {
			const faced = faceTree(
				roots(['f', 'x']),
				properties({ annotations: [ghost('wrong', '$.0', 2)] }),
			);
			expect(at(faced, '$.0')?.children.map((child) => child.id)).toEqual([
				'$.0.0',
				'$.0.1',
				'$.0~2',
			]);
		});

		it('a ghost before the head leaves the head a head', () => {
			const faced = faceTree(
				roots(['f', 'x']),
				properties({ annotations: [ghost('target', '$.0', 0)] }),
			);
			expect(at(faced, '$.0')?.children.map((child) => child.id)).toEqual([
				'$.0~0',
				'$.0.0',
				'$.0.1',
			]);
			expect(at(faced, '$.0~0')?.face.isHead).toBe(false);
			expect(at(faced, '$.0.0')?.face.isHead).toBe(true);
			expect(at(faced, '$.0')?.face.label).toBe('f');
		});

		it('ghosts at two positions each take their own place', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({
					annotations: [ghost('wrong', '$.0', 3), ghost('target', '$.0', 1)],
				}),
			);
			expect(at(faced, '$.0')?.children.map((child) => child.id)).toEqual([
				'$.0.0',
				'$.0~1',
				'$.0.1',
				'$.0.2',
				'$.0~3',
			]);
		});

		it('two ghosts at one position are one, its mark the last one’s', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({
					annotations: [ghost('wrong', '$.0', 1), ghost('dim', '$.0', 1)],
				}),
			);
			expect(
				at(faced, '$.0')?.children.filter(
					(child) => child.face.role === 'ghost',
				),
			).toHaveLength(1);
			expect(at(faced, '$.0~1')?.face.mark).toBe('dim');
		});

		it('a ghost deeper down washes one below its parent', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [ghost('target', '$.0.2', 1)] }),
			);
			expect(at(faced, '$.0.2~1')?.face.wash).toBe(2);
		});

		it('a ghost in a headless form is spliced as anywhere', () => {
			const faced = faceTree(
				roots([['f'], 'y']),
				properties({ annotations: [ghost('target', '$.0', 1)] }),
			);
			expect(at(faced, '$.0~1')?.face.role).toBe('ghost');
		});

		it("a ghost on '$' is spliced among the roots", () => {
			const faced = faceTree(
				roots('a', 'b'),
				properties({ annotations: [ghost('target', '$', 1)] }),
			);
			expect(faced.map((node) => node.id)).toEqual(['$.0', '$~1', '$.1']);
			expect(faced[1]?.face).toEqual(
				face({ label: '', role: 'ghost', mark: 'target' }),
			);
		});

		it("a ghost on '$' in an empty program stands alone", () => {
			expect(
				faceTree([], properties({ annotations: [ghost('target', '$', 0)] })),
			).toEqual([
				{
					id: '$~0',
					face: face({ label: '', role: 'ghost', mark: 'target' }),
					children: [],
				},
			]);
		});

		it("a ghost on '$' under a focus draws nothing", () => {
			expect(
				faceTree(
					[{ sexp: ['*', 'x', 'x'], path: '$.0.2' }],
					properties({ annotations: [ghost('target', '$', 0)] }),
				).map((node) => node.id),
			).toEqual(['$.0.2']);
		});

		it('a ghost in the empty list is its only child', () => {
			const faced = faceTree(
				roots('a', []),
				properties({ annotations: [ghost('wrong', '$.1', 0)] }),
			);
			expect(faced[1]).toEqual({
				id: '$.1',
				face: face({ label: '()', role: 'empty' }),
				children: [
					{
						id: '$.1~0',
						face: face({ label: '', role: 'ghost', wash: 1, mark: 'wrong' }),
						children: [],
					},
				],
			});
		});

		it('a ghost whose parent is a leaf, blanked, under a blank or absent draws nothing', () => {
			const faced = faceTree(
				roots(SQUARE, []),
				properties({
					annotations: [
						ghost('target', '$.0.0', 0),
						blank('$.0.2'),
						ghost('target', '$.0.2', 1),
						ghost('target', '$.0.2.1', 0),
						ghost('target', '$.4', 0),
					],
				}),
			);
			expect(flat(faced).some((node) => node.face.role === 'ghost')).toBe(
				false,
			);
		});

		it('a ghost index out of range or not an integer draws nothing', () => {
			const faced = faceTree(
				roots(['f', 'x']),
				properties({
					annotations: [
						ghost('target', '$.0', -1),
						ghost('target', '$.0', 3),
						ghost('target', '$.0', 0.5),
					],
				}),
			);
			expect(flat(faced).some((node) => node.face.role === 'ghost')).toBe(
				false,
			);
		});

		it('ghosts under different parents each stay with their own parent', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({
					annotations: [ghost('target', '$.0', 1), ghost('wrong', '$.0.2', 3)],
				}),
			);
			expect([
				at(faced, '$.0')?.children.map((child) => child.id),
				at(faced, '$.0.2')?.children.map((child) => child.id),
			]).toEqual([
				['$.0.0', '$.0~1', '$.0.1', '$.0.2'],
				['$.0.2.0', '$.0.2.1', '$.0.2.2', '$.0.2~3'],
			]);
		});

		it('a ghost id names no node', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [ghost('target', '$.0', 1)] }),
			);
			const real = flat(faced)
				.filter((node) => node.face.role !== 'ghost')
				.map((node) => node.id);
			expect(real).not.toContain('$.0~1');
		});
	});

	describe('pointing', () => {
		it('the hovered node is self, the way up ancestors, its subtree descendants', () => {
			const faced = faceTree(roots(SQUARE), properties({ hovered: '$.0.1' }));
			expect(at(faced, '$.0.1')?.face.hovered).toBe('self');
			expect(at(faced, '$.0')?.face.hovered).toBe('ancestor');
			expect(at(faced, '$.0.1.0')?.face.hovered).toBe('descendant');
			expect(at(faced, '$.0.1.1')?.face.hovered).toBe('descendant');
			expect(at(faced, '$.0.0')?.face.hovered).toBeNull();
			expect(at(faced, '$.0.2')?.face.hovered).toBeNull();
			expect(flat(faced).every((node) => node.face.selected === null)).toBe(
				true,
			);
		});

		it('hovered and selected are told apart', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ hovered: '$.0.2.1', selected: '$.0.1' }),
			);
			expect(at(faced, '$.0.2.1')?.face).toMatchObject({
				hovered: 'self',
				selected: null,
			});
			expect(at(faced, '$.0.1')?.face).toMatchObject({
				hovered: null,
				selected: 'self',
			});
			expect(at(faced, '$.0')?.face).toMatchObject({
				hovered: 'ancestor',
				selected: 'ancestor',
			});
		});

		it('$.1 is no ancestor of $.10: steps are compared whole', () => {
			const many = Array.from({ length: 11 }, (_, index) => ['f', `${index}`]);
			const faced = faceTree(roots(...many), properties({ hovered: '$.10.1' }));
			expect(at(faced, '$.1')?.face.hovered).toBeNull();
			expect(at(faced, '$.10')?.face.hovered).toBe('ancestor');
		});

		it('a pointed node outside the picture relates to nothing in it', () => {
			const faced = faceTree(
				[{ sexp: ['*', 'x', 'x'], path: '$.0.2' }],
				properties({ hovered: '$.0', selected: '$' }),
			);
			expect(
				flat(faced).every(
					(node) => node.face.hovered === null && node.face.selected === null,
				),
			).toBe(true);
		});

		it('a pointed node under a blanked branch relates to nothing', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [blank('$.0.2')], hovered: '$.0.2.1' }),
			);
			expect(flat(faced).every((node) => node.face.hovered === null)).toBe(
				true,
			);
		});

		it('a ghost relates to nothing, even under the pointed node', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({
					annotations: [ghost('target', '$.0.2', 1)],
					hovered: '$.0',
					selected: '$.0.2',
				}),
			);
			expect(at(faced, '$.0.2~1')?.face.hovered).toBeNull();
			expect(at(faced, '$.0.2~1')?.face.selected).toBeNull();
		});

		it('pointing at a ghost id points at nothing', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({
					annotations: [ghost('target', '$.0', 1)],
					hovered: '$.0~1',
				}),
			);
			expect(flat(faced).every((node) => node.face.hovered === null)).toBe(
				true,
			);
		});

		it('pointing at a ghost id below the roots lights no ancestor', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({
					annotations: [ghost('target', '$.0.2', 1)],
					hovered: '$.0.2~1',
				}),
			);
			expect(at(faced, '$.0')?.face.hovered).toBeNull();
		});
	});

	describe('interfaces', () => {
		it('every array, node and face is frozen', () => {
			const faced = faceTree(
				roots(SQUARE),
				properties({ annotations: [ghost('target', '$.0', 1)] }),
			);
			expect(Object.isFrozen(faced)).toBe(true);
			expect(
				flat(faced).map((node) => [
					Object.isFrozen(node),
					Object.isFrozen(node.face),
					Object.isFrozen(node.children),
				]),
			).toEqual(flat(faced).map(() => [true, true, true]));
		});

		it('the inputs are left as they were', () => {
			const sexp: Sexp = ['f', ['g', 'x']];
			const given = roots(sexp);
			const annotations = [blank('$.0.1'), ghost('target', '$.0', 1)];
			faceTree(given, properties({ annotations }));
			expect(given).toEqual([{ sexp: ['f', ['g', 'x']], path: '$.0' }]);
			expect(annotations).toEqual([blank('$.0.1'), ghost('target', '$.0', 1)]);
		});
	});
});
