/**
 * Examples for what the direct panel hands a drawing: the facts, the panel's
 * pointer, and the harness's paths only in the elements shape.
 */

import { describe, expect, it, vi } from 'vitest';

import INITIAL_HARNESS from '../initial-harness.js';
import makeDrawingProperties from '../make-drawing-properties.js';
import type HarnessState from '../types/harness-state.js';

import sourceFactsFixture from './source-facts-fixture.js';

const STATE: HarnessState = {
	...INITIAL_HARNESS,
	mode: 'skeleton',
	expandAbbreviations: true,
	weightMetric: 'leaves',
	handed: {
		hovered: '$.0.1',
		selected: '$.0.1',
		focus: '$.0',
		annotations: [{ as: 'target', target: { kind: 'at', path: '$.0.2' } }],
	},
};

const POINTER = { hovered: '$.0.0', selected: null };

describe.skip('makeDrawingProperties', () => {
	it('hands every fact, the display settings and the panel pointer', () => {
		const facts = sourceFactsFixture('(1 2 . 3)', 'elements');
		const properties = makeDrawingProperties(STATE, facts, POINTER, vi.fn());
		expect(properties).toMatchObject({
			...facts,
			mode: 'skeleton',
			expandAbbreviations: true,
			weightMetric: 'leaves',
			hovered: '$.0.0',
			selected: null,
		});
	});

	it('hands the harness annotations and focus in the elements shape', () => {
		const properties = makeDrawingProperties(
			STATE,
			sourceFactsFixture('(1 2 . 3)', 'elements'),
			POINTER,
			vi.fn(),
		);
		expect(properties.annotations).toEqual(STATE.handed.annotations);
		expect(properties.focus).toBe('$.0');
	});

	it('hands none of them in the cons shape', () => {
		const properties = makeDrawingProperties(
			{ ...STATE, shape: 'cons' },
			sourceFactsFixture('(1 2 . 3)', 'cons'),
			POINTER,
			vi.fn(),
		);
		expect(properties.annotations).toEqual([]);
		expect(properties.focus).toBe(null);
	});

	it('reports a hover or a selection as a whole new pointer', () => {
		const onPointer = vi.fn();
		const properties = makeDrawingProperties(
			STATE,
			sourceFactsFixture('(1 2 . 3)', 'elements'),
			POINTER,
			onPointer,
		);
		properties.onHover('$.0.2');
		expect(onPointer).toHaveBeenLastCalledWith({
			hovered: '$.0.2',
			selected: null,
		});
		properties.onSelect('$.0');
		expect(onPointer).toHaveBeenLastCalledWith({
			hovered: '$.0.0',
			selected: '$.0',
		});
	});
});
