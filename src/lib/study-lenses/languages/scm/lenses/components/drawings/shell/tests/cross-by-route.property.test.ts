import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import consAsSexp from '../../../../../lib/shapes/cons-as-sexp.js';
import consFromTree from '../../../../../lib/shapes/cons-from-tree.js';
import consSpansAsSpans from '../../../../../lib/shapes/cons-spans-as-spans.js';
import crossPath from '../../../../../lib/shapes/cross-path.js';
import structuralToCons from '../../../../../lib/shapes/structural-to-cons.js';
import type Crossing from '../../../../../lib/shapes/types/crossing.js';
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

// Each cons path of a structure route that crosses up, with where it lands.
function crossedUp(
	route: CrossingRoute & { by: 'structure' },
): Array<{ path: SexpPath; up: SexpPath }> {
	return pathsOf(route.cons).flatMap((path) => {
		const up = crossByRoute(path, route, 'elements');
		return up.kind === 'crossed' ? [{ path, up: up.path }] : [];
	});
}

const SHAPES = ['elements', 'cons'] as const;

describe.skip('crossByRoute — properties', () => {
	it('the same route crosses every path of the tree to itself, either way', () => {
		fc.assert(
			fc.property(trees(), fc.constantFrom(...SHAPES), (tree, toward) => {
				expect(
					pathsOf(tree).map((path) =>
						crossByRoute(path, { by: 'same', tree }, toward),
					),
				).toEqual(pathsOf(tree).map((path) => ({ kind: 'crossed', path })));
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

	it('the structure route crosses every element path down, by position', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const route = structureRoute(tree);
				expect(
					pathsOf(tree).map((path) => crossByRoute(path, route, 'cons')),
				).toEqual(
					pathsOf(tree).map((path) => ({
						kind: 'crossed',
						path: structuralToCons(path),
					})),
				);
			}),
		);
	});

	it('the structure route crosses every element path’s cons path back to it', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const route = structureRoute(tree);
				expect(
					pathsOf(tree).map((path) =>
						crossByRoute(structuralToCons(path), route, 'elements'),
					),
				).toEqual(pathsOf(tree).map((path) => ({ kind: 'crossed', path })));
			}),
		);
	});

	it('a cons path that declines to cross up declines unwritten', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const route = structureRoute(tree);
				const reasons = pathsOf(route.cons)
					.map((path) => crossByRoute(path, route, 'elements'))
					.filter(
						(up): up is Extract<Crossing, { kind: 'declined' }> =>
							up.kind === 'declined',
					)
					.map((up) => up.reason);
				expect(reasons).toEqual(reasons.map(() => 'unwritten'));
			}),
		);
	});

	it('a cons path that crosses up lands on an element path of the tree', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const route = structureRoute(tree);
				const elementPaths = pathsOf(tree);
				const landed = crossedUp(route).map(({ up }) => up);
				expect(landed.filter((up) => !elementPaths.includes(up))).toEqual([]);
			}),
		);
	});

	it('a cons path that crosses up crosses back down to itself', () => {
		fc.assert(
			fc.property(trees(), (tree) => {
				const route = structureRoute(tree);
				const pairs = crossedUp(route);
				expect(pairs.map(({ up }) => crossByRoute(up, route, 'cons'))).toEqual(
					pairs.map(({ path }) => ({ kind: 'crossed', path })),
				);
			}),
		);
	});

	it('the spans route toward cons answers as the crossing from the elements side', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const route = spansRoute(source);
				const paths = pathsOf(route.elements.tree);
				expect(paths.map((path) => crossByRoute(path, route, 'cons'))).toEqual(
					paths.map((path) => crossPath(path, route.elements, route.cons)),
				);
			}),
		);
	});

	it('the spans route toward elements answers as the crossing from the cons side', () => {
		fc.assert(
			fc.property(sources(), (source) => {
				const route = spansRoute(source);
				const paths = pathsOf(route.cons.tree);
				expect(
					paths.map((path) => crossByRoute(path, route, 'elements')),
				).toEqual(
					paths.map((path) => crossPath(path, route.cons, route.elements)),
				);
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
					expect(
						routes.map((route) =>
							Object.isFrozen(crossByRoute(path, route, toward)),
						),
					).toEqual([true, true, true]);
				},
			),
		);
	});

	it('every result over the trees’ own paths is frozen, the crossed ones included', () => {
		fc.assert(
			fc.property(trees(), fc.constantFrom(...SHAPES), (tree, toward) => {
				const structure = structureRoute(tree);
				const paths = [...pathsOf(tree), ...pathsOf(structure.cons)];
				const frozen = paths.flatMap((path) => [
					Object.isFrozen(crossByRoute(path, { by: 'same', tree }, toward)),
					Object.isFrozen(crossByRoute(path, structure, toward)),
				]);
				expect(frozen).toEqual(frozen.map(() => true));
			}),
		);
	});
});
