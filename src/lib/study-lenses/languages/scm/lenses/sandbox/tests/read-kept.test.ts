/**
 * Examples for reading kept state back: what reads, what gives the initial
 * state, and the one field repaired.
 */

import { describe, expect, it } from 'vitest';

import INITIAL_HARNESS from '../initial-harness.js';
import readKept from '../read-kept.js';
import type HarnessState from '../types/harness-state.js';

const KEPT: HarnessState = {
	...INITIAL_HARNESS,
	source: "'(a b)",
	pick: 'l2-data/quoted.scm',
	shape: 'cons',
	drawingId: 'stand-in-elements-only',
	handed: {
		hovered: null,
		selected: '$.0',
		focus: null,
		annotations: [
			{ as: 'blank', target: { kind: 'at', path: '$.0.1' } },
			{ as: 'wrong', target: { kind: 'before', parent: '$.0', index: 0 } },
		],
	},
	knobs: { depth: 3, hints: false, order: 'by size' },
	feedback: { tone: 'progress', message: 'half way', detail: null },
};

function keep(value: unknown): string {
	return JSON.stringify(value);
}

describe.skip('readKept', () => {
	it('gives the initial state where nothing is kept', () => {
		expect(readKept(null)).toEqual(INITIAL_HARNESS);
	});

	it('gives the initial state for text that is not JSON', () => {
		expect(readKept('{not json')).toEqual(INITIAL_HARNESS);
		expect(readKept('')).toEqual(INITIAL_HARNESS);
	});

	it('reads back a whole kept state unchanged', () => {
		expect(readKept(keep(KEPT))).toEqual(KEPT);
		expect(readKept(keep(INITIAL_HARNESS))).toEqual(INITIAL_HARNESS);
	});

	it('gives the initial state where a field is missing or of the wrong type', () => {
		const noMode = Object.fromEntries(
			Object.entries(KEPT).filter(([key]) => key !== 'mode'),
		);
		expect(readKept(keep(noMode))).toEqual(INITIAL_HARNESS);
		expect(readKept(keep({ ...KEPT, shape: 'list' }))).toEqual(INITIAL_HARNESS);
		expect(readKept(keep({ ...KEPT, knobs: { depth: [] } }))).toEqual(
			INITIAL_HARNESS,
		);
		expect(readKept(keep(42))).toEqual(INITIAL_HARNESS);
		expect(readKept(keep(null))).toEqual(INITIAL_HARNESS);
	});

	it('gives the initial state for a path that is not a path', () => {
		expect(
			readKept(keep({ ...KEPT, handed: { ...KEPT.handed, focus: '0.1' } })),
		).toEqual(INITIAL_HARNESS);
	});

	it('gives the initial state for a blank before a position', () => {
		const handed = {
			...KEPT.handed,
			annotations: [
				{ as: 'blank', target: { kind: 'before', parent: '$', index: 0 } },
			],
		};
		expect(readKept(keep({ ...KEPT, handed }))).toEqual(INITIAL_HARNESS);
	});

	it('repairs a drawing the bench no longer has to tree, keeping the rest', () => {
		expect(readKept(keep({ ...KEPT, drawingId: 'arcs' }))).toEqual({
			...KEPT,
			drawingId: 'tree',
		});
	});

	it('drops fields beyond the harness state', () => {
		expect(readKept(keep({ ...KEPT, extra: true }))).toEqual(KEPT);
	});
});
