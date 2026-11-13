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

describe.skip('HarnessControls', () => {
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
		expect((setFocus as HTMLButtonElement).disabled).toBe(true);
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
});
