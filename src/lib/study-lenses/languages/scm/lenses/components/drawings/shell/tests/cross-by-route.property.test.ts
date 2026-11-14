import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import consAsSexp from '../../../../../lib/shapes/cons-as-sexp.js';
import consFromTree from '../../../../../lib/shapes/cons-from-tree.js';
import consSpansAsSpans from '../../../../../lib/shapes/cons-spans-as-spans.js';
import crossPath from '../../../../../lib/shapes/cross-path.js';
import walkSexps from '../../../../../lib/shapes/walk-sexps.js';
import skimCons from '../../../../../lib/skimming/skim-cons.js';
import skim from '../../../../../lib/skimming/skim.js';
import type {
	Sexp,
	SexpPath,
	SexpSequence,
} from '../../../../../lib/skimming/types.js';
import crossByRoute from '../cross-by-route.js';
import type CrossingRoute from '../types/crossing-route.js';

// A tree nobody typed: atoms (the dot among them, a leaf like any other in a
// skeleton) and branches, empty ones included.
function trees(): fc.Arbitrary<SexpSequence> {
	const { sexp } = fc.letrec<{ sexp: Sexp }>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			fc.constantFrom('a', 'b', '12', '.', '()'),
			fc.array(tie('sexp'), { maxLength: 4 }),
		),
	}));
	return fc.array(sexp, { maxLength: 4 });
}

function pathsOf(tree: SexpSequence): SexpPath[] {
	const paths: SexpPath[] = [];
	walkSexps(tree, (_sexp, path) => paths.push(path));
	return paths;
}

function structureRoute(tree: SexpSequence): CrossingRoute & {
	by: 'structure';
} {
	return {
		by: 'structure',
		elements: tree,
		cons: consAsSexp(consFromTree(tree)),
	};
}

// The token soup the crossing's own properties read: most sources malformed,
// no bare `.` (the reasons' stated limit).
const TOKENS = [
	'(',
	')',
	"'",
	'x',
	'12',
	'"s"',
	';c\n',
	'#;',
	'()',
	'(12 . x)',
	'(x . ())',
] as const;

function sources(): fc.Arbitrary<string> {
	return fc
		.array(fc.constantFrom(...TOKENS), { maxLength: 20 })
		.map((tokens) => tokens.join(' '));
}

function spansRoute(source: string): CrossingRoute & { by: 'spans' } {
	const elements = skim(source);
	const cons = skimCons(source);
	return {
		by: 'spans',
		elements: { tree: elements.tree, spans: elements.spans },
		cons: { tree: consAsSexp(cons.tree), spans: consSpansAsSpans(cons.spans) },
	};
}

const SHAPES = ['elements', 'cons'] as const;

describe.skip('crossByRoute — properties', () => {
	it('the same route crosses every path of the tree to itself, either way', () => {
		fc.assert(
			fc.property(trees(), fc.constantFrom(...SHAPES), (tree, toward) => {
				for (const path of pathsOf(tree)) {
					expect(crossByRoute(path, { by: 'same', tree }, toward)).toEqual({
						kind: 'crossed',
						path,
					});
				}
			}),
		);
	});

	it('the same route declines absent any string that is not a path of the tree', () => {
		fc.assert(
			fc.property(
				trees(),
				fc.string({ unit: 'binary', maxLength: 12 }),
				(tree, path) => {
					fc.pre(!pathsOf(tree).includes(path));
					expect(crossByRoute(path, { by: 'same', tree }, 'cons')).toEqual({
						kind: 'declined',
						reason: 'absent',
					});
				},
			),
		);
	});

	it('the structure route crosses every element path down, and back to itself', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const route = structureRoute(tree);
				for (const path of pathsOf(tree)) {
					const down = crossByRoute(path, route, 'cons');
					expect(down.kind).toBe('crossed');
					if (down.kind !== 'crossed') continue;
					expect(crossByRoute(down.path, route, 'elements')).toEqual({
						kind: 'crossed',
						path,
					});
				}
			}),
		);
	});

	it('every cons path crosses up to an element path that crosses down to it, or declines unwritten', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const route = structureRoute(tree);
				const elementPaths = pathsOf(tree);
				for (const path of pathsOf(route.cons)) {
					const up = crossByRoute(path, route, 'elements');
					if (up.kind === 'declined') {
						expect(up.reason).toBe('unwritten');
						continue;
					}
					expect(elementPaths).toContain(up.path);
					expect(crossByRoute(up.path, route, 'cons')).toEqual({
						kind: 'crossed',
						path,
					});
				}
			}),
		);
	});

	it('the spans route answers as the crossing does, from the side opposite `toward`', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const route = spansRoute(source);
				for (const path of pathsOf(route.elements.tree)) {
					expect(crossByRoute(path, route, 'cons')).toEqual(
						crossPath(path, route.elements, route.cons),
					);
				}
				for (const path of pathsOf(route.cons.tree)) {
					expect(crossByRoute(path, route, 'elements')).toEqual(
						crossPath(path, route.cons, route.elements),
					);
				}
			}),
		);
	});

	it('never throws, and every result is frozen, whatever the string', () => {
		fc.assert(
			fc.property(
				trees(),
				sources(),
				fc.string({ unit: 'binary', maxLength: 12 }),
				fc.constantFrom(...SHAPES),
				(tree, source, path, toward) => {
					const routes: CrossingRoute[] = [
						{ by: 'same', tree },
						structureRoute(tree),
						spansRoute(source),
					];
					for (const route of routes) {
						expect(Object.isFrozen(crossByRoute(path, route, toward))).toBe(
							true,
						);
					}
				},
			),
		);
	});
});
