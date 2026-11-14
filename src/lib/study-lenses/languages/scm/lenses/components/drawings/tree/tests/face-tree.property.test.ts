import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import sexpAt from '../../../../../lib/shapes/sexp-at.js';
import type LeafClass from '../../../../../lib/shapes/types/leaf-class.js';
import type LeavesByPath from '../../../../../lib/shapes/types/leaves-by-path.js';
import walkSexps from '../../../../../lib/shapes/walk-sexps.js';
import type { Sexp, SexpPath } from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';
import type Mark from '../../types/mark.js';
import faceTree from '../face-tree.js';
import type FacedTree from '../types/faced-tree.js';
import type TreeRoot from '../types/tree-root.js';

type Properties = Parameters<typeof faceTree>[1];

const MARKS: Mark[] = ['target', 'right', 'wrong', 'dim'];

function sequences(): fc.Arbitrary<Sexp[]> {
	const { sequence } = fc.letrec<{
		sexp: Sexp;
		branch: Sexp[];
		sequence: Sexp[];
	}>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small' },
			fc.oneof(
				fc.constantFrom('x', 'define', '()', "'", '1'),
				fc.string({ unit: 'binary', minLength: 1, maxLength: 24 }),
			),
			tie('branch'),
		),
		branch: fc.array(tie('sexp'), { maxLength: 4 }),
		sequence: fc.array(tie('sexp'), { maxLength: 3 }),
	}));
	return sequence;
}

function roots(sequence: Sexp[]): TreeRoot[] {
	return sequence.map((sexp, index) => ({ sexp, path: `$.${index}` }));
}

function pathsOf(sequence: Sexp[]): SexpPath[] {
	const paths: SexpPath[] = [];
	walkSexps(sequence, (_sexp, path) => paths.push(path));
	return paths;
}

function flat(faced: FacedTree): FacedTree[number][] {
	return faced.flatMap((node) => [node, ...flat(node.children)]);
}

function kindsFor(paths: SexpPath[]): LeavesByPath {
	const kinds = Object.create(null) as Record<SexpPath, LeafClass>;
	for (const path of paths) kinds[path] = { lexical: 'symbol', special: true };
	return kinds;
}

function properties(overrides: Partial<Properties> = {}): Properties {
	return {
		mode: 'full',
		annotations: [],
		kinds: kindsFor([]),
		expandAbbreviations: false,
		hovered: null,
		selected: null,
		...overrides,
	};
}

/** A sequence with one of its paths picked, where it has any. */
function sequenceAndPath(): fc.Arbitrary<{ sequence: Sexp[]; path: SexpPath }> {
	return sequences()
		.filter((sequence) => sequence.length > 0)
		.chain((sequence) =>
			fc.constantFrom(...pathsOf(sequence)).map((path) => ({ sequence, path })),
		);
}

/** Every leaf renamed, keeping the empty list and the shape. */
function renamed(sexp: Sexp, to: string): Sexp {
	if (typeof sexp === 'string') return sexp === '()' ? sexp : to;
	return sexp.map((child) => renamed(child, to));
}

/** The sequence with the sexp at `path` replaced. */
function replacedAt(sequence: Sexp[], path: SexpPath, by: Sexp): Sexp[] {
	const [first, ...rest] = path.split('.').slice(1).map(Number);
	const go = (sexp: Sexp, steps: number[]): Sexp => {
		const [step, ...more] = steps;
		if (step === undefined || typeof sexp === 'string') return by;
		return sexp.map((child, index) =>
			index === step ? go(child, more) : child,
		);
	};
	return sequence.map((sexp, index) =>
		index === first ? go(sexp, rest) : sexp,
	);
}

describe.skip('faceTree', () => {
	it('with no annotations, one node per sexp, in walk order, each id its path', () => {
		fc.assert(
			fc.property(sequences(), (sequence) => {
				const ids = flat(faceTree(roots(sequence), properties())).map(
					(node) => node.id,
				);
				expect(ids).toEqual(pathsOf(sequence));
				for (const id of ids) expect(sexpAt(sequence, id)).toBeDefined();
			}),
		);
	});

	it('every wash is the depth below the root, capped at 5', () => {
		fc.assert(
			fc.property(sequences(), (sequence) => {
				for (const node of flat(faceTree(roots(sequence), properties()))) {
					const depth = node.id.split('.').length - 2;
					expect(node.face.wash).toBe(Math.min(depth, 5));
				}
			}),
		);
	});

	it('in skeleton mode the picture is the same whatever the leaves say and whatever kinds holds', () => {
		fc.assert(
			fc.property(sequences(), fc.boolean(), (sequence, expand) => {
				const skeleton = properties({ mode: 'skeleton' });
				const given = faceTree(roots(sequence), skeleton);
				const other = faceTree(
					roots(sequence.map((sexp) => renamed(sexp, 'zz'))),
					properties({
						mode: 'skeleton',
						kinds: kindsFor(pathsOf(sequence)),
						expandAbbreviations: expand,
					}),
				);
				expect(other).toEqual(given);
				for (const node of flat(given)) {
					expect(node.face.lexical).toBeNull();
					expect(node.face.special).toBe(false);
				}
			}),
		);
	});

	it('a blank looks the same whatever it hides', () => {
		fc.assert(
			fc.property(
				sequenceAndPath(),
				sequences().map((sequence): Sexp => sequence),
				({ sequence, path }, other) => {
					const annotations: Annotation[] = [
						{ as: 'blank', target: { kind: 'at', path } },
					];
					const kinds = kindsFor(pathsOf(sequence));
					const blanked = (sexps: Sexp[]): FacedTree[number] | undefined =>
						flat(
							faceTree(roots(sexps), properties({ annotations, kinds })),
						).find((node) => node.id === path);
					expect(blanked(replacedAt(sequence, path, other))).toEqual(
						blanked(sequence),
					);
				},
			),
		);
	});

	it('a ghost never shares an id with a node, and no ghost id resolves', () => {
		fc.assert(
			fc.property(
				sequenceAndPath(),
				fc.nat({ max: 5 }),
				fc.constantFrom(...MARKS),
				({ sequence, path }, index, as) => {
					const faced = flat(
						faceTree(
							roots(sequence),
							properties({
								annotations: [
									{ as, target: { kind: 'before', parent: path, index } },
									{ as, target: { kind: 'before', parent: '$', index } },
								],
							}),
						),
					);
					const ghosts = faced.filter((node) => node.face.role === 'ghost');
					const real = new Set(
						faced.filter((node) => node.face.role !== 'ghost').map((n) => n.id),
					);
					for (const node of ghosts) {
						expect(real.has(node.id)).toBe(false);
						expect(sexpAt(sequence, node.id)).toBeUndefined();
					}
					expect(new Set(faced.map((node) => node.id)).size).toBe(faced.length);
				},
			),
		);
	});

	it('pointing at a node makes exactly it self, the way up ancestors and its subtree descendants', () => {
		fc.assert(
			fc.property(sequenceAndPath(), ({ sequence, path }) => {
				for (const node of flat(
					faceTree(roots(sequence), properties({ hovered: path })),
				)) {
					const expected =
						node.id === path
							? 'self'
							: path.startsWith(`${node.id}.`)
								? 'ancestor'
								: node.id.startsWith(`${path}.`)
									? 'descendant'
									: null;
					expect(node.face.hovered).toBe(expected);
					expect(node.face.selected).toBeNull();
				}
			}),
		);
	});

	it('the picture is frozen through and through', () => {
		fc.assert(
			fc.property(sequences(), (sequence) => {
				const faced = faceTree(roots(sequence), properties());
				expect(Object.isFrozen(faced)).toBe(true);
				for (const node of flat(faced)) {
					expect(Object.isFrozen(node)).toBe(true);
					expect(Object.isFrozen(node.face)).toBe(true);
					expect(Object.isFrozen(node.children)).toBe(true);
				}
			}),
		);
	});
});
