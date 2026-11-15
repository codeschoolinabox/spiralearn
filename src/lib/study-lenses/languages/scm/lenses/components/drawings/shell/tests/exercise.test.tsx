// @vitest-environment jsdom

import { readFileSync } from 'node:fs';
import path from 'node:path';

import {
	act,
	cleanup,
	fireEvent,
	render,
	screen,
} from '@testing-library/react';
import React, { type ReactElement } from 'react';
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest';

import skim from '../../../../../lib/skimming/skim.js';
import type {
	SexpPath,
	SexpSequence,
} from '../../../../../lib/skimming/types.js';
import type Annotation from '../../types/annotation.js';
import type DrawingCapabilities from '../../types/drawing-capabilities.js';
import type DrawingProperties from '../../types/drawing-properties.js';
import type Drawing from '../../types/drawing.js';
import type Origin from '../../types/origin.js';
import Exercise from '../exercise.jsx';
import type ExerciseProperties from '../types/exercise-properties.js';
import type Feedback from '../types/feedback.js';
import type HandedPaths from '../types/handed-paths.js';
import type LensNeeds from '../types/lens-needs.js';

afterEach(cleanup);

type Picture = Mock<(properties: DrawingProperties) => ReactElement>;

type Probe = { readonly drawing: Drawing; readonly picture: Picture };

const ALL: DrawingCapabilities = {
	shapes: ['elements', 'cons'],
	needsSource: false,
	skeletonIsShapeOnly: true,
	blankWidthIsNeutral: true,
	honoursFocus: 'root',
	channels: ['blank', 'mark', 'ghost'],
};

const NEEDS: LensNeeds = {
	shapes: ['elements', 'cons'],
	sourceShown: true,
	shapeOnlySkeleton: false,
	channels: ['mark'],
};

const NOTHING: HandedPaths = {
	hovered: null,
	selected: null,
	focus: null,
	annotations: [],
};

const REGIONS = ['task', 'status', 'stage', 'feedback', 'controls', 'help'];

const DOT_SENTENCE =
	'The target was a dot, which the probe, in the cons shape, has no cell for.';

function probe(id = 'probe', draws: Partial<DrawingCapabilities> = {}): Probe {
	const picture: Picture = vi.fn(() => <div className="probe-picture" />);
	return {
		picture,
		drawing: {
			id,
			label: `the ${id}`,
			blurb: `the ${id}'s blurb`,
			draws: { ...ALL, ...draws },
			render: picture,
			legend: () => <p className="probe-legend">legend of the {id}</p>,
		},
	};
}

function sourced(source: string): Origin {
	return { source, skim: skim(source) };
}

function synthetic(tree: SexpSequence): Origin {
	return { source: null, tree };
}

function target(path: SexpPath): Annotation {
	return { as: 'target', target: { kind: 'at', path } };
}

function blank(path: SexpPath): Annotation {
	return { as: 'blank', target: { kind: 'at', path } };
}

function handed(changes: Partial<HandedPaths>): HandedPaths {
	return { ...NOTHING, ...changes };
}

function message(text: string, detail: string | null = null): Feedback {
	return { tone: 'neutral', message: text, detail };
}

function properties(
	drawing: Drawing,
	changes: Partial<ExerciseProperties> = {},
): ExerciseProperties {
	return {
		id: 'lens',
		task: 'Point at the dot.',
		status: '1 of 3',
		help: 'Why you are asked.',
		feedback: null,
		knobs: [],
		onKnob: vi.fn(),
		drawings: [drawing],
		drawingId: drawing.id,
		needs: NEEDS,
		onDrawing: vi.fn(),
		origin: sourced('(1 2 3)'),
		shape: 'elements',
		onShape: vi.fn(),
		mode: 'full',
		expandAbbreviations: false,
		weightMetric: 'sexps',
		handed: NOTHING,
		onHover: vi.fn(),
		onSelect: vi.fn(),
		onFocus: vi.fn(),
		...changes,
	};
}

function mount(given: ExerciseProperties): (next: ExerciseProperties) => void {
	const view = render(<Exercise {...given} />);
	return (next) => {
		view.rerender(<Exercise {...next} />);
	};
}

function lastProps(picture: Picture): DrawingProperties {
	return picture.mock.lastCall?.[0] as DrawingProperties;
}

function region(name: string): HTMLElement {
	return document.getElementById(`lens-${name}`) as HTMLElement;
}

function shown(): string | null {
	return document.querySelector('p.feedback-message')?.textContent ?? null;
}

function says(): string | null {
	return document.querySelector('p.stage-says')?.textContent ?? null;
}

function report(
	picture: Picture,
	channel: 'onHover' | 'onSelect',
	path: SexpPath | null,
): void {
	act(() => {
		lastProps(picture)[channel](path);
	});
}

function readSheet(): string {
	return readFileSync(
		path.join(import.meta.dirname, '..', 'exercise.css'),
		'utf8',
	);
}

function childClasses(element: Element): ReadonlyArray<string> {
	return Array.from(element.children, (child) => child.className);
}

describe('Exercise', () => {
	describe('the six regions', () => {
		it('renders the six regions in their fixed order', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(
				Array.from(
					document.querySelectorAll<HTMLElement>('div.exercise > section'),
					(section) => section.dataset.region,
				),
			).toEqual(REGIONS);
		});

		it.each(REGIONS)('scopes the %s region id by the lens id', (name) => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(region(name).dataset.region).toBe(name);
		});

		it('keeps an empty status region in its place', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing, { status: null })} />);
			expect(region('status').textContent).toBe('');
		});

		it('shows the task as given', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(region('task').textContent).toBe('Point at the dot.');
		});

		it('puts a markup-looking task on the page as text', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing, { task: '<i>x</i>' })} />);
			expect(region('task').querySelector('i')).toBeNull();
		});

		it.each(['controls', 'help'])('shuts the %s on arrival', (name) => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(
				(
					document.getElementById(
						`lens-${name}-disclosure`,
					) as HTMLDetailsElement
				).open,
			).toBe(false);
		});

		it('puts the picker before the knobs in the controls', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(
				Array.from(
					region('controls').querySelectorAll('div.drawing-picker, div.knobs'),
					(element) => element.className,
				),
			).toEqual(['drawing-picker', 'knobs']);
		});

		it('tells the picker a synthetic tree has no source', () => {
			const { drawing } = probe();
			const { drawing: onSource } = probe('rainbow', { needsSource: true });
			render(
				<Exercise
					{...properties(drawing, {
						drawings: [drawing, onSource],
						origin: synthetic([['a']]),
					})}
				/>,
			);
			expect(
				region('controls').querySelector('p.picker-says')?.textContent,
			).toBe(
				'this tree was not typed, so the drawings made over the text are not offered',
			);
		});

		it.each(['probe', 'boxes'])(
			'opens the help on the %s, its blurb and legend, then the lens help',
			(id) => {
				const { drawing } = probe(id);
				render(<Exercise {...properties(drawing)} />);
				expect(
					Array.from(
						region('help').querySelectorAll('h3, p, div.lens-help'),
						(element) => element.textContent,
					),
				).toEqual([
					`the ${id}`,
					`the ${id}'s blurb`,
					`legend of the ${id}`,
					'Why you are asked.',
				]);
			},
		);

		it('names no drawing in the help when none is chosen', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing, { drawingId: 'gone' })} />);
			expect(region('help').querySelector('h3')).toBeNull();
		});
	});

	describe('the stage', () => {
		it('has no trail without a focus', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(document.querySelector('nav.path-trail')).toBeNull();
		});

		it('heads the stage with the trail under a focus', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, { handed: handed({ focus: '$.0.1' }) })}
				/>,
			);
			expect(childClasses(region('stage'))).toEqual([
				'path-trail',
				'stage-body',
			]);
		});

		it('names the focus in the elements tree', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, {
						shape: 'cons',
						handed: handed({ focus: '$.0.1' }),
					})}
				/>,
			);
			expect(document.querySelector('nav.path-trail')?.textContent).toBe(
				'whole source›form 1›element 1',
			);
		});

		it('leaves a focus through the root crumb', () => {
			const { drawing } = probe();
			const onFocus = vi.fn();
			render(
				<Exercise
					{...properties(drawing, {
						handed: handed({ focus: '$.0.1' }),
						onFocus,
					})}
				/>,
			);
			fireEvent.click(screen.getByRole('button', { name: 'whole source' }));
			expect(onFocus).toHaveBeenCalledWith(null);
		});

		it('says so when no drawing is chosen', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing, { drawingId: 'gone' })} />);
			expect(says()).toBe('no drawing is chosen');
		});

		it('says so when the chosen drawing is not offered', () => {
			const { drawing } = probe('probe', { channels: ['mark'] });
			render(
				<Exercise
					{...properties(drawing, { needs: { ...NEEDS, channels: ['ghost'] } })}
				/>,
			);
			expect(says()).toBe('the probe is not offered in this exercise');
		});

		it.each([
			['elements', 'cons', 'the probe draws only the elements shape'],
			['cons', 'elements', 'the probe draws only the cons shape'],
		] as const)(
			'says a drawing of %s alone draws only that shape under %s',
			(drawn, onScreen, sentence) => {
				const { drawing } = probe('probe', { shapes: [drawn] });
				render(<Exercise {...properties(drawing, { shape: onScreen })} />);
				expect(says()).toBe(sentence);
			},
		);

		it('draws nothing in place of a disabled drawing', () => {
			const { drawing, picture } = probe('probe', { shapes: ['elements'] });
			render(<Exercise {...properties(drawing, { shape: 'cons' })} />);
			expect(picture).not.toHaveBeenCalled();
		});

		it.each([
			['elements', [['1', '2', '3']]],
			['cons', [['1', ['2', ['3', '()']]]]],
		] as const)('draws the %s tree on screen', (shape, tree) => {
			const { drawing, picture } = probe();
			render(<Exercise {...properties(drawing, { shape })} />);
			expect(lastProps(picture).tree).toEqual(tree);
		});

		it('hands the drawing its marks crossed into the cons shape', () => {
			const { drawing, picture } = probe();
			render(
				<Exercise
					{...properties(drawing, {
						shape: 'cons',
						handed: handed({ annotations: [target('$.0.2')] }),
					})}
				/>,
			);
			expect(lastProps(picture).annotations).toEqual([target('$.0.1.1.0')]);
		});
	});

	describe('the source pane', () => {
		it('sits beside the drawn picture', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(
				childClasses(
					region('stage').querySelector('div.stage-body') as Element,
				),
			).toEqual(['stage-drawing', 'source-pane']);
		});

		it.each<[string, (drawing: Drawing) => Partial<ExerciseProperties>]>([
			[
				'the lens hides the source',
				() => ({ needs: { ...NEEDS, sourceShown: false } }),
			],
			['the tree was not typed', () => ({ origin: synthetic([['1', '2']]) })],
			['the mode is skeleton', () => ({ mode: 'skeleton' })],
			[
				'the lens declares blanks',
				() => ({ needs: { ...NEEDS, channels: ['blank'] } }),
			],
			[
				'the lens hands down a blank',
				() => ({ handed: handed({ annotations: [blank('$.0.0')] }) }),
			],
			[
				'no picture is drawn',
				() => ({
					shape: 'cons',
					drawings: [probe('probe', { shapes: ['elements'] }).drawing],
				}),
			],
		])('is not seated where %s', (_case, changes) => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing, changes(drawing))} />);
			expect(document.querySelector('pre.source-pane')).toBeNull();
		});

		it('is not seated beside a drawing made on the source', () => {
			const { drawing } = probe('rainbow', { needsSource: true });
			render(<Exercise {...properties(drawing)} />);
			expect(document.querySelector('pre.source-pane')).toBeNull();
		});

		it.each([
			['onHover', 'mouseEnter'],
			['onSelect', 'click'],
		] as const)(
			'reports the text pointed at to %s uncrossed, under cons',
			(channel, event) => {
				const { drawing } = probe();
				const callback = vi.fn();
				render(
					<Exercise
						{...properties(drawing, { shape: 'cons', [channel]: callback })}
					/>,
				);
				fireEvent[event](
					document.querySelector(
						'pre.source-pane span[data-path="$.0.1"]',
					) as Element,
				);
				expect(callback).toHaveBeenCalledWith('$.0.1');
			},
		);
	});

	describe('crossing back', () => {
		it.each([
			['elements', '$.0.0', '$.0.0'],
			['cons', '$.0.1.0', '$.0.1'],
			['cons', '$.0.1', null],
			['elements', '$.9', null],
			['cons', null, null],
		] as const)(
			'under %s, a hover on %s reaches the lens as %s',
			(shape, path, crossed) => {
				const { drawing, picture } = probe();
				const onHover = vi.fn();
				render(<Exercise {...properties(drawing, { shape, onHover })} />);
				report(picture, 'onHover', path);
				expect(onHover).toHaveBeenLastCalledWith(crossed);
			},
		);

		it('never announces a hover that cannot cross', () => {
			const { drawing, picture } = probe();
			render(<Exercise {...properties(drawing, { shape: 'cons' })} />);
			report(picture, 'onHover', '$.0.1');
			expect(shown()).toBeNull();
		});

		it.each([
			['elements', '$.0.0', '$.0.0'],
			['cons', '$.0.1.1.0', '$.0.2'],
			['cons', null, null],
		] as const)(
			'under %s, a click on %s selects %s',
			(shape, path, crossed) => {
				const { drawing, picture } = probe();
				const onSelect = vi.fn();
				render(<Exercise {...properties(drawing, { shape, onSelect })} />);
				report(picture, 'onSelect', path);
				expect(onSelect).toHaveBeenLastCalledWith(crossed);
			},
		);

		it('calls nothing for a click that cannot cross', () => {
			const { drawing, picture } = probe();
			const onSelect = vi.fn();
			render(
				<Exercise {...properties(drawing, { shape: 'cons', onSelect })} />,
			);
			report(picture, 'onSelect', '$.0.1');
			expect(onSelect).not.toHaveBeenCalled();
		});

		it.each([
			[
				'cons',
				'$.0.1',
				'That click, in the probe, in the cons shape, could not become a selection: it was on a part nobody wrote, which stands for the rest of a list.',
			],
			[
				'elements',
				'$.9',
				'That click points at nothing in this program, so the probe, in the elements shape, cannot show it.',
			],
		] as const)(
			'under %s, announces a click on %s that cannot cross',
			(shape, path, sentence) => {
				const { drawing, picture } = probe();
				render(<Exercise {...properties(drawing, { shape })} />);
				report(picture, 'onSelect', path);
				expect(shown()).toBe(sentence);
			},
		);
	});

	describe('the feedback slot', () => {
		it.each(['right', 'wrong', 'neutral', 'progress'] as const)(
			'shows the lens message with its %s tone',
			(tone) => {
				const { drawing } = probe();
				render(
					<Exercise
						{...properties(drawing, {
							feedback: { tone, message: 'Well done.', detail: null },
						})}
					/>,
				);
				expect(
					(document.querySelector('p.feedback-message') as HTMLElement).dataset
						.tone,
				).toBe(tone);
			},
		);

		it('discloses the detail', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, {
						feedback: message('Two misses.', 'line 1\nline 2'),
					})}
				/>,
			);
			expect(
				document.getElementById('lens-feedback-detail')?.textContent,
			).toContain('line 1\nline 2');
		});

		it('has no detail disclosure without a detail', () => {
			const { drawing } = probe();
			render(
				<Exercise {...properties(drawing, { feedback: message('Done.') })} />,
			);
			expect(document.getElementById('lens-feedback-detail')).toBeNull();
		});

		it('puts a markup-looking message on the page as text', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, { feedback: message('<b>bold</b>') })}
				/>,
			);
			expect(shown()).toBe('<b>bold</b>');
		});

		it.each([
			['probe', DOT_SENTENCE],
			[
				'boxes',
				'The target was a dot, which the boxes, in the cons shape, has no cell for.',
			],
		])(
			'names the %s and the shape when a mark cannot cross',
			(id, sentence) => {
				const { drawing } = probe(id);
				render(
					<Exercise
						{...properties(drawing, {
							origin: sourced('(1 2 . 3)'),
							shape: 'cons',
							handed: handed({ annotations: [target('$.0.2')] }),
						})}
					/>,
				);
				expect(shown()).toBe(sentence);
			},
		);

		it('empties the slot when the mark crosses again', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				shape: 'cons',
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, shape: 'elements' });
			expect(shown()).toBeNull();
		});

		it('draws the mark again back in the elements shape', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				shape: 'cons',
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, shape: 'elements' });
			expect(lastProps(picture).annotations).toEqual([target('$.0.2')]);
		});

		it('keeps a click announcement over a fresh but equal lens message', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				shape: 'cons',
				feedback: message('Keep going.'),
			});
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({ ...given, feedback: message('Keep going.') });
			expect(shown()).toMatch(/^That click/);
		});

		it('lets a changed lens message take the slot from a click', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				shape: 'cons',
				feedback: message('Keep going.'),
			});
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({ ...given, feedback: message('Found it.') });
			expect(shown()).toBe('Found it.');
		});

		it('keeps a later lens message over equal announcements re-derived', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				shape: 'cons',
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			expect(shown()).toBe('Found it.');
		});

		it('gives the slot to the announcements when both change at once', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, shape: 'cons', feedback: message('Found it.') });
			expect(shown()).toBe(DOT_SENTENCE);
		});

		it('keeps an announcement when the lens message goes to nothing', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				feedback: message('Find the dot.'),
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, shape: 'cons' });
			next({ ...given, shape: 'cons', feedback: null });
			expect(shown()).toBe(DOT_SENTENCE);
		});

		it('empties the slot when the lens message it holds goes to nothing', () => {
			const { drawing } = probe();
			const given = properties(drawing, { feedback: message('Find it.') });
			const next = mount(given);
			next({ ...given, feedback: null });
			expect(shown()).toBeNull();
		});

		it('keeps the lens message when the announcements go to none', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				shape: 'cons',
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({ ...given, feedback: message('Found it.'), shape: 'elements' });
			expect(shown()).toBe('Found it.');
		});

		it('empties the slot, never restoring an older lens message, when the announcements it holds go to none', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				feedback: message('Find the dot.'),
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, shape: 'cons' });
			next({ ...given, shape: 'elements' });
			expect(shown()).toBeNull();
		});
	});

	describe('gathering', () => {
		it('gathers nothing again for a fresh origin of the same source', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing);
			const next = mount(given);
			const first = lastProps(picture).tree;
			next({ ...given, origin: sourced('(1 2 3)') });
			expect(lastProps(picture).tree).toBe(first);
		});

		it('gathers again for a changed source', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing);
			const next = mount(given);
			next({ ...given, origin: sourced('(a b)') });
			expect(lastProps(picture).tree).toEqual([['a', 'b']]);
		});

		it('gathers again for a new synthetic tree', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, { origin: synthetic([['a']]) });
			const next = mount(given);
			const tree: SexpSequence = [['a']];
			next({ ...given, origin: synthetic(tree) });
			expect(lastProps(picture).tree).toBe(tree);
		});
	});

	describe('review additions', () => {
		it('shows the status as given', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(region('status').textContent).toBe('1 of 3');
		});

		it('draws the lens knobs in the controls', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, {
						knobs: [
							{
								kind: 'toggle',
								name: 'source',
								label: 'show source',
								value: true,
								describe: null,
							},
						],
					})}
				/>,
			);
			expect(region('controls').querySelector('div.knob')?.textContent).toBe(
				'show source',
			);
		});

		it.each([
			['onShape', 'cons', 'cons'],
			['onDrawing', 'the probe', 'probe'],
		] as const)('reports a picker press to %s', (channel, name, value) => {
			const { drawing } = probe();
			const callback = vi.fn();
			render(<Exercise {...properties(drawing, { [channel]: callback })} />);
			fireEvent.click(screen.getByRole('button', { name, hidden: true }));
			expect(callback).toHaveBeenCalledWith(value);
		});

		it('hands the drawing the lens mode, abbreviations and weight', () => {
			const { drawing, picture } = probe();
			render(
				<Exercise
					{...properties(drawing, {
						mode: 'skeleton',
						expandAbbreviations: true,
						weightMetric: 'chars',
					})}
				/>,
			);
			expect(lastProps(picture)).toMatchObject({
				mode: 'skeleton',
				expandAbbreviations: true,
				weightMetric: 'chars',
			});
		});

		it('gathers again when the mode changes', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing);
			const next = mount(given);
			next({ ...given, mode: 'skeleton' });
			expect(Object.keys(lastProps(picture).kinds)).toEqual([]);
		});

		it('announces the feedback politely', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(region('feedback').getAttribute('aria-live')).toBe('polite');
		});

		it('keeps a click announcement when the staged announcements go to none', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				shape: 'cons',
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({ ...given, handed: NOTHING });
			expect(shown()).toMatch(/^That click/);
		});

		it('lets a lens message whose tone alone changed take the slot', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				shape: 'cons',
				feedback: message('Done.'),
			});
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({
				...given,
				feedback: { tone: 'right', message: 'Done.', detail: null },
			});
			expect(shown()).toBe('Done.');
		});

		it('lets changed announcements of the same count take the slot', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				shape: 'cons',
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({
					annotations: [{ as: 'wrong', target: { kind: 'at', path: '$.0.2' } }],
				}),
			});
			expect(shown()).toMatch(/^The wrong answer was a dot/);
		});
	});

	describe('implementation additions', () => {
		it('lays the stage body out as a wrapping flex row', () => {
			expect(readSheet()).toMatch(
				/\.exercise \.stage-body\s*\{[^}]*display:\s*flex;[^}]*flex-wrap:\s*wrap/u,
			);
		});

		it.each([
			['a shape change', { shape: 'elements' }],
			['a change of the source', { origin: sourced('(1 2 3 4)') }],
		] as const)('empties a held click announcement on %s', (_case, move) => {
			const { drawing, picture } = probe();
			const given = properties(drawing, { shape: 'cons' });
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({ ...given, ...move });
			expect(shown()).toBeNull();
		});

		it('says a held announcement again under the shape that changed', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				handed: handed({ annotations: [target('$.0.9')] }),
			});
			const next = mount(given);
			next({ ...given, shape: 'cons' });
			expect(shown()).toMatch(/in the cons shape/);
		});

		it('says a held announcement again naming the drawing that changed', () => {
			const { drawing: alpha } = probe('alpha');
			const { drawing: beta } = probe('beta');
			const given = properties(alpha, {
				drawings: [alpha, beta],
				handed: handed({ annotations: [target('$.0.9')] }),
			});
			const next = mount(given);
			next({ ...given, drawingId: 'beta' });
			expect(shown()).toMatch(/the beta/);
		});

		it('keeps a lens message over equal announcements when the drawing changes', () => {
			const { drawing: alpha } = probe('alpha');
			const { drawing: beta } = probe('beta');
			const given = properties(alpha, {
				drawings: [alpha, beta],
				handed: handed({ annotations: [target('$.0.9')] }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({ ...given, feedback: message('Found it.'), drawingId: 'beta' });
			expect(shown()).toBe('Found it.');
		});

		it('empties a held click announcement on a swap of the synthetic tree', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				shape: 'cons',
				origin: synthetic([['a', 'b']]),
			});
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({ ...given, origin: synthetic([['c', 'd']]) });
			expect(shown()).toBeNull();
		});

		it('puts the lens id on the exercise', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(document.querySelector('div.exercise')?.id).toBe('lens');
		});

		it.each([
			[
				'the chosen drawing is not offered',
				{ needs: { ...NEEDS, channels: ['ghost'] } },
				{ channels: ['mark'] },
				'probe',
			],
			['no drawing is chosen', {}, {}, 'gone'],
		] as const)(
			'is not seated where %s',
			(_case, needsChange, draws, drawingId) => {
				const { drawing } = probe('probe', draws);
				render(
					<Exercise {...properties(drawing, { ...needsChange, drawingId })} />,
				);
				expect(document.querySelector('pre.source-pane')).toBeNull();
			},
		);

		it('says so when the chosen drawing needs a source the tree does not have', () => {
			const { drawing } = probe('rainbow', { needsSource: true });
			render(
				<Exercise {...properties(drawing, { origin: synthetic([['a']]) })} />,
			);
			expect(says()).toBe('the rainbow is not offered in this exercise');
		});

		it('lights the text of the lens hovered node in the pane', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, { handed: handed({ hovered: '$.0.1' }) })}
				/>,
			);
			expect(
				document
					.querySelector('pre.source-pane span[data-path="$.0.1"]')
					?.classList.contains('lit'),
			).toBe(true);
		});

		it.each([
			['lens-controls-disclosure', 'controls'],
			['lens-help-disclosure', 'how to read this'],
		])('names the %s disclosure %s', (id, summary) => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing)} />);
			expect(
				document.getElementById(id)?.querySelector('summary')?.textContent,
			).toBe(summary);
		});

		it('names the feedback detail disclosure details', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, { feedback: message('Done.', 'why') })}
				/>,
			);
			expect(
				document
					.getElementById('lens-feedback-detail')
					?.querySelector('summary')?.textContent,
			).toBe('details');
		});

		it('shows the chosen shape pressed in the picker', () => {
			const { drawing } = probe();
			render(<Exercise {...properties(drawing, { shape: 'cons' })} />);
			expect(
				screen
					.getByRole('button', { name: 'cons', hidden: true })
					.getAttribute('aria-pressed'),
			).toBe('true');
		});

		it('shows the chosen drawing pressed in the picker', () => {
			const { drawing } = probe();
			const { drawing: boxes } = probe('boxes');
			render(
				<Exercise
					{...properties(drawing, {
						drawings: [drawing, boxes],
						drawingId: 'boxes',
					})}
				/>,
			);
			expect(
				screen
					.getByRole('button', { name: 'the boxes', hidden: true })
					.getAttribute('aria-pressed'),
			).toBe('true');
		});

		it('offers the shapes the lens declares', () => {
			const { drawing } = probe();
			render(
				<Exercise
					{...properties(drawing, {
						needs: { ...NEEDS, shapes: ['elements'] },
					})}
				/>,
			);
			expect(
				Array.from(
					region('controls').querySelectorAll(
						'div.picker-row:first-child button',
					),
					(button) => button.textContent,
				),
			).toEqual(['elements']);
		});

		it('offers the drawings given', () => {
			const { drawing } = probe();
			const { drawing: boxes } = probe('boxes');
			render(
				<Exercise {...properties(drawing, { drawings: [drawing, boxes] })} />,
			);
			expect(
				Array.from(
					region('controls').querySelectorAll(
						'div.picker-row:last-child button',
					),
					(button) => button.textContent,
				),
			).toEqual(['the probe', 'the boxes']);
		});

		it('reports a knob change to onKnob', () => {
			const { drawing } = probe();
			const onKnob = vi.fn();
			render(
				<Exercise
					{...properties(drawing, {
						onKnob,
						knobs: [
							{
								kind: 'toggle',
								name: 'source',
								label: 'show source',
								value: true,
								describe: null,
							},
						],
					})}
				/>,
			);
			fireEvent.click(screen.getByRole('checkbox', { hidden: true }));
			expect(onKnob).toHaveBeenCalledWith('source', false);
		});

		it('gathers again when the shape changes', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing);
			const next = mount(given);
			next({ ...given, shape: 'cons' });
			expect(lastProps(picture).tree).toEqual([['1', ['2', ['3', '()']]]]);
		});

		it('lets a lens message whose detail alone changed take the slot', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				shape: 'cons',
				feedback: message('Done.', 'first'),
			});
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({ ...given, feedback: message('Done.', 'second') });
			expect(
				document.getElementById('lens-feedback-detail')?.textContent,
			).toContain('second');
		});

		it('keeps a click announcement when the lens message goes to nothing', () => {
			const { drawing, picture } = probe();
			const given = properties(drawing, {
				shape: 'cons',
				feedback: message('Keep going.'),
			});
			const next = mount(given);
			report(picture, 'onSelect', '$.0.1');
			next({ ...given, feedback: null });
			expect(shown()).toMatch(/^That click/);
		});

		it('lets announcements that gained one take the slot', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				origin: sourced('(1 2 . 3)'),
				shape: 'cons',
				handed: handed({ annotations: [target('$.0.2')] }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({ annotations: [target('$.0.2'), target('$.0.2')] }),
			});
			expect(shown()).toBe(
				"2 things can't be shown in the probe, in the cons shape.",
			);
		});

		it('lets an announcement of another path take the slot', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				handed: handed({ annotations: [target('$.8')] }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({ annotations: [target('$.9')] }),
			});
			expect(shown()).toMatch(/^The target points at nothing/);
		});

		it('lets an announcement of another carrier take the slot', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				handed: handed({ selected: '$.8' }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({ focus: '$.8' }),
			});
			expect(shown()).toMatch(/^The focus points at nothing/);
		});

		it('lets a selection announcement of another path take the slot', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				handed: handed({ selected: '$.8' }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({ selected: '$.9' }),
			});
			expect(shown()).toMatch(/^The selection points at nothing/);
		});

		it('keeps a later lens message over an equal selection announcement re-derived', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				handed: handed({ selected: '$.8' }),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({ selected: '$.8' }),
			});
			expect(shown()).toBe('Found it.');
		});

		it('keeps a later lens message over an equal ghost announcement re-derived', () => {
			const { drawing } = probe();
			const given = properties(drawing, {
				shape: 'cons',
				handed: handed({
					annotations: [
						{
							as: 'target',
							target: { kind: 'before', parent: '$.0', index: 1 },
						},
					],
				}),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({
				...given,
				feedback: message('Found it.'),
				handed: handed({
					annotations: [
						{
							as: 'target',
							target: { kind: 'before', parent: '$.0', index: 1 },
						},
					],
				}),
			});
			expect(shown()).toBe('Found it.');
		});

		it.each([
			['parent', { kind: 'before', parent: '$', index: 1 }],
			['index', { kind: 'before', parent: '$.0', index: 2 }],
		] as const)(
			'lets a ghost announcement of another %s take the slot',
			(_case, moved) => {
				const { drawing } = probe();
				const given = properties(drawing, {
					shape: 'cons',
					handed: handed({
						annotations: [
							{
								as: 'target',
								target: { kind: 'before', parent: '$.0', index: 1 },
							},
						],
					}),
				});
				const next = mount(given);
				next({ ...given, feedback: message('Found it.') });
				next({
					...given,
					feedback: message('Found it.'),
					handed: handed({ annotations: [{ as: 'target', target: moved }] }),
				});
				expect(shown()).toMatch(/^The target marks a place/);
			},
		);

		it('lets an announcement of another reason take the slot', () => {
			const { drawing } = probe('probe', { channels: ['mark'] });
			const given = properties(drawing, {
				handed: handed({
					annotations: [
						{
							as: 'target',
							target: { kind: 'before', parent: '$.0', index: 1 },
						},
					],
				}),
			});
			const next = mount(given);
			next({ ...given, feedback: message('Found it.') });
			next({ ...given, feedback: message('Found it.'), shape: 'cons' });
			expect(shown()).toMatch(/^The target marks a place/);
		});
	});
});
