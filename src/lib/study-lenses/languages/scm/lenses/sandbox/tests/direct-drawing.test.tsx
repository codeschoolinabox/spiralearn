// @vitest-environment jsdom

/**
 * Examples for the direct panel: its two refusals, the drawing handed its
 * properties, and a pointer of its own.
 *
 * @remarks
 * The drawings' gathering is replaced by the test's fixture, so these
 * examples do not wait on its slice.
 */

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type DrawingProperties from '../../components/drawings/types/drawing-properties.js';
import type Drawing from '../../components/drawings/types/drawing.js';
import DirectDrawing from '../direct-drawing.jsx';
import INITIAL_HARNESS from '../initial-harness.js';
import type HarnessState from '../types/harness-state.js';

vi.mock('../../components/drawings/gather-source-facts.js', async () => {
	const fixture = await import('./source-facts-fixture.js');
	return {
		default: (origin: { source: string | null }, shape: 'elements' | 'cons') =>
			fixture.default(origin.source ?? '', shape),
	};
});

afterEach(cleanup);

function Spy(properties: DrawingProperties): React.ReactElement {
	return (
		<div>
			<p>{`shape ${properties.shape}`}</p>
			<p>{`hovered ${properties.hovered ?? 'none'}`}</p>
			<p>{`annotations ${properties.annotations.length}`}</p>
			<button type="button" onClick={() => properties.onHover('$.0.1')}>
				hover
			</button>
		</div>
	);
}

const SPY: Drawing = {
	id: 'spy',
	label: 'spy',
	blurb: 'test',
	draws: {
		shapes: ['elements', 'cons'],
		needsSource: false,
		skeletonIsShapeOnly: true,
		blankWidthIsNeutral: true,
		honoursFocus: 'root',
		channels: ['blank', 'mark', 'ghost'],
	},
	render: Spy,
	legend: () => <p>spy</p>,
};

const MARKED: HarnessState = {
	...INITIAL_HARNESS,
	handed: {
		...INITIAL_HARNESS.handed,
		annotations: [{ as: 'target', target: { kind: 'at', path: '$.0.2' } }],
	},
};

describe.skip('DirectDrawing', () => {
	it('draws the chosen drawing with the harness annotations in elements', () => {
		render(<DirectDrawing state={MARKED} drawing={SPY} />);
		expect(screen.getByText('shape elements')).toBeTruthy();
		expect(screen.getByText('annotations 1')).toBeTruthy();
	});

	it('hands no harness annotations under cons', () => {
		render(
			<DirectDrawing state={{ ...MARKED, shape: 'cons' }} drawing={SPY} />,
		);
		expect(screen.getByText('shape cons')).toBeTruthy();
		expect(screen.getByText('annotations 0')).toBeTruthy();
	});

	it('keeps the drawing’s hover in its own pointer', () => {
		render(<DirectDrawing state={MARKED} drawing={SPY} />);
		expect(screen.getByText('hovered none')).toBeTruthy();
		fireEvent.click(screen.getByRole('button', { name: 'hover' }));
		expect(screen.getByText('hovered $.0.1')).toBeTruthy();
	});

	it('says so where the drawing does not draw the shape on screen', () => {
		const elementsOnly = {
			...SPY,
			draws: { ...SPY.draws, shapes: ['elements'] },
		} as const;
		render(
			<DirectDrawing
				state={{ ...MARKED, shape: 'cons' }}
				drawing={elementsOnly}
			/>,
		);
		expect(screen.getByText('spy does not draw the cons shape.')).toBeTruthy();
	});

	it('says so where the drawing needs the source and the tree is synthetic', () => {
		const onSource = { ...SPY, draws: { ...SPY.draws, needsSource: true } };
		render(
			<DirectDrawing
				state={{ ...MARKED, synthetic: true }}
				drawing={onSource}
			/>,
		);
		expect(
			screen.getByText(
				'spy needs the source, and the tree is handed without it.',
			),
		).toBeTruthy();
	});
});
