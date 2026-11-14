import { describe, expect, it } from 'vitest';

import consAsSexp from '../../../../../lib/shapes/cons-as-sexp.js';
import consFromTree from '../../../../../lib/shapes/cons-from-tree.js';
import consSpansAsSpans from '../../../../../lib/shapes/cons-spans-as-spans.js';
import skimCons from '../../../../../lib/skimming/skim-cons.js';
import skim from '../../../../../lib/skimming/skim.js';
import type { SexpSequence } from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';
import crossShape from '../cross-shape.js';
import type CrossingRoute from '../types/crossing-route.js';
import type HandedPaths from '../types/handed-paths.js';

// `(f x (g y)) z`, as a tree nobody typed. Its derived cons tree is
// [['f', ['x', [['g', ['y', '()']], '()']]], 'z'].
function tree(): SexpSequence {
	return [['f', 'x', ['g', 'y']], 'z'];
}

function same(): CrossingRoute {
	return { by: 'same', tree: tree() };
}

function structure(): CrossingRoute {
	return {
		by: 'structure',
		elements: tree(),
		cons: consAsSexp(consFromTree(tree())),
	};
}

// Both shapes of one reading of a source, built by the region's own readers.
// `(1 2 . 3)` reads as [['1', '2', '.', '3']] and, as pairs, [['1', ['2', '3']]].
function spans(source: string): CrossingRoute {
	const elements = skim(source);
	const cons = skimCons(source);
	return {
		by: 'spans',
		elements: { tree: elements.tree, spans: elements.spans },
		cons: { tree: consAsSexp(cons.tree), spans: consSpansAsSpans(cons.spans) },
	};
}

function handed(paths: Partial<HandedPaths>): HandedPaths {
	return {
		hovered: null,
		selected: null,
		focus: null,
		annotations: [],
		...paths,
	};
}

describe.skip('crossShape', () => {
	describe('zero: nothing handed down', () => {
		it.each([
			['same', same],
			['structure', structure],
			['spans', () => spans('(1 2 . 3)')],
		])(
			'under the %s route, nothing crosses and nothing is announced',
			(_name, route) => {
				expect(crossShape(handed({}), route())).toEqual({
					handed: {
						hovered: null,
						selected: null,
						focus: null,
						annotations: [],
					},
					announcements: [],
				});
			},
		);
	});

	describe('one: the hover', () => {
		it('a present hover under the same route crosses to itself', () => {
			expect(
				crossShape(handed({ hovered: '$.0.2' }), same()).handed.hovered,
			).toBe('$.0.2');
		});

		it('a hover under the structure route crosses by position', () => {
			expect(
				crossShape(handed({ hovered: '$.0.2' }), structure()).handed.hovered,
			).toBe('$.0.1.1.0');
		});

		it('a hover under the spans route crosses by span', () => {
			expect(
				crossShape(handed({ hovered: '$.0.3' }), spans('(1 2 . 3)')).handed
					.hovered,
			).toBe('$.0.1.1');
		});

		it('a hover that declines becomes null', () => {
			expect(
				crossShape(handed({ hovered: '$.5' }), same()).handed.hovered,
			).toBeNull();
		});

		it('a hover that declines absent is not announced', () => {
			expect(
				crossShape(handed({ hovered: '$.5' }), same()).announcements,
			).toEqual([]);
		});

		it('a hover on a dot under cons is not announced', () => {
			expect(
				crossShape(handed({ hovered: '$.0.2' }), spans('(1 2 . 3)'))
					.announcements,
			).toEqual([]);
		});
	});

	describe('one: the selection', () => {
		it('a present selection under the same route crosses to itself', () => {
			expect(
				crossShape(handed({ selected: '$.1' }), same()).handed.selected,
			).toBe('$.1');
		});

		it('a selection under the structure route crosses by position', () => {
			expect(
				crossShape(handed({ selected: '$.0.1' }), structure()).handed.selected,
			).toBe('$.0.1.0');
		});

		it('a crossed selection is not announced', () => {
			expect(
				crossShape(handed({ selected: '$.0.1' }), structure()).announcements,
			).toEqual([]);
		});

		it('a selection that declines becomes null', () => {
			expect(
				crossShape(handed({ selected: '$.0.2' }), spans('(1 2 . 3)')).handed
					.selected,
			).toBeNull();
		});

		it('a selection on a dot under cons is announced with its elements path and reason', () => {
			expect(
				crossShape(handed({ selected: '$.0.2' }), spans('(1 2 . 3)'))
					.announcements,
			).toEqual([{ carries: 'selection', path: '$.0.2', reason: 'dot' }]);
		});

		it('a stale selection under the spans route is announced absent', () => {
			expect(
				crossShape(handed({ selected: '$.7' }), spans('(1 2 . 3)'))
					.announcements,
			).toEqual([{ carries: 'selection', path: '$.7', reason: 'absent' }]);
		});

		it('a stale selection is announced absent', () => {
			expect(
				crossShape(handed({ selected: '$.7' }), same()).announcements,
			).toEqual([{ carries: 'selection', path: '$.7', reason: 'absent' }]);
		});
	});

	describe('one: the focus', () => {
		it('a present focus under the same route crosses to itself', () => {
			expect(crossShape(handed({ focus: '$.0.2' }), same()).handed.focus).toBe(
				'$.0.2',
			);
		});

		it('a focus under the structure route crosses by position', () => {
			expect(
				crossShape(handed({ focus: '$.0.2' }), structure()).handed.focus,
			).toBe('$.0.1.1.0');
		});

		it('a focus that declines becomes null', () => {
			expect(
				crossShape(handed({ focus: '$.9' }), same()).handed.focus,
			).toBeNull();
		});

		it('a focus that declines is announced as a focus', () => {
			expect(
				crossShape(handed({ focus: '$.9' }), same()).announcements,
			).toEqual([{ carries: 'focus', path: '$.9', reason: 'absent' }]);
		});

		describe('only the minted form is handed down', () => {
			it.each(['$', '$.0.', '$.00', '$.0.2.'])(
				'%p is not handed down as a focus',
				(focus) => {
					expect(crossShape(handed({ focus }), same()).handed.focus).toBeNull();
				},
			);

			it.each(['$', '$.0.', '$.00', '$.0.2.'])(
				'%p is announced as a focus that points at nothing',
				(focus) => {
					expect(crossShape(handed({ focus }), same()).announcements).toEqual([
						{ carries: 'focus', path: focus, reason: 'absent' },
					]);
				},
			);
		});
	});

	describe('one: an annotation at a path', () => {
		it('under the same route a present mark is kept, the caller’s own record', () => {
			const mark: Annotation = {
				as: 'wrong',
				target: { kind: 'at', path: '$.0.1' },
			};
			expect(
				crossShape(handed({ annotations: [mark] }), same()).handed
					.annotations[0],
			).toBe(mark);
		});

		it('under the structure route a mark is kept at its crossed path', () => {
			expect(
				crossShape(
					handed({
						annotations: [
							{ as: 'target', target: { kind: 'at', path: '$.0.2' } },
						],
					}),
					structure(),
				).handed.annotations,
			).toEqual([{ as: 'target', target: { kind: 'at', path: '$.0.1.1.0' } }]);
		});

		it('under a cons route a kept mark is a fresh record, not the caller’s', () => {
			const mark: Annotation = {
				as: 'right',
				target: { kind: 'at', path: '$.0' },
			};
			expect(
				crossShape(handed({ annotations: [mark] }), structure()).handed
					.annotations[0],
			).not.toBe(mark);
		});

		it('under the spans route a blank is kept at its crossed path', () => {
			expect(
				crossShape(
					handed({
						annotations: [
							{ as: 'blank', target: { kind: 'at', path: '$.0.3' } },
						],
					}),
					spans('(1 2 . 3)'),
				).handed.annotations,
			).toEqual([{ as: 'blank', target: { kind: 'at', path: '$.0.1.1' } }]);
		});

		it('a mark on a dot under cons is dropped', () => {
			expect(
				crossShape(
					handed({
						annotations: [
							{ as: 'target', target: { kind: 'at', path: '$.0.2' } },
						],
					}),
					spans('(1 2 . 3)'),
				).handed.annotations,
			).toEqual([]);
		});

		it('a mark on a dot under cons is announced with the crossing’s reason (Journey 4)', () => {
			const mark: Annotation = {
				as: 'target',
				target: { kind: 'at', path: '$.0.2' },
			};
			expect(
				crossShape(handed({ annotations: [mark] }), spans('(1 2 . 3)'))
					.announcements,
			).toEqual([{ carries: 'annotation', annotation: mark, reason: 'dot' }]);
		});

		it('the announcement holds the caller’s annotation by reference', () => {
			const mark: Annotation = {
				as: 'dim',
				target: { kind: 'at', path: '$.4' },
			};
			const [announcement] = crossShape(
				handed({ annotations: [mark] }),
				same(),
			).announcements;
			expect((announcement as { annotation: Annotation }).annotation).toBe(
				mark,
			);
		});

		it('a stale mark under the spans route is announced absent', () => {
			const mark: Annotation = {
				as: 'dim',
				target: { kind: 'at', path: '$.4' },
			};
			expect(
				crossShape(handed({ annotations: [mark] }), spans('(1 2 . 3)'))
					.announcements,
			).toEqual([
				{ carries: 'annotation', annotation: mark, reason: 'absent' },
			]);
		});

		it('a stale mark under the same route is announced absent', () => {
			const mark: Annotation = {
				as: 'dim',
				target: { kind: 'at', path: '$.4' },
			};
			expect(
				crossShape(handed({ annotations: [mark] }), same()).announcements,
			).toEqual([
				{ carries: 'annotation', annotation: mark, reason: 'absent' },
			]);
		});
	});

	describe('one: a ghost', () => {
		it('under the same route a ghost is kept, the caller’s own record', () => {
			const ghost: Annotation = {
				as: 'wrong',
				target: { kind: 'before', parent: '$.0', index: 1 },
			};
			expect(
				crossShape(handed({ annotations: [ghost] }), same()).handed
					.annotations[0],
			).toBe(ghost);
		});

		it('under the same route a ghost’s parent and index are not checked', () => {
			const ghost: Annotation = {
				as: 'target',
				target: { kind: 'before', parent: '$.9.', index: 40 },
			};
			expect(
				crossShape(handed({ annotations: [ghost] }), same()).announcements,
			).toEqual([]);
		});

		it.each([
			['structure', structure],
			['spans', () => spans('(1 2 . 3)')],
		])('under the %s route a ghost is dropped', (_name, route) => {
			expect(
				crossShape(
					handed({
						annotations: [
							{
								as: 'wrong',
								target: { kind: 'before', parent: '$.0', index: 1 },
							},
						],
					}),
					route(),
				).handed.annotations,
			).toEqual([]);
		});

		it.each([
			['structure', structure],
			['spans', () => spans('(1 2 . 3)')],
		])(
			'under the %s route a ghost is announced, whatever its parent',
			(_name, route) => {
				const ghost: Annotation = {
					as: 'wrong',
					target: { kind: 'before', parent: '$', index: 0 },
				};
				expect(
					crossShape(handed({ annotations: [ghost] }), route()).announcements,
				).toEqual([
					{
						carries: 'annotation',
						annotation: ghost,
						reason: 'ghost-under-cons',
					},
				]);
			},
		);
	});

	describe('many', () => {
		it('kept annotations stay in the order handed down', () => {
			expect(
				crossShape(
					handed({
						annotations: [
							{ as: 'wrong', target: { kind: 'at', path: '$.1' } },
							{ as: 'target', target: { kind: 'at', path: '$.0.2' } },
							{ as: 'blank', target: { kind: 'at', path: '$.0.0' } },
						],
					}),
					structure(),
				).handed.annotations,
			).toEqual([
				{ as: 'wrong', target: { kind: 'at', path: '$.1' } },
				{ as: 'target', target: { kind: 'at', path: '$.0.1.1.0' } },
				{ as: 'blank', target: { kind: 'at', path: '$.0.0' } },
			]);
		});

		it('announcements come selection, focus, then annotations in the order handed down', () => {
			const ghost: Annotation = {
				as: 'wrong',
				target: { kind: 'before', parent: '$.0', index: 0 },
			};
			const onTheDot: Annotation = {
				as: 'target',
				target: { kind: 'at', path: '$.0.2' },
			};
			expect(
				crossShape(
					handed({
						hovered: '$.0.2',
						selected: '$.0.2',
						focus: '$.8',
						annotations: [
							ghost,
							{ as: 'wrong', target: { kind: 'at', path: '$.0.0' } },
							onTheDot,
						],
					}),
					spans('(1 2 . 3)'),
				).announcements,
			).toEqual([
				{ carries: 'selection', path: '$.0.2', reason: 'dot' },
				{ carries: 'focus', path: '$.8', reason: 'absent' },
				{
					carries: 'annotation',
					annotation: ghost,
					reason: 'ghost-under-cons',
				},
				{ carries: 'annotation', annotation: onTheDot, reason: 'dot' },
			]);
		});

		it('the same declined path in selection and focus is announced twice, once for each', () => {
			expect(
				crossShape(handed({ selected: '$.6', focus: '$.6' }), same())
					.announcements,
			).toEqual([
				{ carries: 'selection', path: '$.6', reason: 'absent' },
				{ carries: 'focus', path: '$.6', reason: 'absent' },
			]);
		});

		it('a crossed mark beside a declined one: one kept, one announced', () => {
			expect(
				crossShape(
					handed({
						annotations: [
							{ as: 'right', target: { kind: 'at', path: '$.0.0' } },
							{ as: 'wrong', target: { kind: 'at', path: '$.0.2' } },
						],
					}),
					spans('(1 2 . 3)'),
				).handed.annotations,
			).toEqual([{ as: 'right', target: { kind: 'at', path: '$.0.0' } }]);
		});
	});

	describe('frozen results', () => {
		it('the result is frozen', () => {
			expect(Object.isFrozen(crossShape(handed({}), same()))).toBe(true);
		});

		it('its handed record is frozen', () => {
			expect(Object.isFrozen(crossShape(handed({}), same()).handed)).toBe(true);
		});

		it('its annotations array is frozen', () => {
			expect(
				Object.isFrozen(crossShape(handed({}), same()).handed.annotations),
			).toBe(true);
		});

		it('its announcements array is frozen', () => {
			expect(
				Object.isFrozen(crossShape(handed({}), same()).announcements),
			).toBe(true);
		});

		it('each announcement is frozen', () => {
			expect(
				Object.isFrozen(
					crossShape(handed({ selected: '$.7' }), same()).announcements[0],
				),
			).toBe(true);
		});

		it('a fresh annotation under cons is frozen', () => {
			expect(
				Object.isFrozen(
					crossShape(
						handed({
							annotations: [{ as: 'dim', target: { kind: 'at', path: '$.1' } }],
						}),
						structure(),
					).handed.annotations[0],
				),
			).toBe(true);
		});

		it('a fresh annotation’s target under cons is frozen', () => {
			expect(
				Object.isFrozen(
					crossShape(
						handed({
							annotations: [{ as: 'dim', target: { kind: 'at', path: '$.1' } }],
						}),
						structure(),
					).handed.annotations[0]?.target,
				),
			).toBe(true);
		});

		it('the caller’s kept annotation is not frozen', () => {
			const mark: Annotation = {
				as: 'wrong',
				target: { kind: 'at', path: '$.1' },
			};
			crossShape(handed({ annotations: [mark] }), same());
			expect(Object.isFrozen(mark)).toBe(false);
		});

		it('the caller’s announced annotation is not frozen', () => {
			const ghost: Annotation = {
				as: 'wrong',
				target: { kind: 'before', parent: '$.0', index: 0 },
			};
			crossShape(handed({ annotations: [ghost] }), structure());
			expect(Object.isFrozen(ghost)).toBe(false);
		});

		it('the caller’s handed record is not frozen', () => {
			const paths = handed({ selected: '$.1' });
			crossShape(paths, same());
			expect(Object.isFrozen(paths)).toBe(false);
		});
	});

	describe('errors', () => {
		it('never throws on paths that are not paths', () => {
			expect(() =>
				crossShape(
					handed({
						hovered: '',
						selected: '0.0',
						focus: '$..',
						annotations: [
							{ as: 'dim', target: { kind: 'at', path: '\u0000' } },
						],
					}),
					structure(),
				),
			).not.toThrow();
		});
	});
});
