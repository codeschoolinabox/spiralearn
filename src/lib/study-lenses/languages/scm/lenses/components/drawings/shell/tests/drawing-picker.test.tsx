// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type Shape from '../../../../../lib/shapes/types/shape.js';
import type DrawingCapabilities from '../../types/drawing-capabilities.js';
import type Drawing from '../../types/drawing.js';
import DrawingPicker from '../drawing-picker.jsx';
import type LensNeeds from '../types/lens-needs.js';

afterEach(cleanup);

const BOTH: DrawingCapabilities = {
	shapes: ['elements', 'cons'],
	needsSource: false,
	skeletonIsShapeOnly: true,
	blankWidthIsNeutral: true,
	honoursFocus: 'root',
	channels: ['mark', 'blank', 'ghost'],
};

function drawing(id: string, draws: Partial<DrawingCapabilities>): Drawing {
	return {
		id,
		label: `the ${id}`,
		blurb: '',
		draws: { ...BOTH, ...draws },
		render: () => null,
		legend: () => null,
	};
}

const TREE = drawing('tree', {});
const ON_SOURCE = drawing('rainbow', {
	needsSource: true,
	shapes: ['elements'],
});
const SPANS = drawing('icicle', { skeletonIsShapeOnly: false });
const NO_GHOST = drawing('arcs', { channels: ['mark', 'blank'] });
const ELEMENTS_ONLY = drawing('boxes', { shapes: ['elements'] });
const ALL = [TREE, ON_SOURCE, SPANS, NO_GHOST, ELEMENTS_ONLY];

const NEEDS: LensNeeds = {
	shapes: ['elements', 'cons'],
	sourceShown: true,
	shapeOnlySkeleton: false,
	channels: ['mark'],
};

type Mount = {
	readonly drawings?: ReadonlyArray<Drawing>;
	readonly needs?: Partial<LensNeeds>;
	readonly hasSource?: boolean;
	readonly shape?: Shape;
	readonly drawingId?: string;
	readonly onShape?: (shape: Shape) => void;
	readonly onDrawing?: (id: string) => void;
};

function mount(options: Mount = {}): HTMLElement | null {
	render(
		<DrawingPicker
			drawings={options.drawings ?? ALL}
			needs={{ ...NEEDS, ...options.needs }}
			hasSource={options.hasSource ?? true}
			shape={options.shape ?? 'elements'}
			drawingId={options.drawingId ?? 'tree'}
			onShape={options.onShape ?? vi.fn()}
			onDrawing={options.onDrawing ?? vi.fn()}
		/>,
	);
	return document.querySelector<HTMLElement>('div.drawing-picker');
}

function group(name: string): HTMLElement {
	return screen.getByRole('group', { name });
}

function buttons(name: string): HTMLButtonElement[] {
	return Array.from(group(name).querySelectorAll('button'));
}

function texts(name: string): string[] {
	return buttons(name).map((button) => button.textContent);
}

function pressed(name: string): string[] {
	return buttons(name)
		.filter((button) => button.getAttribute('aria-pressed') === 'true')
		.map((button) => button.textContent);
}

function disabled(name: string): string[] {
	return buttons(name)
		.filter((button) => button.disabled)
		.map((button) => button.textContent);
}

describe.skip('DrawingPicker', () => {
	describe('zero', () => {
		it('no drawings: the drawing group is empty', () => {
			mount({ drawings: [] });
			expect(buttons('drawing')).toHaveLength(0);
		});

		it('no drawings: no sentence, even with the source hidden', () => {
			const picker = mount({ drawings: [], needs: { sourceShown: false } });
			expect(picker?.querySelector('p.picker-says')).toBeNull();
		});
	});

	describe('one', () => {
		it('renders two picker rows, shape first, then drawing', () => {
			const picker = mount({ drawings: [TREE] });
			const rows = picker?.querySelectorAll(':scope > div.picker-row');
			expect(rows).toHaveLength(2);
			expect(rows?.[0]?.querySelector('[role="group"]')).toBe(group('shape'));
			expect(rows?.[1]?.querySelector('[role="group"]')).toBe(group('drawing'));
		});

		it.each(['shape', 'drawing'])(
			'the %s group is named by its span',
			(name) => {
				mount({ drawings: [TREE] });
				const id = group(name).getAttribute('aria-labelledby') ?? '';
				expect(document.getElementById(id)?.tagName).toBe('SPAN');
				expect(document.getElementById(id)?.textContent).toBe(name);
			},
		);

		it('every button is of type button', () => {
			mount();
			expect(
				screen
					.getAllByRole('button')
					.filter((button) => button.getAttribute('type') !== 'button'),
			).toEqual([]);
		});

		it('one drawing: one button, its label, pressed when chosen', () => {
			mount({ drawings: [TREE] });
			expect(texts('drawing')).toEqual(['the tree']);
			expect(pressed('drawing')).toEqual(['the tree']);
		});
	});

	describe('many — the shape row', () => {
		it('offers the lens’s shapes in its order, the chosen one pressed', () => {
			mount({ needs: { shapes: ['cons', 'elements'] }, shape: 'elements' });
			expect(texts('shape')).toEqual(['cons', 'elements']);
			expect(pressed('shape')).toEqual(['elements']);
			expect(
				buttons('shape').map((button) => button.getAttribute('aria-pressed')),
			).toEqual(['false', 'true']);
		});

		it('a lens offering one shape shows one button', () => {
			mount({ needs: { shapes: ['elements'] } });
			expect(texts('shape')).toEqual(['elements']);
		});

		it('a shape the lens does not offer leaves none pressed', () => {
			mount({ needs: { shapes: ['elements'] }, shape: 'cons' });
			expect(pressed('shape')).toEqual([]);
		});

		it('a click calls onShape with that shape, pressed or not', () => {
			const onShape = vi.fn();
			mount({ onShape, shape: 'elements' });
			fireEvent.click(screen.getByRole('button', { name: 'cons' }));
			fireEvent.click(screen.getByRole('button', { name: 'elements' }));
			expect(onShape.mock.calls).toEqual([['cons'], ['elements']]);
		});
	});

	describe('many — the drawing row reads the offers', () => {
		it('every usable drawing is offered, in order, the chosen one pressed', () => {
			mount({ drawingId: 'icicle' });
			expect(texts('drawing')).toEqual([
				'the tree',
				'the rainbow',
				'the icicle',
				'the arcs',
				'the boxes',
			]);
			expect(pressed('drawing')).toEqual(['the icicle']);
			expect(
				buttons('drawing').map((button) => button.getAttribute('aria-pressed')),
			).toEqual(['false', 'false', 'true', 'false', 'false']);
		});

		it('source hidden: the drawing made on the source is absent', () => {
			mount({ needs: { sourceShown: false } });
			expect(texts('drawing')).not.toContain('the rainbow');
		});

		it('no source: the drawing made on the source is absent', () => {
			mount({ hasSource: false });
			expect(texts('drawing')).not.toContain('the rainbow');
		});

		it('a shape-only skeleton needed: the drawing reading spans is absent', () => {
			mount({ needs: { shapeOnlySkeleton: true } });
			expect(texts('drawing')).toEqual([
				'the tree',
				'the rainbow',
				'the arcs',
				'the boxes',
			]);
		});

		it('ghosts used: the drawing without the ghost channel is absent', () => {
			mount({ needs: { channels: ['mark', 'ghost'] } });
			expect(texts('drawing')).not.toContain('the arcs');
			expect(texts('drawing')).toContain('the tree');
		});

		it('cons: elements-only drawings stay in place, disabled', () => {
			mount({ shape: 'cons' });
			expect(texts('drawing')).toEqual([
				'the tree',
				'the rainbow',
				'the icicle',
				'the arcs',
				'the boxes',
			]);
			expect(disabled('drawing')).toEqual(['the rainbow', 'the boxes']);
		});

		it('elements: nothing disabled', () => {
			mount({ shape: 'elements' });
			expect(disabled('drawing')).toEqual([]);
		});

		it('a click on an enabled drawing calls onDrawing with its id, pressed or not', () => {
			const onDrawing = vi.fn();
			mount({ onDrawing, drawingId: 'tree' });
			fireEvent.click(screen.getByRole('button', { name: 'the arcs' }));
			fireEvent.click(screen.getByRole('button', { name: 'the tree' }));
			expect(onDrawing.mock.calls).toEqual([['arcs'], ['tree']]);
		});

		it('a click on a disabled drawing reports nothing', () => {
			const onDrawing = vi.fn();
			mount({ onDrawing, shape: 'cons' });
			fireEvent.click(screen.getByRole('button', { name: 'the boxes' }));
			expect(onDrawing).not.toHaveBeenCalled();
		});
	});

	describe('boundary — chosen, but not drawable or not offered', () => {
		it('a chosen drawing disabled by the shape stays pressed and greyed', () => {
			mount({ shape: 'cons', drawingId: 'boxes' });
			expect(pressed('drawing')).toEqual(['the boxes']);
			expect(disabled('drawing')).toContain('the boxes');
		});

		it('a chosen drawing left out shows no button pressed', () => {
			mount({ needs: { sourceShown: false }, drawingId: 'rainbow' });
			expect(pressed('drawing')).toEqual([]);
		});
	});

	describe('boundary — why the row is shorter', () => {
		function says(): HTMLElement | null {
			return document.querySelector<HTMLElement>('p.picker-says');
		}

		it('source shown and present: no sentence, no describedby', () => {
			mount();
			expect(says()).toBeNull();
			expect(group('drawing').hasAttribute('aria-describedby')).toBe(false);
		});

		it('source hidden: says the exercise hides it', () => {
			mount({ needs: { sourceShown: false } });
			expect(says()?.textContent).toBe(
				'this exercise hides the source, so the drawings made over the text are not offered',
			);
		});

		it('source hidden and no source: the exercise’s choice is said', () => {
			mount({ needs: { sourceShown: false }, hasSource: false });
			expect(says()?.textContent).toBe(
				'this exercise hides the source, so the drawings made over the text are not offered',
			);
		});

		it('source shown but none: says the tree has no source', () => {
			mount({ hasSource: false });
			expect(says()?.textContent).toBe(
				'this tree was not typed, so the drawings made over the text are not offered',
			);
			expect(group('drawing').getAttribute('aria-describedby')).toBe(
				says()?.id,
			);
		});

		it('the sentence ends the drawing row and describes the group', () => {
			mount({ needs: { sourceShown: false } });
			const row = group('drawing').closest('div.picker-row');
			expect(row?.lastElementChild).toBe(says());
			expect(group('drawing').getAttribute('aria-describedby')).toBe(
				says()?.id,
			);
		});

		it('no drawing made on the source: no sentence though it is hidden', () => {
			mount({ drawings: [TREE, SPANS], needs: { sourceShown: false } });
			expect(says()).toBeNull();
		});

		it('no drawing made on the source: no sentence though there is no source', () => {
			mount({ drawings: [TREE, SPANS], hasSource: false });
			expect(says()).toBeNull();
		});

		it('another leave-out rule says nothing', () => {
			mount({ needs: { shapeOnlySkeleton: true, channels: ['ghost'] } });
			expect(says()).toBeNull();
		});
	});

	describe('interface — ids', () => {
		it('two pickers on one page share no id', () => {
			render(
				<>
					<DrawingPicker
						drawings={ALL}
						needs={{ ...NEEDS, sourceShown: false }}
						hasSource
						shape="elements"
						drawingId="tree"
						onShape={vi.fn()}
						onDrawing={vi.fn()}
					/>
					<DrawingPicker
						drawings={ALL}
						needs={{ ...NEEDS, sourceShown: false }}
						hasSource
						shape="elements"
						drawingId="tree"
						onShape={vi.fn()}
						onDrawing={vi.fn()}
					/>
				</>,
			);
			const ids = Array.from(document.querySelectorAll('[id]')).map(
				(element) => element.id,
			);
			expect(new Set(ids).size).toBe(ids.length);
			expect(ids).toHaveLength(6);
		});
	});

	describe('exception — the choice is the lens’s; labels are text', () => {
		it('a press changes nothing on screen until the lens hands a new value', () => {
			mount({ drawingId: 'tree', shape: 'elements' });
			fireEvent.click(screen.getByRole('button', { name: 'the arcs' }));
			fireEvent.click(screen.getByRole('button', { name: 'cons' }));
			expect(pressed('drawing')).toEqual(['the tree']);
			expect(pressed('shape')).toEqual(['elements']);
		});

		it('a label that looks like markup reaches the page as text', () => {
			mount({
				drawings: [{ ...TREE, label: '<b>tree</b>' }],
			});
			expect(texts('drawing')).toEqual(['<b>tree</b>']);
		});
	});
});
