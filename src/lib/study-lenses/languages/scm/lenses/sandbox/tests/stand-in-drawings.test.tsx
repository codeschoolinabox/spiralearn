// @vitest-environment jsdom

/**
 * Examples for the stand-in drawings: each one rule, each labelled, and what
 * their picture and legend show.
 */

import { cleanup, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import tree from '../../components/drawings/tree/index.js';
import type Drawing from '../../components/drawings/types/drawing.js';
import STAND_IN_DRAWINGS from '../stand-in-drawings.jsx';

import sourceFactsFixture from './source-facts-fixture.js';

afterEach(cleanup);

function firstStandIn(): Drawing {
	const drawing = STAND_IN_DRAWINGS[0];
	if (drawing === undefined) throw new Error('no stand-in');
	return drawing;
}

describe('the stand-in drawings', () => {
	it('are four, each labelled a stand-in and differing from tree in its one capability', () => {
		const differingByLabel = STAND_IN_DRAWINGS.map((drawing) => [
			drawing.label,
			Object.keys(tree.draws).filter(
				(key) =>
					JSON.stringify(drawing.draws[key as keyof typeof tree.draws]) !==
					JSON.stringify(tree.draws[key as keyof typeof tree.draws]),
			),
		]);
		expect(differingByLabel).toEqual([
			['stand-in: on source', ['needsSource']],
			['stand-in: elements only', ['shapes']],
			['stand-in: skeleton reads spans', ['skeletonIsShapeOnly']],
			['stand-in: no ghost', ['channels']],
		]);
	});

	it('print what they were handed', () => {
		const StandIn = firstStandIn().render;
		render(
			<StandIn
				{...sourceFactsFixture('(f x) (g)', 'cons')}
				mode="skeleton"
				annotations={[{ as: 'right', target: { kind: 'at', path: '$.1' } }]}
				hovered="$.0"
				selected={null}
				focus={null}
				onHover={vi.fn()}
				onSelect={vi.fn()}
				expandAbbreviations={false}
				weightMetric="sexps"
			/>,
		);
		const printed = screen.getByText(/"shape"/).textContent ?? '';
		expect(printed).toContain('"cons"');
		expect(printed).toContain('"skeleton"');
		expect(printed).toContain('"(f x) (g)"');
		expect(printed).toContain('"$.0"');
		expect(printed).toContain('"$.1"');
	});

	it('share a legend that says they are stand-ins', () => {
		const Legend = firstStandIn().legend;
		render(<Legend />);
		expect(screen.getByText(/stand-in — not a real drawing/)).toBeTruthy();
	});
});
