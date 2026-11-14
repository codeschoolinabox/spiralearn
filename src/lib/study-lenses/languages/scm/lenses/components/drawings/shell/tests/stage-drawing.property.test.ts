import fc from 'fast-check';
import { describe, expect, it } from 'vitest';

import type DrawingMode from '../../../../../lib/shapes/types/drawing-mode.js';
import type Shape from '../../../../../lib/shapes/types/shape.js';
import walkSexps from '../../../../../lib/shapes/walk-sexps.js';
import skim from '../../../../../lib/skimming/skim.js';
import type {
	Sexp,
	SexpPath,
	SexpSequence,
} from '../../../../../lib/skimming/types.js';
import gatherSourceFacts from '../../gather-source-facts.js';
import type AnnotationChannel from '../../types/annotation-channel.js';
import type Annotation from '../../types/annotation.js';
import type DrawingCapabilities from '../../types/drawing-capabilities.js';
import type Origin from '../../types/origin.js';
import type SourceFacts from '../../types/source-facts.js';
import crossShape from '../cross-shape.js';
import listUnseenAnnotations from '../list-unseen-annotations.js';
import stageDrawing from '../stage-drawing.js';
import type Announcement from '../types/announcement.js';
import type StageInput from '../types/stage-input.js';

const TOKENS = [
	'(',
	')',
	"'",
	'x',
	'12',
	'"s"',
	';c\n',
	'()',
	'(12 . x)',
	'(1 2 . 3)',
] as const;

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

function origins(): fc.Arbitrary<{ origin: Origin; tree: SexpSequence }> {
	const fromSource = fc
		.array(fc.constantFrom(...TOKENS), { maxLength: 14 })
		.map((tokens) => tokens.join(' '))
		.map((source) => {
			const read = skim(source);
			return { origin: { source, skim: read } as Origin, tree: read.tree };
		});
	const fromTree = trees().map((tree) => ({
		origin: { source: null, tree } as Origin,
		tree,
	}));
	return fc.oneof(fromSource, fromTree);
}

function pathsOf(tree: SexpSequence): SexpPath[] {
	const paths: SexpPath[] = [];
	walkSexps(tree, (_sexp, path) => paths.push(path));
	return paths;
}

function pathsFor(tree: SexpSequence): fc.Arbitrary<SexpPath> {
	return fc.oneof(
		{ weight: 4, arbitrary: fc.constantFrom('$.0', ...pathsOf(tree)) },
		{ weight: 1, arbitrary: fc.constantFrom('$', '$.0.', '$.00', '$.9', '') },
		{ weight: 1, arbitrary: fc.string({ unit: 'binary', maxLength: 6 }) },
	);
}

function annotationsFor(tree: SexpSequence): fc.Arbitrary<Annotation[]> {
	const at = fc.record({
		as: fc.constantFrom('blank', 'target', 'right', 'wrong', 'dim' as const),
		target: fc.record({
			kind: fc.constant('at' as const),
			path: pathsFor(tree),
		}),
	});
	const before = fc.record({
		as: fc.constantFrom('target', 'right', 'wrong', 'dim' as const),
		target: fc.record({
			kind: fc.constant('before' as const),
			parent: fc.oneof(fc.constant('$'), pathsFor(tree)),
			index: fc.integer({ min: -1, max: 6 }),
		}),
	});
	return fc.array(fc.oneof(at, before) as fc.Arbitrary<Annotation>, {
		maxLength: 5,
	});
}

function capabilities(): fc.Arbitrary<DrawingCapabilities> {
	return fc
		.record({
			channels: fc.subarray(['blank', 'mark', 'ghost'] as AnnotationChannel[]),
			shapes: fc.subarray(['elements', 'cons'] as Shape[]),
			honoursFocus: fc.constantFrom<DrawingCapabilities['honoursFocus']>(
				'root',
				'emphasis',
			),
		})
		.map(({ channels, shapes, honoursFocus }) => ({
			shapes,
			needsSource: false,
			skeletonIsShapeOnly: true,
			blankWidthIsNeutral: true,
			honoursFocus,
			channels,
		}));
}

function inputs(): fc.Arbitrary<StageInput> {
	return fc
		.record({
			found: origins(),
			shape: fc.constantFrom<Shape>('elements', 'cons'),
			mode: fc.constantFrom<DrawingMode>('full', 'skeleton'),
			expandAbbreviations: fc.boolean(),
			weightMetric: fc.constantFrom('sexps', 'leaves', 'chars' as const),
		})
		.chain(({ found, shape, mode, expandAbbreviations, weightMetric }) =>
			fc
				.record({
					hovered: fc.option(pathsFor(found.tree)),
					selected: fc.option(pathsFor(found.tree)),
					focus: fc.option(pathsFor(found.tree)),
					annotations: annotationsFor(found.tree),
				})
				.map((handed) =>
					stageInput(found.origin, shape, mode, {
						expandAbbreviations,
						weightMetric,
						handed,
					}),
				),
		);
}

function stageInput(
	origin: Origin,
	shape: Shape,
	mode: DrawingMode,
	rest: Pick<StageInput, 'expandAbbreviations' | 'weightMetric' | 'handed'>,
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
	return { mode, elements, onScreen, ...rest };
}

function announcedAnnotations(
	announcements: ReadonlyArray<Announcement>,
): Annotation[] {
	return announcements.flatMap((one) =>
		one.carries === 'annotation' ? [one.annotation] : [],
	);
}

describe.skip('stageDrawing — properties', () => {
	it("stages crossShape's paths over the route it chose", () => {
		fc.assert(
			fc.property(inputs(), capabilities(), (given, draws) => {
				const staged = stageDrawing(given, draws);
				const { properties } = staged;
				expect({
					hovered: properties.hovered,
					selected: properties.selected,
					focus: properties.focus,
					annotations: properties.annotations,
				}).toEqual(crossShape(given.handed, staged.route).handed);
			}),
		);
	});

	it("announces crossShape's, then the channel check's over what crossed", () => {
		fc.assert(
			fc.property(inputs(), capabilities(), (given, draws) => {
				const staged = stageDrawing(given, draws);
				const change = crossShape(given.handed, staged.route);
				expect(staged.announcements).toEqual([
					...change.announcements,
					...listUnseenAnnotations(change.handed.annotations, draws),
				]);
			}),
		);
	});

	it('announces no handed annotation twice', () => {
		fc.assert(
			fc.property(inputs(), capabilities(), (given, draws) => {
				const announced = announcedAnnotations(
					stageDrawing(given, draws).announcements,
				).filter((one) => given.handed.annotations.includes(one));
				expect(new Set(announced).size).toBe(announced.length);
			}),
		);
	});

	it('passes the facts and the knobs through untouched', () => {
		fc.assert(
			fc.property(inputs(), capabilities(), (given, draws) => {
				const { properties } = stageDrawing(given, draws);
				expect([
					properties.tree,
					properties.spans,
					properties.source,
					properties.failures,
					properties.kinds,
					properties.cons,
					properties.consSpans,
					properties.shape,
					properties.mode,
					properties.expandAbbreviations,
					properties.weightMetric,
				]).toEqual([
					given.onScreen.tree,
					given.onScreen.spans,
					given.onScreen.source,
					given.onScreen.failures,
					given.onScreen.kinds,
					given.onScreen.cons,
					given.onScreen.consSpans,
					given.onScreen.shape,
					given.mode,
					given.expandAbbreviations,
					given.weightMetric,
				]);
			}),
		);
	});

	it('freezes the result, its properties, route and announcements', () => {
		fc.assert(
			fc.property(inputs(), capabilities(), (given, draws) => {
				const staged = stageDrawing(given, draws);
				expect([
					Object.isFrozen(staged),
					Object.isFrozen(staged.properties),
					Object.isFrozen(staged.route),
					Object.isFrozen(staged.announcements),
				]).toEqual([true, true, true, true]);
			}),
		);
	});
});
