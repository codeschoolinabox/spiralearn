import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import consAsSexp from '../../../../../lib/shapes/cons-as-sexp.js';
import consFromTree from '../../../../../lib/shapes/cons-from-tree.js';
import consSpansAsSpans from '../../../../../lib/shapes/cons-spans-as-spans.js';
import isMintedPath from '../../../../../lib/shapes/is-minted-path.js';
import walkSexps from '../../../../../lib/shapes/walk-sexps.js';
import skimCons from '../../../../../lib/skimming/skim-cons.js';
import skim from '../../../../../lib/skimming/skim.js';
import type {
	Sexp,
	SexpPath,
	SexpSequence,
} from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';
import crossByRoute from '../cross-by-route.js';
import crossShape from '../cross-shape.js';
import type CrossingRoute from '../types/crossing-route.js';
import type HandedPaths from '../types/handed-paths.js';

function trees(): fc.Arbitrary<SexpSequence> {
	const { sexp } = fc.letrec<{ sexp: Sexp }>((tie) => ({
		sexp: fc.oneof(
			{ depthSize: 'small', withCrossShrink: true },
			fc.constantFrom('a', 'b', '12', '.', '()'),
			fc.array(tie('sexp'), { maxLength: 4 }),
		),
	}));
	return fc.array(sexp, { minLength: 1, maxLength: 4 });
}

function pathsOf(tree: SexpSequence): SexpPath[] {
	const paths: SexpPath[] = [];
	walkSexps(tree, (_sexp, path) => paths.push(path));
	return paths;
}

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
	'(1 2 . 3)',
] as const;

function spansRoute(source: string): CrossingRoute {
	const elements = skim(source);
	const cons = skimCons(source);
	return {
		by: 'spans',
		elements: { tree: elements.tree, spans: elements.spans },
		cons: { tree: consAsSexp(cons.tree), spans: consSpansAsSpans(cons.spans) },
	};
}

// A route with the elements tree it crosses from: the same route, the
// structure route over a tree nobody typed, or the spans route over a source.
function routes(): fc.Arbitrary<{ route: CrossingRoute; tree: SexpSequence }> {
	const fromTree = trees().chain((tree) =>
		fc.constantFrom(
			{ route: { by: 'same', tree } as CrossingRoute, tree },
			{
				route: {
					by: 'structure',
					elements: tree,
					cons: consAsSexp(consFromTree(tree)),
				} as CrossingRoute,
				tree,
			},
		),
	);
	const fromSource = fc
		.array(fc.constantFrom(...TOKENS), { maxLength: 16 })
		.map((tokens) => tokens.join(' '))
		.map((source) => ({ route: spansRoute(source), tree: skim(source).tree }));
	return fc.oneof(fromTree, fromSource);
}

// A path of the tree most of the time, else a near miss or any string.
function pathsFor(tree: SexpSequence): fc.Arbitrary<SexpPath> {
	return fc.oneof(
		{ weight: 4, arbitrary: fc.constantFrom('$.0', ...pathsOf(tree)) },
		{ weight: 1, arbitrary: fc.constantFrom('$', '$.0.', '$.00', '$.9', '') },
		{ weight: 1, arbitrary: fc.string({ unit: 'binary', maxLength: 8 }) },
	);
}

function annotationsFor(tree: SexpSequence): fc.Arbitrary<Annotation[]> {
	const mark = fc.constantFrom('target', 'right', 'wrong', 'dim' as const);
	const at = fc.record({
		as: fc.constantFrom('blank', 'target', 'right', 'wrong', 'dim' as const),
		target: fc.record({
			kind: fc.constant('at' as const),
			path: pathsFor(tree),
		}),
	});
	const before = fc.record({
		as: mark,
		target: fc.record({
			kind: fc.constant('before' as const),
			parent: fc.oneof(fc.constant('$'), pathsFor(tree)),
			index: fc.integer({ min: -1, max: 6 }),
		}),
	});
	return fc.array(fc.oneof(at, before) as fc.Arbitrary<Annotation>, {
		maxLength: 6,
	});
}

function cases(): fc.Arbitrary<{ route: CrossingRoute; handed: HandedPaths }> {
	return routes().chain(({ route, tree }) =>
		fc.record({
			route: fc.constant(route),
			handed: fc.record({
				hovered: fc.option(pathsFor(tree)),
				selected: fc.option(pathsFor(tree)),
				focus: fc.option(pathsFor(tree)),
				annotations: annotationsFor(tree),
			}),
		}),
	);
}

// What one path becomes on screen, by the callee crossShape is built on.
function crossedOrNull(
	path: SexpPath | null,
	route: CrossingRoute,
): SexpPath | null {
	if (path === null) return null;
	const crossing = crossByRoute(path, route, 'cons');
	return crossing.kind === 'crossed' ? crossing.path : null;
}

function isGhost(annotation: Annotation): boolean {
	return annotation.as !== 'blank' && annotation.target.kind === 'before';
}

function pointerPaths(handed: HandedPaths): Array<SexpPath | null> {
	return [handed.hovered, handed.selected, handed.focus];
}

function atPaths(annotations: ReadonlyArray<Annotation>): SexpPath[] {
	return annotations.flatMap((annotation) =>
		annotation.target.kind === 'at' ? [annotation.target.path] : [],
	);
}

describe.skip('crossShape — properties', () => {
	it('never throws, whatever it is handed', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				expect(() => crossShape(handed, route)).not.toThrow();
			}),
		);
	});

	it('each pointer path is what crossByRoute crosses it to, or null', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				expect(pointerPaths(crossShape(handed, route).handed)).toEqual(
					pointerPaths(handed).map((path) => crossedOrNull(path, route)),
				);
			}),
		);
	});

	it('a hover is never announced', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				expect(
					crossShape(
						{
							hovered: handed.hovered,
							selected: null,
							focus: null,
							annotations: [],
						},
						route,
					).announcements,
				).toEqual([]);
			}),
		);
	});

	it('a selection is announced exactly when it was handed down and did not cross', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				const result = crossShape(handed, route);
				expect(
					result.announcements.filter((one) => one.carries === 'selection')
						.length,
				).toBe(
					Number(handed.selected !== null && result.handed.selected === null),
				);
			}),
		);
	});

	it('a focus is announced exactly when it was handed down and did not cross', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				const result = crossShape(handed, route);
				expect(
					result.announcements.filter((one) => one.carries === 'focus').length,
				).toBe(Number(handed.focus !== null && result.handed.focus === null));
			}),
		);
	});

	it('every annotation is either kept or announced, never both, never neither', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				const result = crossShape(handed, route);
				expect(
					result.handed.annotations.length +
						result.announcements.filter((one) => one.carries === 'annotation')
							.length,
				).toBe(handed.annotations.length);
			}),
		);
	});

	it('every path handed down at a node is in the minted form', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				const result = crossShape(handed, route).handed;
				expect(
					[...pointerPaths(result), ...atPaths(result.annotations)]
						.filter((path) => path !== null)
						.every((path) => isMintedPath(path)),
				).toBe(true);
			}),
		);
	});

	it('under a cons route no ghost is handed down', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				fc.pre(route.by !== 'same');
				expect(crossShape(handed, route).handed.annotations.some(isGhost)).toBe(
					false,
				);
			}),
		);
	});

	it('under a cons route every ghost is announced as a ghost under cons', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				fc.pre(route.by !== 'same');
				expect(
					crossShape(handed, route).announcements.filter(
						(one) =>
							one.carries === 'annotation' && one.reason === 'ghost-under-cons',
					).length,
				).toBe(handed.annotations.filter(isGhost).length);
			}),
		);
	});

	it('under the same route every ghost is kept, the caller’s own record', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				fc.pre(route.by === 'same');
				expect(
					crossShape(handed, route).handed.annotations.filter(isGhost),
				).toEqual(handed.annotations.filter(isGhost));
			}),
		);
	});

	it('under the same route every kept annotation is the caller’s own record', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				fc.pre(route.by === 'same');
				expect(
					crossShape(handed, route).handed.annotations.every((annotation) =>
						handed.annotations.includes(annotation),
					),
				).toBe(true);
			}),
		);
	});

	it('the result and everything fresh in it is frozen', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				const result = crossShape(handed, route);
				expect(
					[
						result,
						result.handed,
						result.handed.annotations,
						result.announcements,
						...result.announcements,
					].every((value) => Object.isFrozen(value)),
				).toBe(true);
			}),
		);
	});

	it('the caller’s annotations are never frozen by it', () => {
		fc.assert(
			fc.property(cases(), ({ handed, route }) => {
				crossShape(handed, route);
				expect(
					handed.annotations.some((annotation) => Object.isFrozen(annotation)),
				).toBe(false);
			}),
		);
	});
});
