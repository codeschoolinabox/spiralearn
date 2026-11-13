/**
 * Examples for what the harness hands the shell: its fields from the state,
 * the bench's drawings and knobs, and each callback's event.
 */

import { describe, expect, it, vi } from 'vitest';

import skim from '../../../lib/skimming/skim.js';
import BENCH_DRAWINGS from '../bench-drawings.js';
import INITIAL_HARNESS from '../initial-harness.js';
import makeExerciseProperties from '../make-exercise-properties.js';
import makeFixtureKnobs from '../make-fixture-knobs.js';
import makeOrigin from '../make-origin.js';
import type HarnessState from '../types/harness-state.js';

const STATE: HarnessState = {
	...INITIAL_HARNESS,
	pick: 'l2-data/pairs.scm',
	feedback: { tone: 'right', message: 'yes', detail: null },
	handed: {
		hovered: null,
		selected: '$.0',
		focus: '$.0',
		annotations: [{ as: 'dim', target: { kind: 'at', path: '$.0.1' } }],
	},
};

describe.skip('makeExerciseProperties', () => {
	it('hands the state, the bench drawings, the fixture knobs and the origin', () => {
		const skimmed = skim(STATE.source);
		const properties = makeExerciseProperties(STATE, skimmed, vi.fn());
		expect(properties).toMatchObject({
			id: 'scm-lenses-sandbox',
			status: 'l2-data/pairs.scm',
			feedback: STATE.feedback,
			drawings: BENCH_DRAWINGS,
			drawingId: 'tree',
			needs: STATE.needs,
			origin: makeOrigin(STATE, skimmed),
			shape: 'elements',
			mode: 'full',
			expandAbbreviations: false,
			weightMetric: 'sexps',
			handed: STATE.handed,
		});
		expect(properties.knobs.map((knob) => knob.value)).toEqual(
			makeFixtureKnobs(STATE.knobs).map((knob) => knob.value),
		);
		expect(typeof properties.task).toBe('string');
		expect(typeof properties.help).toBe('string');
	});

	it('names a typed program in its status', () => {
		const properties = makeExerciseProperties(
			INITIAL_HARNESS,
			skim(INITIAL_HARNESS.source),
			vi.fn(),
		);
		expect(properties.status).toBe('a typed program');
	});

	it('dispatches one harness event per callback', () => {
		const dispatch = vi.fn();
		const properties = makeExerciseProperties(
			STATE,
			skim(STATE.source),
			dispatch,
		);
		properties.onKnob('depth', 3);
		properties.onDrawing('stand-in-no-ghost');
		properties.onShape('cons');
		properties.onHover('$.0.1');
		properties.onSelect(null);
		properties.onFocus('$.0.2');
		expect(dispatch.mock.calls.map(([event]) => event)).toEqual([
			{ kind: 'knob', name: 'depth', value: 3 },
			{ kind: 'drawing', drawingId: 'stand-in-no-ghost' },
			{ kind: 'shape', shape: 'cons' },
			{ kind: 'hover', path: '$.0.1' },
			{ kind: 'select', path: null },
			{ kind: 'focus', path: '$.0.2' },
		]);
	});
});
