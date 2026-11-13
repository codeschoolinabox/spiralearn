/**
 * Examples for the harness's reducer: which events touch the handed paths,
 * and that the state it is given is never changed.
 */

import { describe, expect, it } from 'vitest';

import type Annotation from '../../components/drawings/types/annotation.js';
import INITIAL_HARNESS from '../initial-harness.js';
import stepHarness from '../step-harness.js';
import type HarnessState from '../types/harness-state.js';

const MARKED: HarnessState = {
	...INITIAL_HARNESS,
	handed: {
		hovered: '$.0.1',
		selected: '$.0',
		focus: '$.0',
		annotations: [{ as: 'target', target: { kind: 'at', path: '$.0.2' } }],
	},
};

const EMPTY_HANDED = {
	hovered: null,
	selected: null,
	focus: null,
	annotations: [],
};

describe('stepHarness', () => {
	it('a program change takes the text and the pick, and drops every handed path', () => {
		const next = stepHarness(MARKED, {
			kind: 'program',
			source: '(+ 1 2)',
			pick: 'l0-arithmetic/sum.scm',
		});
		expect(next.source).toBe('(+ 1 2)');
		expect(next.pick).toBe('l0-arithmetic/sum.scm');
		expect(next.handed).toEqual(EMPTY_HANDED);
		expect(next.shape).toBe(MARKED.shape);
	});

	it('a shape, mode, drawing or synthetic change leaves the handed paths alone', () => {
		const cons = stepHarness(MARKED, { kind: 'shape', shape: 'cons' });
		expect(cons.shape).toBe('cons');
		expect(cons.handed).toEqual(MARKED.handed);
		const back = stepHarness(cons, { kind: 'shape', shape: 'elements' });
		expect(back.handed).toEqual(MARKED.handed);
		expect(
			stepHarness(MARKED, { kind: 'mode', mode: 'skeleton' }).handed,
		).toEqual(MARKED.handed);
		expect(
			stepHarness(MARKED, { kind: 'drawing', drawingId: 'stand-in-no-ghost' }),
		).toEqual({ ...MARKED, drawingId: 'stand-in-no-ghost' });
		expect(stepHarness(MARKED, { kind: 'synthetic', synthetic: true })).toEqual(
			{
				...MARKED,
				synthetic: true,
			},
		);
	});

	it('hover, select and focus set their one path, null included', () => {
		expect(
			stepHarness(MARKED, { kind: 'hover', path: null }).handed.hovered,
		).toBe(null);
		expect(
			stepHarness(MARKED, { kind: 'select', path: '$.0.2' }).handed.selected,
		).toBe('$.0.2');
		expect(
			stepHarness(MARKED, { kind: 'focus', path: '$.0.1' }).handed,
		).toEqual({
			...MARKED.handed,
			focus: '$.0.1',
		});
	});

	it('an annotation is appended, and one on the same target replaces it', () => {
		const ghost: Annotation = {
			as: 'dim',
			target: { kind: 'before', parent: '$.0', index: 1 },
		};
		const added = stepHarness(MARKED, { kind: 'annotate', annotation: ghost });
		expect(added.handed.annotations).toEqual([
			...MARKED.handed.annotations,
			ghost,
		]);
		const replaced = stepHarness(added, {
			kind: 'annotate',
			annotation: { as: 'blank', target: { kind: 'at', path: '$.0.2' } },
		});
		expect(replaced.handed.annotations).toEqual([
			ghost,
			{ as: 'blank', target: { kind: 'at', path: '$.0.2' } },
		]);
	});

	it('an annotation on the same before target replaces it, another index or kind does not', () => {
		const first: Annotation = {
			as: 'dim',
			target: { kind: 'before', parent: '$.0', index: 1 },
		};
		const again: Annotation = {
			as: 'target',
			target: { kind: 'before', parent: '$.0', index: 1 },
		};
		const otherIndex: Annotation = {
			as: 'dim',
			target: { kind: 'before', parent: '$.0', index: 2 },
		};
		const at: Annotation = {
			as: 'target',
			target: { kind: 'at', path: '$.0' },
		};
		const start = {
			...MARKED,
			handed: { ...MARKED.handed, annotations: [first, otherIndex, at] },
		};
		expect(
			stepHarness(start, { kind: 'annotate', annotation: again }).handed
				.annotations,
		).toEqual([otherIndex, at, again]);
	});

	it('clear drops every handed path and nothing else', () => {
		expect(stepHarness(MARKED, { kind: 'clear' })).toEqual({
			...MARKED,
			handed: EMPTY_HANDED,
		});
	});

	it('knob, feedback, needs and display set their fields', () => {
		expect(
			stepHarness(MARKED, { kind: 'knob', name: 'depth', value: 4 }).knobs,
		).toEqual({ ...MARKED.knobs, depth: 4 });
		const feedback = {
			tone: 'neutral',
			message: 'hello',
			detail: null,
		} as const;
		expect(
			stepHarness(MARKED, { kind: 'feedback', feedback }).feedback,
		).toEqual(feedback);
		const needs = { ...MARKED.needs, channels: ['blank', 'mark'] } as const;
		expect(stepHarness(MARKED, { kind: 'needs', needs }).needs).toEqual(needs);
		const shown = stepHarness(MARKED, {
			kind: 'display',
			expandAbbreviations: true,
			weightMetric: 'chars',
		});
		expect([shown.expandAbbreviations, shown.weightMetric]).toEqual([
			true,
			'chars',
		]);
	});

	it('reset gives the initial state', () => {
		expect(stepHarness(MARKED, { kind: 'reset' })).toEqual(INITIAL_HARNESS);
	});

	it('never changes the state it is given', () => {
		const before = JSON.stringify(MARKED);
		stepHarness(MARKED, { kind: 'clear' });
		stepHarness(MARKED, {
			kind: 'annotate',
			annotation: { as: 'right', target: { kind: 'at', path: '$.0' } },
		});
		stepHarness(MARKED, { kind: 'knob', name: 'hints', value: false });
		expect(JSON.stringify(MARKED)).toBe(before);
	});
});
