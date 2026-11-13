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
			{ as: 'right', target: { kind: 'at', path: '$.0.0' } },
		],
	},
	knobs: { depth: 3, hints: false, order: 'by size' },
	feedback: { tone: 'progress', message: 'half way', detail: null },
};

function keep(value: unknown): string {
	return JSON.stringify(value);
}

describe('readKept', () => {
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

	it('gives the initial state for each field of the wrong type', () => {
		const wrong: ReadonlyArray<Record<string, unknown>> = [
			{ source: 1 },
			{ pick: 1 },
			{ synthetic: 'yes' },
			{ mode: 'half' },
			{ drawingId: 1 },
			{ expandAbbreviations: 0 },
			{ weightMetric: 'words' },
			{ knobs: [] },
			{ knobs: null },
			{ knobs: { depth: null } },
			{ feedback: 'ok' },
			{ feedback: { tone: 'loud', message: 'm', detail: null } },
			{ feedback: { tone: 'right', message: 1, detail: null } },
			{ feedback: { tone: 'right', message: 'm', detail: 1 } },
			{ needs: null },
			{ needs: { ...KEPT.needs, shapes: ['list'] } },
			{ needs: { ...KEPT.needs, shapes: 'elements' } },
			{ needs: { ...KEPT.needs, channels: ['paint'] } },
			{ needs: { ...KEPT.needs, channels: 'blank' } },
			{ needs: { ...KEPT.needs, sourceShown: 1 } },
			{ needs: { ...KEPT.needs, shapeOnlySkeleton: 1 } },
			{ handed: null },
			{ handed: { ...KEPT.handed, annotations: 'none' } },
			{ handed: { ...KEPT.handed, hovered: 'x' } },
			{ handed: { ...KEPT.handed, selected: '$.a' } },
		];
		for (const change of wrong) {
			expect(readKept(keep({ ...KEPT, ...change }))).toEqual(INITIAL_HARNESS);
		}
	});

	it('gives the initial state for an annotation that is not one', () => {
		const bad: ReadonlyArray<unknown> = [
			null,
			{ as: 'glow', target: { kind: 'at', path: '$' } },
			{ as: 'wrong', target: null },
			{ as: 'wrong', target: { kind: 'at', path: 'x' } },
			{ as: 'wrong', target: { kind: 'after', path: '$' } },
			{ as: 'wrong', target: { kind: 'before', parent: 'x', index: 0 } },
			{ as: 'wrong', target: { kind: 'before', parent: '$', index: -1 } },
			{ as: 'wrong', target: { kind: 'before', parent: '$', index: 0.5 } },
		];
		for (const annotation of bad) {
			const handed = { ...KEPT.handed, annotations: [annotation] };
			expect(readKept(keep({ ...KEPT, handed }))).toEqual(INITIAL_HARNESS);
		}
	});

	it('drops fields beyond the harness state at every level', () => {
		const noisy = {
			...KEPT,
			needs: { ...KEPT.needs, x: 1 },
			handed: {
				...KEPT.handed,
				x: 1,
				annotations: [
					{ as: 'blank', x: 1, target: { kind: 'at', path: '$.0.1', x: 1 } },
					{
						as: 'wrong',
						target: { kind: 'before', parent: '$.0', index: 0, x: 1 },
					},
					{ as: 'right', target: { kind: 'at', path: '$.0.0', x: 1 } },
				],
			},
			feedback: { tone: 'progress', message: 'half way', detail: null, x: 1 },
		};
		expect(readKept(keep(noisy))).toEqual(KEPT);
	});

	it('reads a null feedback and a string detail', () => {
		const feedback = { tone: 'wrong', message: 'no', detail: 'because' };
		expect(readKept(keep({ ...KEPT, feedback }))).toEqual({
			...KEPT,
			feedback,
		});
		expect(readKept(keep({ ...KEPT, feedback: null }))).toEqual({
			...KEPT,
			feedback: null,
		});
	});

	it('does not share or freeze the initial state it gives', () => {
		const first = readKept(null);
		expect(first).not.toBe(INITIAL_HARNESS);
		expect(Object.isFrozen(INITIAL_HARNESS)).toBe(false);
		expect(Object.isFrozen(first)).toBe(true);
	});
});
