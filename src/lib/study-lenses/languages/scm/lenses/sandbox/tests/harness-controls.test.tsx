// @vitest-environment jsdom

/**
 * Examples for the harness's controls: each group's event, the whole needs
 * object, and the path buttons' guard.
 */

import {
	type BoundFunctions,
	cleanup,
	fireEvent,
	type queries,
	render,
	screen,
	within,
} from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import BENCH_DRAWINGS from '../bench-drawings.js';
import HarnessControls from '../harness-controls.jsx';
import INITIAL_HARNESS from '../initial-harness.js';

afterEach(cleanup);

function mount(): ReturnType<typeof vi.fn> {
	const dispatch = vi.fn();
	render(
		<HarnessControls
			state={INITIAL_HARNESS}
			drawings={BENCH_DRAWINGS}
			dispatch={dispatch}
		/>,
	);
	return dispatch;
}

function group(name: string): BoundFunctions<typeof queries> {
	return within(screen.getByRole('group', { name }));
}

describe('HarnessControls', () => {
	it('dispatches the shape and the mode', () => {
		const dispatch = mount();
		fireEvent.click(group('shape').getByLabelText('cons'));
		fireEvent.click(group('mode').getByLabelText('skeleton'));
		expect(dispatch.mock.calls.map(([event]) => event)).toEqual([
			{ kind: 'shape', shape: 'cons' },
			{ kind: 'mode', mode: 'skeleton' },
		]);
	});

	it('offers every drawing by label and dispatches its id', () => {
		const dispatch = mount();
		const select = group('drawing').getByRole('combobox');
		expect(
			within(select)
				.getAllByRole('option')
				.map((option) => option.textContent),
		).toEqual(BENCH_DRAWINGS.map((drawing) => drawing.label));
		fireEvent.change(select, { target: { value: 'stand-in-no-ghost' } });
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'drawing',
			drawingId: 'stand-in-no-ghost',
		});
	});

	it('dispatches the whole needs with one part changed', () => {
		const dispatch = mount();
		fireEvent.click(group('needs').getByLabelText('ghost'));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'needs',
			needs: { ...INITIAL_HARNESS.needs, channels: ['blank', 'mark'] },
		});
		fireEvent.click(group('needs').getByLabelText('source shown'));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'needs',
			needs: { ...INITIAL_HARNESS.needs, sourceShown: false },
		});
	});

	it('dispatches a synthetic tree and the display settings', () => {
		const dispatch = mount();
		fireEvent.click(group('synthetic tree').getByRole('checkbox'));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'synthetic',
			synthetic: true,
		});
		fireEvent.change(group('display').getByRole('combobox'), {
			target: { value: 'chars' },
		});
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'display',
			expandAbbreviations: false,
			weightMetric: 'chars',
		});
	});

	it('says and unsays the harness feedback', () => {
		const dispatch = mount();
		fireEvent.change(group('feedback').getByRole('textbox'), {
			target: { value: 'look here' },
		});
		fireEvent.click(group('feedback').getByRole('button', { name: 'say' }));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'feedback',
			feedback: expect.objectContaining({ message: 'look here', detail: null }),
		});
		fireEvent.click(group('feedback').getByRole('button', { name: 'unsay' }));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'feedback',
			feedback: null,
		});
	});

	it('sets a focus only from a well-formed path', () => {
		const dispatch = mount();
		const paths = group('paths');
		const setFocus = paths.getByRole('button', { name: 'set focus' });
		const focusBox = paths.getAllByRole('textbox')[0];
		if (focusBox === undefined) throw new Error('no focus box');
		fireEvent.change(focusBox, { target: { value: '0.1' } });
		expect(setFocus).toHaveProperty('disabled', true);
		fireEvent.change(focusBox, { target: { value: '$.0.1' } });
		fireEvent.click(setFocus);
		expect(dispatch).toHaveBeenLastCalledWith({ kind: 'focus', path: '$.0.1' });
	});

	it('prints the handed paths, none where null', () => {
		mount();
		expect(group('paths').getAllByText('none').length).toBeGreaterThanOrEqual(
			3,
		);
	});

	it('dispatches clear and reset', () => {
		const dispatch = mount();
		fireEvent.click(screen.getByRole('button', { name: 'clear' }));
		fireEvent.click(screen.getByRole('button', { name: 'reset' }));
		expect(dispatch.mock.calls.slice(-2).map(([event]) => event)).toEqual([
			{ kind: 'clear' },
			{ kind: 'reset' },
		]);
	});

	it('adds an annotation at a path, blank offered', () => {
		const dispatch = mount();
		const paths = group('paths');
		const add = paths.getByRole('button', { name: 'add' });
		expect(add).toHaveProperty('disabled', true);
		fireEvent.change(paths.getByLabelText('path'), {
			target: { value: '$.1' },
		});
		fireEvent.change(paths.getByLabelText('as'), {
			target: { value: 'blank' },
		});
		fireEvent.click(add);
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'annotate',
			annotation: { as: 'blank', target: { kind: 'at', path: '$.1' } },
		});
	});

	it('adds a before annotation, a chosen blank becoming target', () => {
		const dispatch = mount();
		const paths = group('paths');
		fireEvent.change(paths.getByLabelText('as'), {
			target: { value: 'blank' },
		});
		fireEvent.change(paths.getByLabelText('target kind'), {
			target: { value: 'before' },
		});
		expect(
			within(paths.getByLabelText('as'))
				.getAllByRole('option')
				.map((option) => option.textContent),
		).not.toContain('blank');
		fireEvent.change(paths.getByLabelText('parent path'), {
			target: { value: '$' },
		});
		const add = paths.getByRole('button', { name: 'add' });
		fireEvent.change(paths.getByLabelText('index'), {
			target: { value: '1.5' },
		});
		expect(add).toHaveProperty('disabled', true);
		fireEvent.change(paths.getByLabelText('index'), { target: { value: '2' } });
		fireEvent.click(add);
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'annotate',
			annotation: {
				as: 'target',
				target: { kind: 'before', parent: '$', index: 2 },
			},
		});
	});

	it('turns a blank chosen after another mark into target when the kind becomes before', () => {
		const dispatch = mount();
		const paths = group('paths');
		fireEvent.change(paths.getByLabelText('as'), {
			target: { value: 'right' },
		});
		fireEvent.change(paths.getByLabelText('as'), {
			target: { value: 'blank' },
		});
		fireEvent.change(paths.getByLabelText('target kind'), {
			target: { value: 'before' },
		});
		fireEvent.change(paths.getByLabelText('parent path'), {
			target: { value: '$' },
		});
		fireEvent.change(paths.getByLabelText('index'), { target: { value: '0' } });
		fireEvent.click(paths.getByRole('button', { name: 'add' }));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'annotate',
			annotation: {
				as: 'target',
				target: { kind: 'before', parent: '$', index: 0 },
			},
		});
	});

	it('says with the chosen tone and dispatches the display expand setting', () => {
		const dispatch = mount();
		fireEvent.change(group('feedback').getByLabelText('tone'), {
			target: { value: 'wrong' },
		});
		fireEvent.click(group('feedback').getByRole('button', { name: 'say' }));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'feedback',
			feedback: { tone: 'wrong', message: '', detail: null },
		});
		fireEvent.click(group('display').getByLabelText('expand abbreviations'));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'display',
			expandAbbreviations: true,
			weightMetric: 'sexps',
		});
	});

	it('keeps the current weight when the select reports no known value', () => {
		const dispatch = mount();
		fireEvent.change(group('display').getByLabelText('weight'), {
			target: { value: 'nope' },
		});
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'display',
			expandAbbreviations: false,
			weightMetric: 'sexps',
		});
	});

	it('keeps the tone and the mark when a select reports no known value, and switches back to at', () => {
		const dispatch = mount();
		const paths = group('paths');
		fireEvent.change(group('feedback').getByLabelText('tone'), {
			target: { value: 'nope' },
		});
		fireEvent.click(group('feedback').getByRole('button', { name: 'say' }));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'feedback',
			feedback: { tone: 'neutral', message: '', detail: null },
		});
		fireEvent.change(paths.getByLabelText('target kind'), {
			target: { value: 'before' },
		});
		fireEvent.change(paths.getByLabelText('target kind'), {
			target: { value: 'at' },
		});
		fireEvent.change(paths.getByLabelText('as'), { target: { value: 'nope' } });
		fireEvent.change(paths.getByLabelText('path'), { target: { value: '$' } });
		fireEvent.click(paths.getByRole('button', { name: 'add' }));
		expect(dispatch).toHaveBeenLastCalledWith({
			kind: 'annotate',
			annotation: { as: 'target', target: { kind: 'at', path: '$' } },
		});
	});
});
