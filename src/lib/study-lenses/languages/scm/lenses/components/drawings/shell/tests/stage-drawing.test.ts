import { describe, expect, it } from 'vitest';

import type DrawingMode from '../../../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../../../lib/shapes/types/shape.js';
import skim from '../../../../../lib/skimming/skim.js';
import type { SexpSequence } from '../../../../../lib/skimming/types.js';
import gatherSourceFacts from '../../gather-source-facts.js';
import type AnnotationChannel from '../../types/annotation-channel.js';
import type Annotation from '../../types/annotation.js';
import type DrawingCapabilities from '../../types/drawing-capabilities.js';
import type Origin from '../../types/origin.js';
import type SourceFacts from '../../types/source-facts.js';
import stageDrawing from '../stage-drawing.js';
import type HandedPaths from '../types/handed-paths.js';
import type StageInput from '../types/stage-input.js';

function sourced(source: string): Origin {
	return { source, skim: skim(source) };
}

function synthetic(tree: SexpSequence): Origin {
	return { source: null, tree };
}

type Extra = Partial<
	Pick<StageInput, 'expandAbbreviations' | 'weightMetric'> & {
		readonly handed: Partial<HandedPaths>;
	}
>;

// The stage's input as the shell builds it: both sets of facts gathered from
// one origin in one mode, `onScreen` the elements facts themselves under
// elements.
function input(
	origin: Origin,
	shape: Shape,
	mode: DrawingMode = 'full',
	extra: Extra = {},
): StageInput {
	const elements = gatherSourceFacts(
		origin,
		'elements',
		mode,
	) as SourceFacts & {
		readonly shape: 'elements';
	};
	const onScreen =
		shape === 'elements' ? elements : gatherSourceFacts(origin, 'cons', mode);
	return {
		mode,
		expandAbbreviations: extra.expandAbbreviations ?? false,
		weightMetric: extra.weightMetric ?? 'sexps',
		elements,
		onScreen,
		handed: {
			hovered: null,
			selected: null,
			focus: null,
			annotations: [],
			...extra.handed,
		},
	};
}

function draws(
	channels: ReadonlyArray<AnnotationChannel> = ['blank', 'mark', 'ghost'],
): DrawingCapabilities {
	return {
		shapes: ['elements', 'cons'],
		needsSource: false,
		skeletonIsShapeOnly: true,
		blankWidthIsNeutral: true,
		honoursFocus: 'root',
		channels,
	};
}

function mark(path: string): Annotation {
	return { as: 'target', target: { kind: 'at', path } };
}

function ghost(parent: string, index: number): Annotation {
	return { as: 'target', target: { kind: 'before', parent, index } };
}

describe('stageDrawing', () => {
	describe('zero: nothing handed down', () => {
		it('stages no paths and announces nothing under elements', () => {
			const staged = stageDrawing(input(sourced('(f x)'), 'elements'), draws());
			expect([
				staged.properties.hovered,
				staged.properties.selected,
				staged.properties.focus,
				staged.properties.annotations,
				staged.announcements,
			]).toEqual([null, null, null, [], []]);
		});

		it('stages no paths and announces nothing under cons', () => {
			const staged = stageDrawing(input(sourced('(f x)'), 'cons'), draws());
			expect([
				staged.properties.hovered,
				staged.properties.annotations,
				staged.announcements,
			]).toEqual([null, [], []]);
		});

		it('stages an empty program', () => {
			const staged = stageDrawing(input(sourced(''), 'elements'), draws());
			expect(staged.properties.tree).toEqual([]);
		});
	});

	describe('one: the route', () => {
		it('elements on screen is the same route over the on-screen tree', () => {
			const given = input(sourced('(f x)'), 'elements');
			const { route } = stageDrawing(given, draws());
			expect(route).toEqual({ by: 'same', tree: given.onScreen.tree });
		});

		it('the same route holds the on-screen tree by reference', () => {
			const given = input(sourced('(f x)'), 'elements');
			const { route } = stageDrawing(given, draws());
			expect(route.by === 'same' && route.tree).toBe(given.onScreen.tree);
		});

		it('elements in skeleton mode is the same route too', () => {
			const { route } = stageDrawing(
				input(sourced('(f x)'), 'elements', 'skeleton'),
				draws(),
			);
			expect(route.by).toBe('same');
		});

		it('cons read from a source is the spans route over both sides', () => {
			const given = input(sourced('(1 2 . 3)'), 'cons');
			const { route } = stageDrawing(given, draws());
			expect(route).toEqual({
				by: 'spans',
				elements: { tree: given.elements.tree, spans: given.elements.spans },
				cons: { tree: given.onScreen.tree, spans: given.onScreen.spans },
			});
		});

		it.each([
			['elements', 'tree'],
			['elements', 'spans'],
			['cons', 'tree'],
			['cons', 'spans'],
		] as const)("the spans route's %s %s is the facts' own", (side, field) => {
			const given = input(sourced('(1 2 . 3)'), 'cons');
			const { route } = stageDrawing(given, draws());
			const facts = { elements: given.elements, cons: given.onScreen }[side];
			expect(route.by === 'spans' && route[side][field]).toBe(facts[field]);
		});

		it.each(['elements', 'cons'] as const)(
			"the structure route's %s tree is the facts' own",
			(side) => {
				const given = input(synthetic([['f', 'x']]), 'cons');
				const { route } = stageDrawing(given, draws());
				const facts = { elements: given.elements, cons: given.onScreen }[side];
				expect(route.by === 'structure' && route[side]).toBe(facts.tree);
			},
		);

		it('cons with no elements spans is the structure route', () => {
			const read = input(sourced('(1 2 . 3)'), 'cons');
			const given: StageInput = {
				...read,
				elements: { ...read.elements, spans: null },
			};
			expect(stageDrawing(given, draws()).route.by).toBe('structure');
		});

		it('cons with no on-screen spans is the structure route', () => {
			const read = input(sourced('(1 2 . 3)'), 'cons');
			const given: StageInput = {
				...read,
				onScreen: { ...read.onScreen, spans: null },
			};
			expect(stageDrawing(given, draws()).route.by).toBe('structure');
		});

		it('cons in skeleton mode over a source is the structure route', () => {
			const given = input(sourced('(1 2 . 3)'), 'cons', 'skeleton');
			const { route } = stageDrawing(given, draws());
			expect(route).toEqual({
				by: 'structure',
				elements: given.elements.tree,
				cons: given.onScreen.tree,
			});
		});

		it('cons over a synthetic tree is the structure route', () => {
			const given = input(synthetic([['f', 'x']]), 'cons');
			const { route } = stageDrawing(given, draws());
			expect(route).toEqual({
				by: 'structure',
				elements: given.elements.tree,
				cons: given.onScreen.tree,
			});
		});
	});

	describe('one: the properties', () => {
		it.each([
			'tree',
			'spans',
			'source',
			'failures',
			'kinds',
			'cons',
			'consSpans',
			'shape',
		] as const)("%s is the on-screen facts' own under cons", (field) => {
			const given = input(sourced('(f (g x))'), 'cons');
			expect(stageDrawing(given, draws()).properties[field]).toBe(
				given.onScreen[field],
			);
		});

		it.each([
			'tree',
			'spans',
			'source',
			'failures',
			'kinds',
			'cons',
			'consSpans',
			'shape',
		] as const)("%s is the on-screen facts' own under elements", (field) => {
			const given = input(sourced('(f (g x))'), 'elements');
			expect(stageDrawing(given, draws()).properties[field]).toBe(
				given.onScreen[field],
			);
		});

		it.each(['full', 'skeleton'] as const)(
			'the mode %s passes through',
			(mode) => {
				expect(
					stageDrawing(input(sourced('(f x)'), 'elements', mode), draws())
						.properties.mode,
				).toBe(mode);
			},
		);

		it.each([true, false])(
			'expandAbbreviations %s passes through',
			(expandAbbreviations) => {
				expect(
					stageDrawing(
						input(sourced("'x"), 'elements', 'full', { expandAbbreviations }),
						draws(),
					).properties.expandAbbreviations,
				).toBe(expandAbbreviations);
			},
		);

		it.each(['sexps', 'leaves', 'chars'] as const)(
			'the weight metric %s passes through',
			(weightMetric) => {
				expect(
					stageDrawing(
						input(sourced('(f x)'), 'elements', 'full', { weightMetric }),
						draws(),
					).properties.weightMetric,
				).toBe(weightMetric);
			},
		);

		it('a hover under elements stays where it was', () => {
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'elements', 'full', {
						handed: { hovered: '$.0.1' },
					}),
					draws(),
				).properties.hovered,
			).toBe('$.0.1');
		});

		it('a hover under cons crosses to its cons path', () => {
			expect(
				stageDrawing(
					input(sourced('(1 2 3)'), 'cons', 'full', {
						handed: { hovered: '$.0.1' },
					}),
					draws(),
				).properties.hovered,
			).toBe('$.0.1.0');
		});

		it('a selection under cons crosses by structure over a synthetic tree', () => {
			expect(
				stageDrawing(
					input(synthetic([['1', '2', '3']]), 'cons', 'full', {
						handed: { selected: '$.0.2' },
					}),
					draws(),
				).properties.selected,
			).toBe('$.0.1.1.0');
		});

		it('a focus under cons crosses to its cons path', () => {
			expect(
				stageDrawing(
					input(sourced('(1 2 3)'), 'cons', 'full', {
						handed: { focus: '$.0.2' },
					}),
					draws(),
				).properties.focus,
			).toBe('$.0.1.1.0');
		});

		it('a mark under cons crosses onto its cons path', () => {
			expect(
				stageDrawing(
					input(sourced('(1 2 3)'), 'cons', 'full', {
						handed: { annotations: [mark('$.0.1')] },
					}),
					draws(),
				).properties.annotations,
			).toEqual([mark('$.0.1.0')]);
		});

		it('an annotation of a channel the drawing does not draw is still handed down', () => {
			const blank: Annotation = {
				as: 'blank',
				target: { kind: 'at', path: '$.0.1' },
			};
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'elements', 'full', {
						handed: { annotations: [blank] },
					}),
					draws(['mark']),
				).properties.annotations,
			).toEqual([blank]);
		});
	});

	describe('many: what is announced', () => {
		it('a stale selection under elements is announced absent', () => {
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'elements', 'full', {
						handed: { selected: '$.9' },
					}),
					draws(),
				).announcements,
			).toEqual([{ carries: 'selection', path: '$.9', reason: 'absent' }]);
		});

		it('a selection on the dot under cons is announced as a dot', () => {
			expect(
				stageDrawing(
					input(sourced('(1 2 . 3)'), 'cons', 'full', {
						handed: { selected: '$.0.2' },
					}),
					draws(),
				).announcements,
			).toEqual([{ carries: 'selection', path: '$.0.2', reason: 'dot' }]);
		});

		it('a stale focus over a synthetic tree under cons is announced absent', () => {
			expect(
				stageDrawing(
					input(synthetic([['f', 'x']]), 'cons', 'full', {
						handed: { focus: '$.4' },
					}),
					draws(),
				).announcements,
			).toEqual([{ carries: 'focus', path: '$.4', reason: 'absent' }]);
		});

		it('a stale hover is announced nowhere', () => {
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'cons', 'full', {
						handed: { hovered: '$.9' },
					}),
					draws(),
				).announcements,
			).toEqual([]);
		});

		it('a ghost under cons is announced once, though the drawing draws no ghosts', () => {
			const one = ghost('$.0', 1);
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'cons', 'full', {
						handed: { annotations: [one] },
					}),
					draws(['mark']),
				).announcements,
			).toEqual([
				{ carries: 'annotation', annotation: one, reason: 'ghost-under-cons' },
			]);
		});

		it('a mark on the dot under cons is announced once, though the drawing draws no marks', () => {
			const dot = mark('$.0.2');
			expect(
				stageDrawing(
					input(sourced('(1 2 . 3)'), 'cons', 'full', {
						handed: { annotations: [dot] },
					}),
					draws(['blank']),
				).announcements,
			).toEqual([{ carries: 'annotation', annotation: dot, reason: 'dot' }]);
		});

		it('a crossed mark of a channel the drawing does not draw is announced', () => {
			const one = mark('$.0.1');
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'elements', 'full', {
						handed: { annotations: [one] },
					}),
					draws(['blank', 'ghost']),
				).announcements,
			).toEqual([
				{ carries: 'annotation', annotation: one, reason: 'channel-not-drawn' },
			]);
		});

		it('a crossed ghost under elements of a drawing with no ghosts is announced', () => {
			const one = ghost('$.0', 1);
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'elements', 'full', {
						handed: { annotations: [one] },
					}),
					draws(['mark']),
				).announcements,
			).toEqual([
				{ carries: 'annotation', annotation: one, reason: 'channel-not-drawn' },
			]);
		});

		it("crossShape's announcements come before the channel check's", () => {
			const unseen = mark('$.0.1');
			expect(
				stageDrawing(
					input(sourced('(f x)'), 'elements', 'full', {
						handed: { selected: '$.9', annotations: [unseen] },
					}),
					draws(['blank']),
				).announcements,
			).toEqual([
				{ carries: 'selection', path: '$.9', reason: 'absent' },
				{
					carries: 'annotation',
					annotation: unseen,
					reason: 'channel-not-drawn',
				},
			]);
		});

		it('a mark under cons announced by the channel check carries the crossed record', () => {
			expect(
				stageDrawing(
					input(sourced('(1 2 3)'), 'cons', 'full', {
						handed: { annotations: [mark('$.0.0')] },
					}),
					draws(['blank']),
				).announcements,
			).toEqual([
				{
					carries: 'annotation',
					annotation: mark('$.0.0'),
					reason: 'channel-not-drawn',
				},
			]);
		});

		it('a ghost inside a written () under elements is handed down and not announced', () => {
			const one = ghost('$.0.1', 0);
			const staged = stageDrawing(
				input(sourced('(f ())'), 'elements', 'full', {
					handed: { focus: '$.0', annotations: [one] },
				}),
				draws(),
			);
			expect([staged.properties.annotations, staged.announcements]).toEqual([
				[one],
				[],
			]);
		});
	});

	describe('stated limits: drawn by no drawing, announced by nothing', () => {
		it('a mark outside a focus is handed down and not announced', () => {
			const outside = mark('$.1');
			const staged = stageDrawing(
				input(sourced('(f x) (g y)'), 'elements', 'full', {
					handed: { focus: '$.0', annotations: [outside] },
				}),
				draws(),
			);
			expect([staged.properties.annotations, staged.announcements]).toEqual([
				[outside],
				[],
			]);
		});

		it('a mark under a blank is handed down and not announced', () => {
			const blank: Annotation = {
				as: 'blank',
				target: { kind: 'at', path: '$.0' },
			};
			const under = mark('$.0.1');
			const staged = stageDrawing(
				input(sourced('(f x)'), 'elements', 'full', {
					handed: { annotations: [blank, under] },
				}),
				draws(),
			);
			expect([staged.properties.annotations, staged.announcements]).toEqual([
				[blank, under],
				[],
			]);
		});

		it.each([
			['on a leaf', ghost('$.0.0', 0)],
			['past the end', ghost('$.0', 9)],
			["on '$' beside a focused root", ghost('$', 0)],
		])(
			'a ghost %s under elements is handed down and not announced',
			(_name, one) => {
				const staged = stageDrawing(
					input(sourced('(f ())'), 'elements', 'full', {
						handed: { focus: '$.0', annotations: [one] },
					}),
					draws(),
				);
				expect([staged.properties.annotations, staged.announcements]).toEqual([
					[one],
					[],
				]);
			},
		);
	});

	describe('identity and freezing', () => {
		it('the result is frozen', () => {
			expect(
				Object.isFrozen(
					stageDrawing(input(sourced('(f x)'), 'elements'), draws()),
				),
			).toBe(true);
		});

		it.each(['properties', 'route', 'announcements'] as const)(
			'%s is frozen',
			(field) => {
				expect(
					Object.isFrozen(
						stageDrawing(input(sourced('(1 2 . 3)'), 'cons'), draws())[field],
					),
				).toBe(true);
			},
		);

		it.each(['elements', 'cons'] as const)(
			"a spans route's %s side is frozen",
			(side) => {
				const { route } = stageDrawing(
					input(sourced('(1 2 . 3)'), 'cons'),
					draws(),
				);
				expect(Object.isFrozen(route.by === 'spans' && route[side])).toBe(true);
			},
		);

		it("the caller's annotation is handed down by reference and left unfrozen", () => {
			const one = mark('$.0.1');
			const staged = stageDrawing(
				input(sourced('(f x)'), 'elements', 'full', {
					handed: { annotations: [one] },
				}),
				draws(),
			);
			expect([
				staged.properties.annotations[0] === one,
				Object.isFrozen(one),
			]).toEqual([true, false]);
		});

		it('a synthetic tree is not frozen by staging', () => {
			const tree: SexpSequence = [['f', 'x']];
			stageDrawing(input(synthetic(tree), 'cons'), draws());
			expect(Object.isFrozen(tree)).toBe(false);
		});
	});

	describe('exceptions: never throws', () => {
		it.each(['', '$', '$.', '$.00', 'x.y', '$.0.', '\u0000'])(
			'a handed path %j stages without throwing',
			(path) => {
				expect(() =>
					stageDrawing(
						input(sourced('(f x)'), 'cons', 'full', {
							handed: {
								hovered: path,
								selected: path,
								focus: path,
								annotations: [mark(path), ghost(path, 0)],
							},
						}),
						draws(),
					),
				).not.toThrow();
			},
		);
	});
});
