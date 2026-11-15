import { describe, expect, it } from 'vitest';

import consAsSexp from '../../../../../lib/shapes/cons-as-sexp.js';
import consFromTree from '../../../../../lib/shapes/cons-from-tree.js';
import consSpansAsSpans from '../../../../../lib/shapes/cons-spans-as-spans.js';
import crossPath from '../../../../../lib/shapes/cross-path.js';
import skimCons from '../../../../../lib/skimming/skim-cons.js';
import skim from '../../../../../lib/skimming/skim.js';
import type { SexpSequence } from '../../../../../lib/skimming/types.js';
import crossByRoute from '../cross-by-route.js';
import type CrossingRoute from '../types/crossing-route.js';

// `(f x (g y)) z`, as a tree nobody typed.
const TREE: SexpSequence = [['f', 'x', ['g', 'y']], 'z'];

const SAME: CrossingRoute = { by: 'same', tree: TREE };

// The cons side derived from the tree, as the gathering derives it:
// [['f', ['x', [['g', ['y', '()']], '()']]], 'z'].
const STRUCTURE: CrossingRoute = {
	by: 'structure',
	elements: TREE,
	cons: consAsSexp(consFromTree(TREE)),
};

// Both shapes of one reading of a source, built by the region's own readers.
function spansRoute(source: string): CrossingRoute & { by: 'spans' } {
	const elements = skim(source);
	const cons = skimCons(source);
	return {
		by: 'spans',
		elements: { tree: elements.tree, spans: elements.spans },
		cons: { tree: consAsSexp(cons.tree), spans: consSpansAsSpans(cons.spans) },
	};
}

describe('crossByRoute', () => {
	describe('zero', () => {
		it('an empty tree has no node: the same route declines absent', () => {
			expect(crossByRoute('$.0', { by: 'same', tree: [] }, 'cons')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});

		it('the bare root `$` names no node, on every route', () => {
			expect(crossByRoute('$', SAME, 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
			expect(crossByRoute('$', STRUCTURE, 'cons')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
			expect(crossByRoute('$', STRUCTURE, 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('one: the same route', () => {
		it('a present path crosses to itself', () => {
			expect(crossByRoute('$.0.2', SAME, 'elements')).toEqual({
				kind: 'crossed',
				path: '$.0.2',
			});
		});

		it('another present path crosses to itself, not to a fixed one', () => {
			expect(crossByRoute('$.1', SAME, 'elements')).toEqual({
				kind: 'crossed',
				path: '$.1',
			});
		});

		it('`toward` is not read', () => {
			expect(crossByRoute('$.0.2.1', SAME, 'cons')).toEqual(
				crossByRoute('$.0.2.1', SAME, 'elements'),
			);
		});

		it('a path past the tree declines absent', () => {
			expect(crossByRoute('$.2', SAME, 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});

		it('a step into a leaf declines absent', () => {
			expect(crossByRoute('$.1.0', SAME, 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('one: the structure route, toward cons', () => {
		it('a top-level form keeps its path', () => {
			expect(crossByRoute('$.1', STRUCTURE, 'cons')).toEqual({
				kind: 'crossed',
				path: '$.1',
			});
		});

		it('the head of a form is its first car', () => {
			expect(crossByRoute('$.0.0', STRUCTURE, 'cons')).toEqual({
				kind: 'crossed',
				path: '$.0.0',
			});
		});

		it('element n becomes n cdr steps and a car', () => {
			expect(crossByRoute('$.0.2', STRUCTURE, 'cons')).toEqual({
				kind: 'crossed',
				path: '$.0.1.1.0',
			});
		});

		it('a nested element crosses every level', () => {
			expect(crossByRoute('$.0.2.1', STRUCTURE, 'cons')).toEqual({
				kind: 'crossed',
				path: '$.0.1.1.0.1.0',
			});
		});

		it('a path the elements tree does not hold declines absent', () => {
			expect(crossByRoute('$.0.3', STRUCTURE, 'cons')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('one: the structure route, toward elements', () => {
		it('a car crosses back to its element', () => {
			expect(crossByRoute('$.0.1.1.0', STRUCTURE, 'elements')).toEqual({
				kind: 'crossed',
				path: '$.0.2',
			});
		});

		it('a car inside a nested chain crosses back to its nested element', () => {
			expect(crossByRoute('$.0.1.1.0.0', STRUCTURE, 'elements')).toEqual({
				kind: 'crossed',
				path: '$.0.2.0',
			});
		});

		it('a cell that stands for a sublist nobody wrote declines unwritten', () => {
			expect(crossByRoute('$.0.1', STRUCTURE, 'elements')).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('the terminator nobody wrote declines unwritten', () => {
			expect(crossByRoute('$.0.1.1.1', STRUCTURE, 'elements')).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('a path the cons tree does not hold declines absent, not unwritten', () => {
			expect(crossByRoute('$.0.1.1.1.1', STRUCTURE, 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});

		it('an elements-only path is read in the cons tree, not the elements tree', () => {
			// `$.0.2` is `(g y)` in the elements tree and nothing in the cons tree.
			expect(crossByRoute('$.0.2', STRUCTURE, 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('one: the spans route', () => {
		it('toward cons crosses from the elements side', () => {
			const route = spansRoute('(a (b c))');
			expect(crossByRoute('$.0.1', route, 'cons')).toEqual(
				crossPath('$.0.1', route.elements, route.cons),
			);
			expect(crossByRoute('$.0.1', route, 'cons')).toEqual({
				kind: 'crossed',
				path: '$.0.1.0',
			});
		});

		it('toward elements crosses from the cons side', () => {
			const route = spansRoute('(a (b c))');
			expect(crossByRoute('$.0.1', route, 'elements')).toEqual(
				crossPath('$.0.1', route.cons, route.elements),
			);
			expect(crossByRoute('$.0.1', route, 'elements')).toEqual({
				kind: 'declined',
				reason: 'unwritten',
			});
		});

		it('a reason the crossing gives is passed on: the dot', () => {
			expect(crossByRoute('$.0.1', spansRoute('(1 . 2)'), 'cons')).toEqual({
				kind: 'declined',
				reason: 'dot',
			});
		});

		it('a reason the crossing gives is passed on: unanchored and absent', () => {
			const { cons } = spansRoute('(a)');
			const unanchored: CrossingRoute = {
				by: 'spans',
				elements: { tree: [['a']], spans: {} },
				cons,
			};
			expect(crossByRoute('$.0', unanchored, 'cons')).toEqual({
				kind: 'declined',
				reason: 'unanchored',
			});
			expect(crossByRoute('$.9', spansRoute('(a)'), 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('many', () => {
		const EVERY_PATH_DOWN = [
			['$.0', '$.0'],
			['$.0.0', '$.0.0'],
			['$.0.1', '$.0.1.0'],
			['$.0.2', '$.0.1.1.0'],
			['$.0.2.0', '$.0.1.1.0.0'],
			['$.0.2.1', '$.0.1.1.0.1.0'],
			['$.1', '$.1'],
		] as const;

		it.each(EVERY_PATH_DOWN)(
			'element path %s crosses down to %s',
			(path, down) => {
				expect(crossByRoute(path, STRUCTURE, 'cons')).toEqual({
					kind: 'crossed',
					path: down,
				});
			},
		);

		it.each(EVERY_PATH_DOWN)(
			'element path %s comes back from %s to itself',
			(path, down) => {
				expect(crossByRoute(down, STRUCTURE, 'elements')).toEqual({
					kind: 'crossed',
					path,
				});
			},
		);
	});

	describe('boundaries: presence is the minted form', () => {
		it.each(['$.0.', '$.00', '$.0.02', '0.0', '$..0', '$.+1', '$.1e0'])(
			'%s is not minted: absent on the same route though `sexpAt` reads it',
			(path) => {
				expect(crossByRoute(path, SAME, 'elements')).toEqual({
					kind: 'declined',
					reason: 'absent',
				});
			},
		);

		it.each(['$.0.', '$.00', '$.0.02'])(
			'%s is not minted: absent toward cons on the structure route',
			(path) => {
				expect(crossByRoute(path, STRUCTURE, 'cons')).toEqual({
					kind: 'declined',
					reason: 'absent',
				});
			},
		);

		it.each(['$.0.', '$.00', '$.0.01'])(
			'%s is not minted: absent toward elements on the structure route',
			(path) => {
				expect(crossByRoute(path, STRUCTURE, 'elements')).toEqual({
					kind: 'declined',
					reason: 'absent',
				});
			},
		);
	});

	describe('boundaries: the minted form, ends and wide indexes', () => {
		const WIDE: SexpSequence = Array.from({ length: 12 }, () => 'a');

		it('a two-digit index is minted: a path to the eleventh member crosses', () => {
			expect(crossByRoute('$.10', { by: 'same', tree: WIDE }, 'cons')).toEqual({
				kind: 'crossed',
				path: '$.10',
			});
		});

		it('a path with a prefix before `$` is not minted: absent though `sexpAt` reads it', () => {
			expect(crossByRoute('x$.0', SAME, 'elements')).toEqual({
				kind: 'declined',
				reason: 'absent',
			});
		});
	});

	describe('interfaces', () => {
		it('a result made here is frozen', () => {
			expect(Object.isFrozen(crossByRoute('$.0', SAME, 'elements'))).toBe(true);
			expect(Object.isFrozen(crossByRoute('$.9', SAME, 'elements'))).toBe(true);
			expect(Object.isFrozen(crossByRoute('$.0.2', STRUCTURE, 'cons'))).toBe(
				true,
			);
			expect(
				Object.isFrozen(crossByRoute('$.0.1', STRUCTURE, 'elements')),
			).toBe(true);
		});
	});

	describe('exceptions: never throws', () => {
		const ROUTES = [
			['same', SAME, 'elements'],
			['structure', STRUCTURE, 'cons'],
			['structure', STRUCTURE, 'elements'],
		] as const;
		const ODD_PATHS = [
			'',
			'constructor',
			'__proto__',
			'$.-1',
			'$.0.__proto__',
			'$.0.1.x',
		];

		it.each(
			ODD_PATHS.flatMap((path) =>
				ROUTES.map(
					([name, route, toward]) => [path, name, toward, route] as const,
				),
			),
		)(
			'%j declines absent on the %s route toward %s',
			(path, _name, toward, route) => {
				expect(crossByRoute(path, route, toward)).toEqual({
					kind: 'declined',
					reason: 'absent',
				});
			},
		);
	});
});
